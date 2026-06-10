import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../context/AuthContext';
import { useAppData, defaultMaterials } from '../context/AppDataContext';
import { Trophy, Star, BookOpen, Clock, AlertCircle, Users, Database } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';
import { Student } from '../types';
import { mockAssignments } from '../data/mockAssignments';
import { mockTests } from '../data/mockTests';
import { mockQuestions } from '../data/mockQuestions';

export default function Dashboard() {
  const { isTeacher } = useAuth();

  return isTeacher ? <TeacherDashboard /> : <StudentDashboard />;
}

function StudentDashboard() {
  const { user } = useAuth();
  const { assignments, tests, questions, rewards } = useAppData();
  const student = user as Student;

  const getStudentAverageScore = (studentId: string) => {
    let totalAchieved = 0;
    let totalMax = 0;

    assignments.forEach(a => {
      const sub = a.submissions?.[studentId];
      if (sub?.score !== undefined) {
        totalAchieved += Number(sub.score);
        totalMax += Number(a.totalScore || 10);
      }
    });

    tests.forEach(t => {
      const sub = t.submissions?.[studentId];
      if (sub?.score !== undefined) {
        totalAchieved += Number(sub.score);
        let testMax = 0;
        t.questions?.forEach(qId => {
           const q = questions.find(qu => qu.id === qId);
           if (q) testMax += q.points || 10;
        });
        if (testMax === 0) testMax = 100;
        totalMax += testMax;
      }
    });

    if (totalMax === 0) return 0;
    return Math.round((totalAchieved / totalMax) * 100);
  };

  const avgScore = getStudentAverageScore(student.id);

  const pendingAssignments = assignments.filter(a => 
    (!a.studentId || a.studentId === 'all' || a.studentId === user?.id) && 
    (a.status === 'Assigned' || a.status === 'Late')
  ).slice(0, 3);
  
  const chartData = [
    { name: 'T2', score: 80 }, { name: 'T3', score: 90 }, { name: 'T4', score: 85 },
    { name: 'T5', score: 95 }, { name: 'T6', score: 100 },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-indigo-600 rounded-[2rem] p-8 md:p-10 text-white shadow-xl shadow-indigo-200 overflow-hidden relative"
      >
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3 font-display">Chào mừng trở lại, {student?.name}! 🌟</h1>
          <p className="text-indigo-100 text-lg font-medium">Bạn đang làm rất tốt! Tiếp tục phát huy nhé.</p>
        </div>
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
          <Star className="w-64 h-64" />
        </div>
        <div className="absolute left-[20%] bottom-0 opacity-10 transform translate-y-1/2">
          <BookOpen className="w-32 h-32" />
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {[
          { icon: Trophy, label: 'Cấp độ', value: student?.level || 1, color: 'text-amber-500', bg: 'bg-amber-100' },
          { icon: Star, label: 'Điểm XP', value: student?.xp || 0, color: 'text-violet-500', bg: 'bg-violet-100' },
          { icon: BookOpen, label: 'Điểm TB', value: `${avgScore}%`, color: 'text-emerald-500', bg: 'bg-emerald-100' },
          { icon: Database, label: 'Bài tập', value: student?.assignmentsCompleted || 0, color: 'text-blue-500', bg: 'bg-blue-100' },
        ].map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center group hover:shadow-md transition-all duration-300"
          >
            <div className={`p-4 rounded-2xl ${stat.bg} mb-4 group-hover:-translate-y-1 transition-transform duration-300`}>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <p className="text-slate-500 font-semibold text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-extrabold text-slate-800">{stat.value}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 md:gap-8">
        {/* Chart */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
          <h2 className="text-xl font-extrabold text-slate-800 mb-6 font-display">Tiến bộ trong tuần</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dx={-10} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Line type="monotone" dataKey="score" stroke="#4f46e5" strokeWidth={4} dot={{ r: 6, fill: '#4f46e5', strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pending Assignments */}
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold text-slate-800 font-display">Bài tập cần làm</h2>
            <Link to="/assignments" className="text-indigo-600 font-bold text-sm hover:text-indigo-800 transition">Xem tất cả</Link>
          </div>
          <div className="space-y-4 flex-1">
            {pendingAssignments.map((a) => (
              <div key={a.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 gap-4 hover:border-indigo-100 hover:bg-white transition-colors group">
                <div className="flex items-center gap-4">
                  <div className={`p-3 rounded-xl ${a.status === 'Late' ? 'bg-red-100 text-red-500' : 'bg-orange-100 text-orange-500'}`}>
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-800 group-hover:text-indigo-600 transition-colors">{a.title}</h3>
                    <p className="text-sm font-medium text-slate-500 mt-0.5">Hạn chót: {new Date(a.dueDate).toLocaleDateString()}</p>
                  </div>
                </div>
                <Link to={`/assignments/${a.id}`} className="px-5 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl text-sm font-bold hover:bg-indigo-600 hover:text-white transition-colors text-center">
                  Bắt đầu
                </Link>
              </div>
            ))}
            {pendingAssignments.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-slate-200 rounded-2xl">
                <div className="w-16 h-16 bg-emerald-100 text-emerald-500 rounded-full flex items-center justify-center mb-4">
                  <Star className="w-8 h-8" />
                </div>
                <p className="text-slate-600 font-bold">Hoan hô! Bạn đã hoàn tất mọi bài tập.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function TeacherDashboard() {
  const { students, assignments, tests, addAssignment, addTest, addQuestion, addMaterial } = useAppData();
  const [seeding, setSeeding] = useState(false);

  const handleSeedData = async () => {
    setSeeding(true);
    try {
      // Seed Assignments
      for (const a of mockAssignments) {
        await addAssignment(a);
      }
      // Seed Tests
      for (const t of mockTests) {
        await addTest(t);
      }
      // Seed Questions
      for (const q of mockQuestions) {
        await addQuestion(q);
      }
      // Seed Materials
      for (const m of defaultMaterials) {
        await addMaterial(m);
      }
      alert('Đã khôi phục dữ liệu mẫu thành công!');
    } catch (e: any) {
      alert(`Lỗi khi khôi phục dữ liệu: ${e.message}`);
    } finally {
      setSeeding(false);
    }
  };

  const totalStudents = students.length;
  const avgScore = Math.round(students.reduce((acc, s) => acc + s.averageScore, 0) / totalStudents) || 0;
  
  const chartData = [
    { name: 'T2', completion: 60 }, { name: 'T3', completion: 70 }, { name: 'T4', completion: 65 },
    { name: 'T5', completion: 85 }, { name: 'T6', completion: 90 },
  ];

  return (
    <div className="space-y-8">
      <div className="bg-indigo-600 rounded-[2rem] p-8 md:p-10 text-white shadow-xl shadow-indigo-200 relative overflow-hidden flex justify-between items-center flex-wrap gap-4">
        <div className="relative z-10">
          <h1 className="text-3xl md:text-4xl font-extrabold mb-3 font-display">Bảng Điều Khiển Giáo Viên 👩‍🏫</h1>
          <p className="text-indigo-100 text-lg font-medium">Tổng quan về lớp học của bạn hôm nay.</p>
        </div>
        <div className="relative z-10">
           <button 
             onClick={handleSeedData} 
             disabled={seeding}
             className="bg-indigo-700 hover:bg-indigo-800 text-white px-6 py-3 rounded-2xl font-bold flex items-center gap-2 transition-colors border border-indigo-400 disabled:opacity-50"
           >
             <Database className="w-5 h-5" /> {seeding ? 'Đang khôi phục...' : 'Khôi phục Dữ liệu Mẫu'}
           </button>
        </div>
        <div className="absolute right-0 top-0 opacity-10 transform translate-x-12 -translate-y-12">
          <Users className="w-64 h-64" />
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
        {[
          { icon: Users, label: 'Tổng số học sinh', value: totalStudents, color: 'text-blue-500', bg: 'bg-blue-100' },
          { icon: Trophy, label: 'Điểm trung bình', value: `${avgScore}%`, color: 'text-emerald-500', bg: 'bg-emerald-100' },
          { icon: BookOpen, label: 'Bài tập đang giao', value: assignments.filter(a => a.status === 'Assigned').length, color: 'text-orange-500', bg: 'bg-orange-100' },
          { icon: Star, label: 'Kiểm tra sắp tới', value: tests.length, color: 'text-violet-500', bg: 'bg-violet-100' },
        ].map((stat, i) => (
          <div key={stat.label} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center group hover:shadow-md transition-all duration-300">
             <div className={`p-4 rounded-2xl ${stat.bg} mb-4 group-hover:-translate-y-1 transition-transform duration-300`}>
              <stat.icon className={`w-8 h-8 ${stat.color}`} />
            </div>
            <p className="text-slate-500 font-semibold text-sm mb-1">{stat.label}</p>
            <p className="text-2xl font-extrabold text-slate-800">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6 md:gap-8">
        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100">
           <h2 className="text-xl font-extrabold text-slate-800 mb-6 font-display">Tỉ Lệ Hoàn Thành Bài Tập</h2>
           <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} dx={-10} />
                <Tooltip cursor={{ fill: '#f8fafc' }} contentStyle={{ borderRadius: '1rem', border: '1px solid #e2e8f0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="completion" fill="#4f46e5" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-slate-100 flex flex-col">
          <h2 className="text-xl font-extrabold text-slate-800 mb-6 font-display">Hoạt Động Gần Đây</h2>
          <div className="space-y-4 flex-1">
            {assignments.slice(0, 4).map((a) => (
              <div key={a.id} className="flex justify-between items-center p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:border-indigo-100 hover:bg-white transition-colors">
                <div>
                  <p className="font-bold text-slate-800">{a.title}</p>
                  <p className="text-sm font-medium text-slate-500 mt-0.5">Hạn chót: {new Date(a.dueDate).toLocaleDateString()}</p>
                </div>
                <span className={`px-4 py-1.5 rounded-xl text-sm font-bold ${a.status === 'Completed' ? 'bg-emerald-100 text-emerald-700' : a.status === 'Late' ? 'bg-red-100 text-red-700' : a.status === 'Assigned' ? 'bg-indigo-100 text-indigo-700' : 'bg-orange-100 text-orange-700'}`}>
                  {a.status === 'Completed' ? 'Đã xong' : a.status === 'Late' ? 'Trễ' : a.status === 'Assigned' ? 'Đã giao' : 'Đã nộp'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
