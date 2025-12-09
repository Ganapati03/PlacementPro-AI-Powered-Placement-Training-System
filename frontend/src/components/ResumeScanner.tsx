import { ArrowLeft, Upload, FileText, CheckCircle, XCircle, TrendingUp } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { useState } from 'react';

interface ResumeScannerProps {
  onBack: () => void;
}

export function ResumeScanner({ onBack }: ResumeScannerProps) {
  const [uploaded, setUploaded] = useState(false);
  const [scanning, setScanning] = useState(false);

  const handleUpload = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setUploaded(true);
    }, 2000);
  };

  const atsScore = 78;

  const analysisResults = {
    strengths: [
      'Clear contact information',
      'Good use of action verbs',
      'Quantifiable achievements',
      'Relevant technical skills listed',
    ],
    improvements: [
      'Add more keywords from job descriptions',
      'Include project outcomes',
      'Optimize section headers',
      'Add certifications section',
    ],
    missingKeywords: [
      'React.js',
      'Node.js',
      'Agile',
      'CI/CD',
      'Cloud computing',
    ],
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      <header className="bg-[#161b22] border-b border-[#30363d] sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              onClick={onBack}
              className="text-gray-300 hover:text-white"
            >
              <ArrowLeft className="size-5" />
            </Button>
            <div className="flex items-center gap-2">
              <FileText className="size-6 text-[#2EC866]" />
              <h1 className="text-white">Resume ATS Scanner</h1>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        {!uploaded ? (
          <Card className="bg-[#161b22] border-[#30363d] p-8">
            <div className="text-center">
              <div className="size-20 rounded-full bg-[#2EC866]/10 flex items-center justify-center mx-auto mb-4">
                <Upload className="size-10 text-[#2EC866]" />
              </div>
              <h2 className="text-white mb-2">Upload Your Resume</h2>
              <p className="text-gray-400 mb-6 max-w-md mx-auto">
                Our AI-powered ATS scanner will analyze your resume and provide actionable feedback to improve your chances with applicant tracking systems.
              </p>

              <div className="border-2 border-dashed border-[#30363d] rounded-lg p-12 mb-6 hover:border-[#2EC866] transition-colors">
                <Upload className="size-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-300 mb-2">Drop your resume here or click to browse</p>
                <p className="text-gray-500 text-sm">Supported formats: PDF, DOC, DOCX (Max 5MB)</p>
              </div>

              <Button onClick={handleUpload} disabled={scanning} className="bg-[#2EC866] hover:bg-[#26a356] text-black">
                {scanning ? 'Analyzing...' : 'Upload Resume'}
              </Button>
            </div>
          </Card>
        ) : (
          <div className="space-y-6">
            {/* ATS Score */}
            <Card className="bg-[#161b22] border-[#30363d] p-8">
              <div className="text-center mb-6">
                <div className="inline-flex items-center justify-center size-32 rounded-full bg-[#2EC866]/10 border-4 border-[#2EC866] mb-4">
                  <div className="text-center">
                    <div className="text-[#2EC866]">{atsScore}</div>
                    <div className="text-gray-400 text-sm">/ 100</div>
                  </div>
                </div>
                <h2 className="text-white mb-2">ATS Score</h2>
                <p className="text-gray-400">Your resume has a good chance of passing ATS screening</p>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
                  <div className="text-white mb-1">Content</div>
                  <div className="text-[#2EC866]">85%</div>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
                  <div className="text-white mb-1">Format</div>
                  <div className="text-orange-500">72%</div>
                </div>
                <div className="bg-[#0d1117] border border-[#30363d] rounded-lg p-4 text-center">
                  <div className="text-white mb-1">Keywords</div>
                  <div className="text-orange-500">68%</div>
                </div>
              </div>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Strengths */}
              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle className="size-5 text-[#2EC866]" />
                  <h2 className="text-white">Strengths</h2>
                </div>
                <div className="space-y-2">
                  {analysisResults.strengths.map((strength, index) => (
                    <div key={index} className="flex items-start gap-2 bg-[#2EC866]/10 border border-[#2EC866]/30 rounded p-3">
                      <CheckCircle className="size-4 text-[#2EC866] flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-sm">{strength}</p>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Areas to Improve */}
              <Card className="bg-[#161b22] border-[#30363d] p-6">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="size-5 text-orange-500" />
                  <h2 className="text-white">Areas to Improve</h2>
                </div>
                <div className="space-y-2">
                  {analysisResults.improvements.map((improvement, index) => (
                    <div key={index} className="flex items-start gap-2 bg-orange-500/10 border border-orange-500/30 rounded p-3">
                      <XCircle className="size-4 text-orange-500 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-300 text-sm">{improvement}</p>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            {/* Missing Keywords */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Missing Keywords</h2>
              <p className="text-gray-400 text-sm mb-4">
                Adding these keywords can improve your ATS score for technical roles:
              </p>
              <div className="flex flex-wrap gap-2">
                {analysisResults.missingKeywords.map((keyword, index) => (
                  <Badge key={index} variant="outline" className="border-[#30363d] text-gray-300 bg-[#0d1117]">
                    {keyword}
                  </Badge>
                ))}
              </div>
            </Card>

            {/* Actions */}
            <Card className="bg-[#161b22] border-[#30363d] p-6">
              <h2 className="text-white mb-4">Next Steps</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button className="bg-[#2EC866] hover:bg-[#26a356] text-black">
                  Download Report
                </Button>
                <Button variant="outline" className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]">
                  Optimize Resume
                </Button>
                <Button variant="outline" className="border-[#30363d] text-gray-300 hover:bg-[#0d1117]" onClick={() => setUploaded(false)}>
                  Scan Another Resume
                </Button>
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
