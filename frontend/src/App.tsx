import { useState, useEffect } from 'react';
import { LoginScreen } from './components/LoginScreen';
import { StudentDashboard } from './components/StudentDashboard';
import { CodingPractice } from './components/CodingPractice';
import { CodeEditor } from './components/CodeEditor';
import { AptitudePractice } from './components/AptitudePractice';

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
import { StudentInterviewList } from './components/StudentInterviewList';
import { AdminDashboard } from './components/AdminDashboard';
import { ExamPortal } from './components/ExamPortal';

import { CompanyDashboard } from './components/CompanyDashboard';

import { CompleteRegistration } from './components/CompleteRegistration';
import { ProfileSection } from './components/ProfileSection';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<'student' | 'admin' | 'college_admin' | 'company_admin'>('student');
  const [selectedProblem, setSelectedProblem] = useState<any>(null);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    const token = sessionStorage.getItem('token');

    if (storedUser && token) {
      try {
        const user = JSON.parse(storedUser);
         // Check profile completeness for students
        if (user.role === 'student' && user.isProfileComplete === false) {
             setIsLoggedIn(true); // Technically logged in, just incomplete
             setUserRole(user.role);
             setCurrentScreen('complete-registration');
             return;
        }

        setIsLoggedIn(true);
        setUserRole(user.role);
        
        // Restore screen based on role
        if (user.role === 'admin' || user.role === 'college_admin') {
          setCurrentScreen('admin-dashboard');
        } else if (user.role === 'company_admin') {
          setCurrentScreen('company-dashboard');
        } else {
          setCurrentScreen('dashboard');
        }

      } catch (error) {
        console.error("Failed to parse stored user", error);
        sessionStorage.removeItem('user');
        sessionStorage.removeItem('token');
      }
    }
  }, []);

  const handleLogin = (role: 'student' | 'admin' | 'college_admin' | 'company_admin') => {
    const storedUser = sessionStorage.getItem('user');
    let isProfileComplete = true; // Default to true if not present
    if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user.isProfileComplete === false) isProfileComplete = false;
    }

    setIsLoggedIn(true);
    setUserRole(role);
    
    if (role === 'student' && !isProfileComplete) {
        setCurrentScreen('complete-registration');
        return;
    }

    if (role === 'admin' || role === 'college_admin') {
      setCurrentScreen('admin-dashboard');
    } else if (role === 'company_admin') {
      setCurrentScreen('company-dashboard');
    } else {
      setCurrentScreen('dashboard');
    }
  };

  const handleRegistrationComplete = () => {
       setCurrentScreen('dashboard');
  };

  const handleLogout = () => {
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('token');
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

  const getUser = () => {
      const u = sessionStorage.getItem('user');
      return u ? JSON.parse(u) : {};
  };

  return (
    <div className="min-h-screen bg-[#0d1117]">
      {currentScreen === 'complete-registration' && (
        <CompleteRegistration onComplete={handleRegistrationComplete} user={getUser()} />
      )}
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

      {currentScreen === 'admin-exam-creation' && (
        <AdminExamCreation onBack={() => navigate((userRole === 'admin' || userRole === 'college_admin') ? 'admin-dashboard' : 'dashboard')} />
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
      {currentScreen === 'student-interview-list' && (
        <StudentInterviewList onNavigate={navigate} onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'ai-mock-interview' && (
        <AIMockInterview 
            onBack={() => navigate('student-interview-list')} 
            interviewId={selectedProblem?.interviewId}
            interviewTitle={selectedProblem?.interviewTitle}
        />
      )}
      {currentScreen === 'admin-dashboard' && (
        <AdminDashboard onNavigate={navigate} onLogout={handleLogout} />
      )}

      {currentScreen === 'company-dashboard' && (
        <CompanyDashboard 
          onLogout={handleLogout} 
        />
      )}
      {currentScreen === 'profile' && (
        <ProfileSection onBack={() => navigate('dashboard')} />
      )}
      {currentScreen === 'exam-portal' && (
        <ExamPortal onBack={() => navigate('dashboard')} />
      )}
    </div>
  );
}
