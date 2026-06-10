import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { Navigate } from 'react-router-dom';
import { Sparkles, X, User, Lock, BookOpen } from 'lucide-react';
import { auth, db, loginWithGoogle } from '../lib/firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';

export default function Login() {
  const { user } = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [usernameOrEmail, setUsernameOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorInfo, setErrorInfo] = useState('');
  const [loading, setLoading] = useState(false);

  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher'>('student');

  if (user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorInfo('');
    setLoading(true);
    
    try {
      const targetEmail = usernameOrEmail.includes('@') ? usernameOrEmail : `${usernameOrEmail}@smartgrade5.local`;
      if (mode === 'register') {
        const userCredential = await createUserWithEmailAndPassword(auth, targetEmail, password);
        const newUser = userCredential.user;
        
        // Define role based on selection
        const role = targetEmail === 'tamruochat35@gmail.com' ? 'teacher' : selectedRole;
        
        const userData = {
          id: newUser.uid,
          name: fullName || targetEmail.split('@')[0],
          email: targetEmail.endsWith('@smartgrade5.local') ? targetEmail.replace('@smartgrade5.local', '') : targetEmail,
          role: role,
          avatar: `https://api.dicebear.com/7.x/${role === 'teacher' ? 'micah' : 'adventurer'}/svg?seed=${newUser.uid}&backgroundColor=${role === 'teacher' ? 'f9c9b6,f8b195,f67280' : 'b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc'}`,
          class: '5A1',
          xp: 0,
          coins: 0,
          level: 1,
          badges: [],
          averageScore: 0,
          assignmentsCompleted: 0,
          learningTimeHours: 0
        };

        // Create user document in Firestore
        await setDoc(doc(db, 'users', newUser.uid), userData);
        
      } else {
        // Login mode
        await signInWithEmailAndPassword(auth, targetEmail, password);
      }
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/email-already-in-use') {
        setErrorInfo('Email này đã được đăng ký.');
      } else if (error.code === 'auth/invalid-login-credentials' || error.code === 'auth/wrong-password') {
        setErrorInfo('Sai email hoặc mật khẩu.');
      } else {
        setErrorInfo(error.message || 'Đã có lỗi xảy ra. Vui lòng thử lại.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorInfo('');
    setLoading(true);
    try {
      const firebaseUser = await loginWithGoogle();
      
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      if (!userDoc.exists()) {
        const role = firebaseUser.email === 'tamruochat35@gmail.com' ? 'teacher' : selectedRole;
        
        const userData = {
          id: firebaseUser.uid,
          name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Tài khoản mới',
          email: firebaseUser.email || '',
          role: role,
          avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/${role === 'teacher' ? 'micah' : 'adventurer'}/svg?seed=${firebaseUser.uid}&backgroundColor=${role === 'teacher' ? 'f9c9b6,f8b195,f67280' : 'b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc'}`,
          class: '5A1',
          xp: 0,
          coins: 0,
          level: 1,
          badges: [],
          averageScore: 0,
          assignmentsCompleted: 0,
          learningTimeHours: 0
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), userData);
      }
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/configuration-not-found') {
        setErrorInfo('Bị lỗi thiết lập! Bạn cần vào Firebase Console > Authentication > Sign-in method, bật "Google".');
      } else if (error.code === 'auth/unauthorized-domain') {
        setErrorInfo('Tên miền chưa được phép! Bạn cần thêm tên miền hiện tại vào Authorized domains trong Firebase Console > Authentication > Settings.');
      } else if (error.code === 'auth/popup-closed-by-user') {
        setErrorInfo('Bạn đã đóng cửa sổ đăng nhập.');
      } else {
        setErrorInfo(error.message || 'Đã có lỗi xảy ra khi đăng nhập bằng Google.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-violet-400/20 blur-[120px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-fuchsia-400/20 blur-[120px] rounded-full pointer-events-none"></div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white/80 backdrop-blur-xl p-8 md:p-12 rounded-3xl w-full max-w-md text-center border border-white z-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
      >
        <div className="w-24 h-24 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-3xl mx-auto flex items-center justify-center mb-6 shadow-xl shadow-fuchsia-200 rotate-3 hover:rotate-6 transition-transform duration-300">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        <h1 className="text-4xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 mb-3 font-sans tracking-tight">Smart Friend</h1>
        <p className="text-slate-500 mb-8 font-medium text-lg">Khơi nguồn cảm hứng số</p>

        <div className="flex gap-4 w-full mb-6 relative z-10 justify-center">
          <button 
            onClick={() => setSelectedRole('student')} 
            className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-300 ${selectedRole === 'student' ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-fuchsia-200" : "bg-slate-100/50 text-slate-500 hover:bg-slate-100"}`}
          >
            Học sinh
          </button>
          <button 
            onClick={() => setSelectedRole('teacher')} 
            className={`flex-1 py-3 px-4 rounded-xl font-bold transition-all duration-300 ${selectedRole === 'teacher' ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-fuchsia-200" : "bg-slate-100/50 text-slate-500 hover:bg-slate-100"}`}
          >
            Giáo viên
          </button>
        </div>

        <div className="space-y-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full flex items-center justify-center gap-3 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 p-4 rounded-2xl font-bold text-xl shadow-sm transition-all"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Tiếp tục với Google
          </motion.button>
          
          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-slate-200"></div>
            <span className="text-slate-400 font-medium">Hoặc</span>
            <div className="flex-1 h-px bg-slate-200"></div>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setMode('login'); setIsModalOpen(true); }}
            className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-900 text-white p-4 rounded-2xl font-bold text-xl shadow-md transition-colors"
          >
            Đăng nhập bằng Email
          </motion.button>
          
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setMode('register'); setIsModalOpen(true); }}
            className="w-full flex items-center justify-center gap-3 bg-violet-100 hover:bg-violet-200 text-violet-700 p-4 rounded-2xl font-bold text-xl transition-colors"
          >
            Tạo tài khoản mới
          </motion.button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, y: 50, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              className="bg-white w-full max-w-md rounded-3xl overflow-hidden shadow-2xl border border-white"
            >
              <div className="bg-gradient-to-r from-violet-500 to-fuchsia-500 p-8 text-white text-center relative">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="absolute right-4 top-4 text-white/70 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="w-16 h-16 bg-white/20 rounded-2xl mx-auto flex items-center justify-center mb-4 backdrop-blur-md">
                  {mode === 'login' ? <Lock className="w-8 h-8 text-white" /> : <User className="w-8 h-8 text-white" />}
                </div>
                <h2 className="text-2xl font-bold">{mode === 'login' ? 'Đăng nhập' : 'Tạo tài khoản mới'}</h2>
                <p className="text-white/80 mt-1">{mode === 'login' ? 'Chào mừng bạn quay trở lại Smart Friend!' : 'Bắt đầu hành trình mới với Smart Friend'}</p>
              </div>
              
              <form onSubmit={handleSubmit} className="p-8 space-y-5 text-left">
                {errorInfo && (
                  <div className="bg-rose-50 text-rose-600 p-3 rounded-xl mb-4 font-medium text-sm text-center border border-rose-100">
                    {errorInfo}
                  </div>
                )}
                
                {mode === 'register' && (
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Họ và tên của bạn</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <User className="h-5 w-5 text-violet-400" />
                      </div>
                      <input 
                        type="text" 
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all text-slate-800 font-medium"
                        placeholder="Nguyễn Văn A"
                        required={mode === 'register'}
                      />
                    </div>
                  </div>
                )}
                
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Tên đăng nhập / Email</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-violet-400" />
                    </div>
                    <input 
                      type="text" 
                      value={usernameOrEmail}
                      onChange={(e) => setUsernameOrEmail(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all text-slate-800 font-medium"
                      placeholder="Tên đăng nhập hoặc Email..."
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Mật khẩu</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-violet-400" />
                    </div>
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-violet-500 focus:border-violet-500 outline-none transition-all text-slate-800 font-medium"
                      placeholder="••••••••"
                      required
                      minLength={6}
                    />
                  </div>
                </div>
                
                <button 
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-violet-500 to-fuchsia-500 hover:from-violet-600 hover:to-fuchsia-600 text-white font-bold py-4 rounded-xl shadow-md shadow-fuchsia-200 transition-all text-lg mt-6 flex justify-center items-center gap-2 disabled:opacity-50"
                >
                  {loading ? 'Đang xử lý...' : (mode === 'login' ? 'Đăng nhập ngay' : 'Đăng ký')}
                </button>
                
                <div className="text-center mt-6">
                  <button 
                    type="button"
                    onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                    className="text-violet-600 font-bold hover:text-violet-800 transition-colors"
                  >
                    {mode === 'login' ? 'Chưa có tài khoản? Đăng ký ngay' : 'Đã có tài khoản? Đăng nhập'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
