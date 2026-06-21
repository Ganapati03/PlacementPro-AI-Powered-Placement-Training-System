import express from 'express';
import axios from 'axios';
import router from './authRoutes.js'; // Just to get the Router type if needed, but we create new one

const pistonRouter = express.Router();

const PISTON_API_URL = 'https://emkc.org/api/v2/piston/execute';

// Supported languages and their Piston aliases/versions
// Using "*" as default version to ensuring execution with available version
const LANGUAGE_MAP = {
    'python': { language: 'python', version: '3.10.0' },
    'javascript': { language: 'javascript', version: '18.15.0' }, // Node
    'java': { language: 'java', version: '15.0.2' }, 
    'cpp': { language: 'c++', version: '10.2.0' },
    'c': { language: 'c', version: '10.2.0' },
    'csharp': { language: 'csharp', version: '6.12.0' }, // Mono or .NET
    'go': { language: 'go', version: '1.16.2' },
    'rust': { language: 'rust', version: '1.68.2' },
    'typescript': { language: 'typescript', version: '5.0.3' },
    'php': { language: 'php', version: '8.2.3' },
    'ruby': { language: 'ruby', version: '3.0.1' },
    'swift': { language: 'swift', version: '5.3.3' },
    'kotlin': { language: 'kotlin', version: '1.8.20' },
    'scala': { language: 'scala', version: '3.2.2' },
    'perl': { language: 'perl', version: '5.36.0' },
    'lua': { language: 'lua', version: '5.4.4' },
    'r': { language: 'r', version: '4.2.3' },
    'bash': { language: 'bash', version: '5.2.0' },
    'haskell': { language: 'haskell', version: '9.0.1' },
    'erlang': { language: 'erlang', version: '23.0.0' },
    'clojure': { language: 'clojure', version: '1.10.3' },
    'elixir': { language: 'elixir', version: '1.11.3' }
};

pistonRouter.post('/run', async (req, res) => {
    try {
        const { language, version, source_code, stdin } = req.body;

        // 1. Validation
        if (!source_code || source_code.trim() === '') {
            return res.status(400).json({ 
                status: 'execution_failed', 
                stdout: '', 
                stderr: 'Source code cannot be empty',
                compile_output: '',
                time: '0',
                memory: '0'
            });
        }

        // Check size (e.g., 50KB limit)
        if (source_code.length > 50000) {
            return res.status(400).json({
                status: 'execution_failed',
                stdout: '',
                stderr: 'Source code exceeds size limit (50KB)',
                compile_output: '',
                time: '0',
                memory: '0'
            });
        }

        const normalizedLang = language?.toLowerCase();
        if (!normalizedLang || !LANGUAGE_MAP[normalizedLang]) {
            return res.status(400).json({
                status: 'execution_failed',
                stdout: '',
                stderr: `Unsupported language: ${language}. Supported: ${Object.keys(LANGUAGE_MAP).join(', ')}`,
                compile_output: '',
                time: '0',
                memory: '0'
            });
        }

        const config = LANGUAGE_MAP[normalizedLang];
        
        // Use provided version or default
        const targetVersion = version || config.version || '*';

        // 2. Prepare Piston Payload
        const payload = {
            language: config.language,
            version: targetVersion,
            files: [
                {
                    name: 'main', // Piston often requires a filename, 'main' is usually safe or extension specific
                    content: source_code
                }
            ],
            stdin: stdin || "",
            run_timeout: 5000, // 5s timeout requested
            compile_timeout: 10000 
        };

        // 3. Call Piston API
        try {
            const response = await axios.post(PISTON_API_URL, payload, {
                timeout: 6000 // Slightly larger than Piston timeout to catch network issues
            });

            const data = response.data;
            const runStage = data.run;
            const compileStage = data.compile || {}; // May be undefined for interpreted langs

            // Determine status
            let status = 'success';
            if (runStage.signal || runStage.code !== 0) {
                status = 'runtime_error';
            }
            // If compile failed (code != 0 and stdout/stderr present usually indicates failure)
            if (compileStage.code && compileStage.code !== 0) {
                status = 'compile_error';
            }

            // 4. Format Response
            const result = {
                stdout: runStage.stdout || '',
                stderr: runStage.stderr || '', // Runtime errors usually here
                compile_output: compileStage.stdout || compileStage.stderr || '', // Compile errors here
                time: (runStage.output ? '0' : '0'), // Piston doesn't always strictly return time in a generic 'time' field at root, it's often inside run stats but Piston v2 API response varies.
                // Actually Piston v2 response structure usually has 'run': { 'output': '...', 'stderr': '...', 'stdout': '...', 'code': 0, 'signal': null }
                // It doesn't explicitly give 'time' and 'memory' in the simple execute endpoint unless using the official RCE image structure which might differ. 
                // However, commonly it's not present in the simple output. We'll leave placeholders or try to extract if available.
                // Wait, usually Piston API does not return execution time/memory in the standard 'execute' response unless explicitly compiled/run in a specific way or it's just not there. 
                // The User prompt asks for "time": "..." and "memory": "...". I will provide placeholders if not available.
                // Piston v2 standard response: { language, version, run: { stdout, stderr, output, code, signal } }
                // So time/memory might not be available from standard public API. I will set them to "N/A" if missing.
                time: "N/A", 
                memory: "N/A",
                status: status
            };
            
            // Override status logic: if compile error exists, it takes precedence
            if (status === 'compile_error') {
                 // For compile error, usually stderr is in compile_output
                 result.stdout = '';
                 result.stderr = ''; // Clear runtime stderr
            }

            res.json(result);

        } catch (apiError) {
            console.error('Piston API Error:', apiError.message);
            // Network failure or Piston down
             return res.status(502).json({
                stdout: "",
                stderr: "Execution service unavailable (Network Failure)",
                compile_output: "",
                time: "0",
                memory: "0",
                status: "execution_failed"
            });
        }

    } catch (error) {
        console.error('Piston Route Error:', error);
        res.status(500).json({
            stdout: "",
            stderr: "Internal Server Error",
            compile_output: "",
            time: "0",
            memory: "0",
            status: "execution_failed"
        });
    }
});

export default pistonRouter;
