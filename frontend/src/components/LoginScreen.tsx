import { useState, useEffect } from 'react';
import { useGoogleLogin } from '@react-oauth/google';

// TODO: Replace with your actual GitHub Client ID
const GITHUB_CLIENT_ID = "Ov23lig2beUp7zfMA0XG";
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Code2, GraduationCap, Github } from 'lucide-react';
import api from '../lib/api';
import { AuthAlert } from './ui/AuthAlert';
import VantaBackground from './VantaBackground';

interface LoginScreenProps {
  onLogin: (role: 'student' | 'admin' | 'college_admin' | 'company_admin') => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [section, setSection] = useState('');
  
  // New Registration Fields
  const [role, setRole] = useState('student');
  const [colleges, setColleges] = useState<any[]>([]);
  const [collegeId, setCollegeId] = useState('');
  const [collegeName, setCollegeName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [enableManualCollege, setEnableManualCollege] = useState(false);
  
  const [loginType, setLoginType] = useState<'general' | 'company'>('general'); // 'general' or 'company'
  
  // Fetch Colleges
  useState(() => {
      api.get('/college/list').then(res => setColleges(res.data)).catch(console.error);
  });

  const [alertState, setAlertState] = useState<{
    variant: 'success' | 'error' | 'warning' | 'info';
    message: string;
    isVisible: boolean;
    autoClose?: boolean;
  }>({
    variant: 'info',
    message: '',
    isVisible: false,
    autoClose: false,
  });

  const showAlert = (variant: 'success' | 'error' | 'warning' | 'info', message: string, autoClose = false) => {
    setAlertState({ variant, message, isVisible: true, autoClose });
  };

  const handleLogin = async () => {
    // Basic validation
    if (!email || !password) {
        showAlert('error', 'Please Fill All Required Fields');
        return;
    }

    try {
      showAlert('info', 'Logging You In...');
      const res = await api.post('/auth/login', { 
        email: email.trim().toLowerCase(), 
        password: password.trim() 
      });
      
      const role = res.data.role;

      // Role Verification based on loginType
      if (loginType === 'company' && role !== 'company_admin') {
          showAlert('error', 'Access Denied. Please login via Student/Staff portal.');
          sessionStorage.removeItem('user');
          sessionStorage.removeItem('token');
          return;
      }
      if (loginType === 'general' && role === 'company_admin') {
           showAlert('error', 'Recruiters, please use the Company Login section.');
           sessionStorage.removeItem('user');
           sessionStorage.removeItem('token');
           return;
      }

      // Save user data (token + info)
      sessionStorage.setItem('user', JSON.stringify(res.data));
      sessionStorage.setItem('token', res.data.token);
      
      showAlert('success', `Welcome Back, ${res.data.name}!`, true);
      
      // Delay navigation slightly to show success message
      setTimeout(() => {
        onLogin(role);
      }, 1500);
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Server Error — Try Again Later';
      showAlert('error', msg === 'Invalid credentials' ? 'Invalid Email or Password' : msg);
    }
  };

  const handleRegister = async () => {
    if (!name || !email || !password) {
         showAlert('error', 'Please Fill All Required Fields');
         return;
    }
    if (password.length < 6) {
        showAlert('error', 'Password Must Be At Least 6 Characters', true);
        return;
    }

    try {
      showAlert('info', 'Creating Your Account...');
      const res = await api.post('/auth/register', { 
         name, 
         email, 
         password,
         role: role,
         collegeId: role === 'student' && !enableManualCollege ? collegeId : undefined,
         collegeName: (role === 'college_admin' || (role === 'student' && enableManualCollege)) ? collegeName : undefined,
         companyName: role === 'company_admin' ? companyName : undefined,
         department: role === 'student' ? department : undefined,
         year: role === 'student' ? year : undefined,
         section: role === 'student' ? section : undefined
      });
      
      sessionStorage.setItem('user', JSON.stringify(res.data));
      sessionStorage.setItem('token', res.data.token);
      
      showAlert('success', 'Account Created Successfully! 🎉', true);
      
      setTimeout(() => {
          onLogin(role as any);
      }, 1500);
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Registration failed';
      showAlert('error', msg.includes('duplicate') ? 'Email Already Registered' : msg);
    }
  };



  const handleGithubLogin = () => {
    window.location.assign(`https://github.com/login/oauth/authorize?client_id=${GITHUB_CLIENT_ID}&scope=user:email`);
  };

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');

    if (code) {
      // Clear code from URL to prevent loop/re-use
      window.history.replaceState({}, document.title, "/"); 
      
      const loginWithGithub = async () => {
          try {
            showAlert('info', 'Verifying GitHub Account...');
            const res = await api.post('/auth/github', { code });
            
            sessionStorage.setItem('user', JSON.stringify(res.data));
            sessionStorage.setItem('token', res.data.token);
            
            showAlert('success', `Welcome, ${res.data.name}!`, true);
            
            setTimeout(() => {
              onLogin(res.data.role);
            }, 1500);
          } catch (error) {
            console.error(error);
            showAlert('error', 'GitHub Login Failed');
          }
      };
      
      loginWithGithub();
    }
  }, []); // Run once on mount

  const startGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        showAlert('info', 'Verifying Google Account...');
        const res = await api.post('/auth/google', { 
          token: tokenResponse.access_token 
        });
        
        sessionStorage.setItem('user', JSON.stringify(res.data));
        sessionStorage.setItem('token', res.data.token);
        
        showAlert('success', `Welcome, ${res.data.name}!`, true);
        
        setTimeout(() => {
          onLogin(res.data.role);
        }, 1500);
      } catch (error: any) {
        console.error(error);
        showAlert('error', 'Google Login Failed');
      }
    },
    onError: () => {
      showAlert('error', 'Google Login Failed');
    }
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      <VantaBackground />
      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Code2 className="size-10 text-[#2EC866]" />
            <GraduationCap className="size-10 text-[#2EC866]" />
          </div>
          <h1 className="text-[#2EC866] mb-2">{loginType === 'company' ? 'Recruiter Portal' : 'PlacementPro AI'}</h1>
          <p className="text-gray-400">{loginType === 'company' ? 'Login to manage jobs and candidates' : 'AI-Enabled Placement Training & Assessment'}</p>
        </div>

        <div className="min-h-[60px]">
             <AuthAlert 
                variant={alertState.variant} 
                message={alertState.message} 
                isVisible={alertState.isVisible} 
                autoClose={alertState.autoClose}
                onClose={() => setAlertState(prev => ({ ...prev, isVisible: false }))}
             />
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid w-full grid-cols-2 bg-[#161b22] border border-[#30363d]">
            <TabsTrigger value="login" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Login
            </TabsTrigger>
            <TabsTrigger value="register" className="data-[state=active]:bg-[#2EC866] data-[state=active]:text-black">
              Register
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4 mt-6">
            <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-email" className="text-gray-300">Email</Label>
                <Input
                  id="login-email"
                  type="email"
                  placeholder={loginType === 'company' ? "recruiter@company.com" : "student@college.edu"}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-gray-300">Password</Label>
                <Input
                  id="login-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                />
              </div>
              <Button onClick={handleLogin} className={`w-full ${loginType === 'company' ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-[#2EC866] hover:bg-[#26a356] text-black'}`}>
                {loginType === 'company' ? 'Login as Recruiter' : 'Login'}
              </Button>
              
              <div className="text-center mt-4">
                  {loginType === 'general' ? (
                      <button onClick={() => setLoginType('company')} className="text-sm text-blue-400 hover:underline">
                          Are you a Recruiter? Login here
                      </button>
                  ) : (
                      <button onClick={() => setLoginType('general')} className="text-sm text-[#2EC866] hover:underline">
                          Back to Student/Staff Login
                      </button>
                  )}
              </div>

              {loginType !== 'company' && (
                <>
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <span className="w-full border-t border-[#30363d]" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="bg-[#161b22] px-2 text-gray-400">Or continue with</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <Button 
                      variant="outline" 
                      onClick={() => startGoogleLogin()}
                      className="bg-[#0d1117] border-[#30363d] hover:bg-[#21262d] text-white hover:text-white"
                    >
                      <svg className="mr-2 h-4 w-4" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                      </svg>
                      Google
                    </Button>
                    <Button 
                      variant="outline" 
                      onClick={handleGithubLogin}
                      className="bg-[#0d1117] border-[#30363d] hover:bg-[#21262d] text-white hover:text-white"
                    >
                      <Github className="mr-2 h-4 w-4 text-white" />
                      GitHub
                    </Button>
                  </div>
                </>
              )}

            </div>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-6">
            <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-6 space-y-4">
               {/* Role Selection */}
              <div className="space-y-2">
                <Label htmlFor="role" className="text-gray-300">I am a...</Label>
                <Select value={role} onValueChange={setRole}>
                  <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Select Role" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="student">Student</SelectItem>
                    <SelectItem value="college_admin">College Admin</SelectItem>
                    <SelectItem value="company_admin">Company Recruiter</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="register-name" className="text-gray-300">Full Name</Label>
                <Input
                  id="register-name"
                  type="text"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-email" className="text-gray-300">Email</Label>
                <Input
                  id="register-email"
                  type="email"
                  placeholder="student@college.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="register-password" className="text-gray-300">Password</Label>
                <Input
                  id="register-password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                />
              </div>

              {/* Conditional Fields Based on Role */}
              {role === 'student' && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="college" className="text-gray-300">College</Label>
                    {!enableManualCollege ? (
                        <div className="space-y-2">
                            <Select value={collegeId} onValueChange={setCollegeId}>
                            <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                                <SelectValue placeholder="Select College" />
                            </SelectTrigger>
                            <SelectContent className="bg-[#161b22] border-[#30363d]">
                                {colleges.map((c: any) => (
                                <SelectItem key={c._id} value={c._id}>{c.name}</SelectItem>
                                ))}
                            </SelectContent>
                            </Select>
                            <button 
                                type="button"
                                onClick={() => { setEnableManualCollege(true); setCollegeId(''); }}
                                className="text-xs text-[#2EC866] hover:underline"
                            >
                                Can't find your college? Enter manually
                            </button>
                        </div>
                    ) : (
                        <div className="space-y-2">
                            <Input
                                id="manualCollegeName"
                                placeholder="Enter College Name (e.g. IIT Madras)"
                                value={collegeName}
                                onChange={(e) => setCollegeName(e.target.value)}
                                className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                            />
                            <button 
                                type="button"
                                onClick={() => { setEnableManualCollege(false); setCollegeName(''); }}
                                className="text-xs text-blue-400 hover:underline"
                            >
                                Back to Selection List
                            </button>
                        </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="department" className="text-gray-300">Department</Label>
                    <Select value={department} onValueChange={setDepartment}>
                      <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent className="bg-[#161b22] border-[#30363d]">
                        <SelectItem value="CSE">Computer Science</SelectItem>
                        <SelectItem value="ECE">Electronics & Communication</SelectItem>
                        <SelectItem value="EEE">Electrical & Electronics</SelectItem>
                        <SelectItem value="MECH">Mechanical</SelectItem>
                        <SelectItem value="CIVIL">Civil</SelectItem>
                        <SelectItem value="IT">Information Technology</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="year" className="text-gray-300">Year</Label>
                      <Select value={year} onValueChange={setYear}>
                        <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                          <SelectValue placeholder="Year" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#161b22] border-[#30363d]">
                          <SelectItem value="1">1st Year</SelectItem>
                          <SelectItem value="2">2nd Year</SelectItem>
                          <SelectItem value="3">3rd Year</SelectItem>
                          <SelectItem value="4">4th Year</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="section" className="text-gray-300">Section</Label>
                      <Select value={section} onValueChange={setSection}>
                        <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                          <SelectValue placeholder="Section" />
                        </SelectTrigger>
                        <SelectContent className="bg-[#161b22] border-[#30363d]">
                          <SelectItem value="a">Section A</SelectItem>
                          <SelectItem value="b">Section B</SelectItem>
                          <SelectItem value="c">Section C</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}

              {role === 'college_admin' && (
                  <div className="space-y-2">
                    <Label htmlFor="collegeName" className="text-gray-300">College Name</Label>
                    <Input
                      id="collegeName"
                      placeholder="Enter College Name"
                      value={collegeName}
                      onChange={(e) => setCollegeName(e.target.value)}
                      className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                    />
                  </div>
              )}

              {role === 'company_admin' && (
                  <div className="space-y-2">
                    <Label htmlFor="companyName" className="text-gray-300">Company Name</Label>
                    <Input
                      id="companyName"
                      placeholder="Enter Company Name"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="bg-[#0d1117] border-[#30363d] text-white placeholder:text-gray-500"
                    />
                  </div>
              )}
              <Button onClick={handleRegister} className="w-full bg-[#2EC866] hover:bg-[#26a356] text-black">
                Register
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
