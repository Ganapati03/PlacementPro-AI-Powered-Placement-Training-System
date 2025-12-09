import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

// Helper to log pass/fail
const logResult = (testName, success, data = null) => {
    if (success) {
        console.log(`✅ ${testName} PASSED`);
        if (data) console.log('   Data:', JSON.stringify(data).substring(0, 100) + '...');
    } else {
        console.error(`❌ ${testName} FAILED`);
        if (data) console.error('   Error:', data?.response?.data || data?.message);
    }
};

const runTests = async () => {
    console.log('🚀 Starting Backend Tests...\n');
    
    let token = '';
    const randomId = Math.floor(Math.random() * 10000);
    const testUser = {
        name: 'Test User',
        email: `testuser${randomId}@example.com`,
        password: 'password123',
        department: 'CSE',
        year: '4',
        section: 'A'
    };

    // 1. Test Registration
    try {
        const res = await axios.post(`${API_URL}/auth/register`, testUser);
        token = res.data.token;
        logResult('User Registration', true, res.data);
    } catch (e) {
        logResult('User Registration', false, e);
        return; // Stop if auth fails
    }

    // 2. Test Login
    try {
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: testUser.email,
            password: testUser.password
        });
        token = res.data.token; // Update token just in case
        logResult('User Login', true, res.data);
    } catch (e) {
        logResult('User Login', false, e);
    }

    // Configure headers for protected routes
    const config = {
        headers: { Authorization: `Bearer ${token}` }
    };

    // 3. Test AI Generation (Coding Question)
    try {
        const aiRes = await axios.post(`${API_URL}/ai/generate`, {
            type: 'coding',
            topic: 'Arrays',
            difficulty: 'Easy'
        }, config);
        logResult('AI Generate Coding Question', true, aiRes.data);
    } catch (e) {
        logResult('AI Generate Coding Question', false, e);
    }

    // 4. Test Fetching Jobs
    try {
        const jobsRes = await axios.get(`${API_URL}/jobs`, config);
        logResult('Get Jobs', true, jobsRes.data);
    } catch (e) {
        logResult('Get Jobs', false, e);
    }

    // 5. Test Fetching Coding Questions
    try {
        const codingRes = await axios.get(`${API_URL}/coding/questions`, config);
        logResult('Get Coding Questions', true, codingRes.data);
    } catch (e) {
        logResult('Get Coding Questions', false, e);
    }

    // 6. Test Code Execution (Piston)
    try {
        const runRes = await axios.post(`${API_URL}/coding/run`, {
            language: 'python',
            code: 'print("Hello World")',
            input: ''
        }, config);
        const passed = runRes.data.results && runRes.data.results[0].received.trim() === 'Hello World';
        logResult('Code Execution (Piston)', passed, runRes.data);
    } catch (e) {
        logResult('Code Execution (Piston)', false, e);
    }

    console.log('\n✨ Tests Completed');
};

runTests();
