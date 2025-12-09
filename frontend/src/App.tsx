import { useState } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { CodingPractice } from './components/CodingPractice';
import { CodeEditor } from './components/CodeEditor';
import { AptitudePractice } from './components/AptitudePractice';
import { TopicWisePractice } from './components/TopicWisePractice';
import { AdminExamCreation } from './components/AdminExamCreation';
import { MockTest } from './components/MockTest';
import { ResultsPage } from './components/ResultsPage';
import { PerformanceAnalytics } from './components/PerformanceAnalytics';
import { AIChatbot } from './components/AIChatbot';
import { AIStudyMentor } from './components/AIStudyMentor';
import { AIQuestionGenerator } from './components/AIQuestionGenerator';
import { ManualQuestionEntry } from './components/ManualQuestionEntry';
import { StudyMaterials } from './components/StudyMaterials';
import { ResumeScanner } from './components/ResumeScanner';
import { InterviewPrep } from './components/InterviewPrep';
import { Leaderboard } from './components/Leaderboard';
import { DailyQuiz } from './components/DailyQuiz';
import { JobRecommendationEngine } from './components/JobRecommendationEngine';
import { AIMockInterview } from './components/AIMockInterview';
import { AdminDashboard } from './components/AdminDashboard';
import { ExamPortal } from './components/ExamPortal';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'student' | 'admin'>('student');
  const [selectedProblem, setSelectedProblem] = useState<any>(null);

  const handleLogin = (role: 'student' | 'admin') => {
    setIsLoggedIn(true);
    setUserRole(role);
    setUserRole(role);
    if (role === 'admin') {
      setCurrentScreen('admin-dashboard');
    } else {
      setCurrentScreen('dashboard');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentScreen('login');
  };

  const navigate = (screen: string, data?: any) => {
    setCurrentScreen(screen);
    if (data) {
      setSelectedProblem(data);
    }
  };

  if (!isLoggedIn) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {currentScreen === 'dashboard' && (
        <StudentDashboard onNavigate={navigate} onLogout={handleLogout} userRole={userRole} />
      )}
      {currentScreen === 'coding-practice' && (
        <CodingPractice onNavigate={navigate} onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'code-editor' && (
        <CodeEditor problem={selectedProblem} onBack={() => navigate('coding-practice')} />
      )}
      {currentScreen === 'aptitude-practice' && (
        <AptitudePractice onNavigate={navigate} onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'topic-wise-practice' && (
        <TopicWisePractice onNavigate={navigate} onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'admin-exam-creation' && (
        <AdminExamCreation onBack={() => navigate(userRole === 'admin' ? 'admin-dashboard' : 'dashboard')} />
      )}
      {currentScreen === 'mock-test' && (
        <MockTest onNavigate={navigate} onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'results' && (
        <ResultsPage onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'analytics' && (
        <PerformanceAnalytics onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'chatbot' && (
        <AIChatbot onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'study-mentor' && (
        <AIStudyMentor onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'question-generator' && (
        <AIQuestionGenerator onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'manual-entry' && (
        <ManualQuestionEntry onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'study-materials' && (
        <StudyMaterials onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'resume-scanner' && (
        <ResumeScanner onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'interview-prep' && (
        <InterviewPrep onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'leaderboard' && (
        <Leaderboard onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'daily-quiz' && (
        <DailyQuiz onNavigate={navigate} onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'job-recommendations' && (
        <JobRecommendationEngine onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'ai-mock-interview' && (
        <AIMockInterview onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'admin-dashboard' && (
        <AdminDashboard onNavigate={navigate} onLogout={handleLogout} />
      )}
      {currentScreen === 'exam-portal' && (
        <ExamPortal onBack={() => navigate('dashboard')} />
      )}
    </div>
  );
}
