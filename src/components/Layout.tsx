import React from 'react';
import { Outlet, Navigate, Link } from 'react-router-dom';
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
  Database
} from 'lucide-react';
import { cn } from '../utils/cn';

export function Layout() {
  const { user, isTeacher, logout } = useAuth();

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
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* Sidebar */}
      <aside className="w-68 bg-white border-r border-slate-200 flex flex-col shadow-[2px_0_10px_rgba(0,0,0,0.02)] hidden md:flex">
        <div className="p-6 flex items-center justify-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-indigo-200 transform rotate-[-4deg]">
            <BookOpen className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-extrabold text-slate-800 tracking-tight font-display">Lớp 5 Thông Minh</h1>
        </div>

        <nav className="flex-1 px-4 py-2 space-y-1.5 overflow-y-auto scrollbar-hide">
          {navItems.map((item) => {
            if (item.teacherOnly && !isTeacher) return null;
            if (item.studentOnly && isTeacher) return null;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all font-semibold text-slate-500 hover:bg-indigo-50 hover:text-indigo-700"
                )}
              >
                <item.icon className="w-5 h-5" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3 px-4 py-3 bg-slate-50 rounded-2xl mb-4 shadow-sm border border-slate-100">
            <img src={user.avatar} alt="Avatar" className="w-10 h-10 rounded-full border-2 border-white shadow-sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
              <p className="text-xs text-indigo-600 font-medium capitalize">{user.role === 'teacher' ? 'Giáo viên' : 'Học sinh'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left rounded-2xl transition-colors font-bold text-red-500 hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="w-5 h-5" />
            Đăng xuất
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200 shadow-sm z-10">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-sm">
              <BookOpen className="w-5 h-5" />
            </div>
            <h1 className="text-lg font-extrabold text-slate-800 font-display">Lớp 5 Thông Minh</h1>
          </div>
          <button onClick={logout} className="text-slate-400 hover:text-red-600 p-2"><LogOut className="w-5 h-5" /></button>
        </header>

        <div className="flex-1 overflow-auto p-4 md:p-8 bg-slate-50 w-full relative">
          <div className="absolute top-0 left-0 w-full h-64 bg-indigo-600/5 hidden md:block"></div>
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <Outlet />
          </div>
        </div>
      </main>
    </div>
  );
}
