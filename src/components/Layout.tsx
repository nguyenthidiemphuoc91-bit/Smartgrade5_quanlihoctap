import React from 'react';
import { Outlet, Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  BookOpen, 
  LayoutDashboard, 
  PenTool, 
  Trophy, 
  Users, 
  LogOut, 
  Bot,
  FileVideo,
  Gamepad2,
  Database,
  Sparkles
} from 'lucide-react';
import { cn } from '../utils/cn';

export function Layout() {
  const { user, isTeacher, logout } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const navItems = [
    { name: 'Trang chủ', path: '/', icon: LayoutDashboard },
    { name: 'Góc học tập', path: '/learning', icon: FileVideo },
    { name: 'Bài tập', path: '/assignments', icon: PenTool },
    { name: 'Kiểm tra', path: '/tests', icon: BookOpen },
    { name: 'Ngân hàng câu hỏi', path: '/questions', icon: Database, teacherOnly: true },
    { name: 'Xếp hạng & Thưởng', path: '/ranking', icon: Trophy, studentOnly: true },
    { name: 'Học sinh', path: '/students', icon: Users, teacherOnly: true },
    { name: 'Trò chơi', path: '/games', icon: Gamepad2 },
    { name: 'Trợ lý AI', path: '/assistant', icon: Bot, studentOnly: true },
  ];

  return (
    <div className="flex h-screen bg-slate-50 font-sans pb-16 md:pb-0">
      {/* Sidebar - Modernized with gradients */}
      <aside className="w-64 bg-white/80 backdrop-blur-xl border-r border-indigo-100 flex flex-col shadow-[4px_0_24px_rgba(79,70,229,0.05)] hidden md:flex">
        <div className="p-5 flex items-center justify-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-fuchsia-200 transform hover:scale-105 transition-transform duration-300">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600 tracking-tight">Smart Friend</h1>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-violet-100 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-violet-200 pb-4">
          {navItems.map((item) => {
            if (item.teacherOnly && !isTeacher) return null;
            if (item.studentOnly && isTeacher) return null;
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));

            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-2xl transition-all font-bold group",
                  isActive 
                    ? "bg-gradient-to-r from-violet-500 to-fuchsia-500 text-white shadow-md shadow-fuchsia-200" 
                    : "text-slate-500 hover:bg-violet-50 hover:text-violet-700"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-white" : "text-violet-400 group-hover:text-violet-600")} />
                <span className="text-sm">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-violet-100/50 bg-white/50">
          <div className="flex items-center gap-3 px-3 py-2.5 bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl mb-3 shadow-sm border border-indigo-100/50">
            <img src={user.avatar} alt="Avatar" className="w-9 h-9 rounded-full border-2 border-white shadow-sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
              <p className="text-xs text-fuchsia-600 font-bold capitalize">{user.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center justify-center gap-2 px-4 py-2.5 w-full rounded-2xl transition-all font-bold text-rose-500 hover:bg-rose-50 hover:text-rose-700 hover:shadow-sm border border-transparent hover:border-rose-100"
          >
            <LogOut className="w-4 h-4" />
            <span className="text-sm">Đăng xuất</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-slate-50/50">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white/80 backdrop-blur-md border-b border-violet-100 shadow-sm z-20">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-xl flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-fuchsia-600">Smart Friend</h1>
          </div>
          <button onClick={logout} className="text-slate-400 hover:text-rose-600 p-2"><LogOut className="w-6 h-6" /></button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8 w-full relative">
          <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-violet-500/10 to-transparent hidden md:block pointer-events-none"></div>
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <Outlet />
          </div>
        </div>

        {/* Mobile Bottom Navigation */}
        <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 flex justify-around p-2 pb-2 shadow-[0_-4px_24px_rgba(0,0,0,0.05)]">
          {navItems.filter(item => {
            if (item.teacherOnly && !isTeacher) return false;
            if (item.studentOnly && isTeacher) return false;
            return true;
          }).slice(0, 5).map((item) => {
            const isActive = location.pathname === item.path || (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex flex-col items-center gap-1 p-2 min-w-[64px] rounded-xl transition-all",
                  isActive ? "text-violet-600" : "text-slate-400 hover:bg-slate-50"
                )}
              >
                <item.icon className={cn("w-5 h-5", isActive && "text-violet-600 drop-shadow-md")} />
                <span className="text-[10px] font-bold line-clamp-1">{item.name}</span>
              </Link>
            );
          })}
        </div>
      </main>
    </div>
  );
}
