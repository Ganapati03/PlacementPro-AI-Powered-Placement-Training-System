import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Code2, GraduationCap } from 'lucide-react';
import api from '../lib/api';
// import { toast } from 'sonner'; // Removed in favor of AuthAlert
import { AuthAlert } from './ui/AuthAlert';

interface LoginScreenProps {
  onLogin: (role: 'student' | 'admin') => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [section, setSection] = useState('');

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
      
      // Save user data (token + info)
      localStorage.setItem('user', JSON.stringify(res.data));
      localStorage.setItem('token', res.data.token);
      
      const role = res.data.role === 'admin' ? 'admin' : 'student';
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
         role: 'student',
         department,
         year,
         section
      });
      
      localStorage.setItem('user', JSON.stringify(res.data));
      localStorage.setItem('token', res.data.token);
      
      showAlert('success', 'Account Created Successfully! 🎉', true);
      
      setTimeout(() => {
          onLogin('student');
      }, 1500);
    } catch (error: any) {
      console.error(error);
      const msg = error.response?.data?.message || 'Registration failed';
      showAlert('error', msg.includes('duplicate') ? 'Email Already Registered' : msg);
    }
  };

  const handleAdminLogin = async () => {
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
        if (res.data.role !== 'admin') {
            showAlert('error', 'User Not Found (Not an Admin)');
            return;
        }
        localStorage.setItem('user', JSON.stringify(res.data));
        localStorage.setItem('token', res.data.token);
        
        showAlert('success', 'Login Successful! 👋', true);
        
        setTimeout(() => {
             onLogin('admin');
        }, 1500);
      } catch (error: any) {
        const msg = error.response?.data?.message || 'Login failed';
        showAlert('error', msg);
      }
  };

  return (
    <div className="min-h-screen bg-[#0d1117] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="w-full max-w-md space-y-6 relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Code2 className="size-10 text-[#2EC866]" />
            <GraduationCap className="size-10 text-[#2EC866]" />
          </div>
          <h1 className="text-[#2EC866] mb-2">PlacementPro AI</h1>
          <p className="text-gray-400">AI-Enabled Placement Training & Assessment</p>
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
                  placeholder="student@college.edu"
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
              <Button onClick={handleLogin} className="w-full bg-[#2EC866] hover:bg-[#26a356] text-black">
                Login as Student
              </Button>
              <Button onClick={handleAdminLogin} variant="outline" className="w-full border-[#30363d] text-gray-300 hover:bg-[#161b22]">
                Login as Admin
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="register" className="space-y-4 mt-6">
            <div className="bg-[#161b22] border border-[#30363d] rounded-lg p-6 space-y-4">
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
              <div className="space-y-2">
                <Label htmlFor="department" className="text-gray-300">Department</Label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger className="bg-[#0d1117] border-[#30363d] text-white">
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161b22] border-[#30363d]">
                    <SelectItem value="cse">Computer Science</SelectItem>
                    <SelectItem value="ece">Electronics & Communication</SelectItem>
                    <SelectItem value="eee">Electrical & Electronics</SelectItem>
                    <SelectItem value="mech">Mechanical</SelectItem>
                    <SelectItem value="civil">Civil</SelectItem>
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
