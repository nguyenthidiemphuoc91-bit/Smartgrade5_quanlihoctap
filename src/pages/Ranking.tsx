import React from 'react';
import { useAppData } from '../context/AppDataContext';
import { Trophy, Medal, Star } from 'lucide-react';
import { motion } from 'motion/react';

export default function Ranking() {
  const { students, rewards } = useAppData();

  const sortedStudents = [...students].sort((a, b) => b.xp! - a.xp!);
  const top3 = sortedStudents.slice(0, 3);
  const rest = sortedStudents.slice(3, 10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold text-sky-900 font-sans">Bảng Xếp Hạng & Phần Thưởng 🏆</h1>
        <p className="text-sky-600 font-medium">Xem bạn đang xếp thứ mấy trong lớp nhé!</p>
      </div>

      <div className="bg-gradient-to-b from-sky-400 to-blue-600 rounded-3xl p-8 shadow-lg text-white">
        <h2 className="text-2xl font-bold mb-8 text-center">Top 3 Ngôi Sao Trong Tuần ✨</h2>
        <div className="flex flex-col md:flex-row items-end justify-center gap-4 md:gap-8 min-h-[250px]">
          {/* 2nd Place */}
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="flex flex-col items-center order-2 md:order-1">
            <div className="relative">
              <img src={top3[1]?.avatar} className="w-20 h-20 rounded-full border-4 border-slate-300" alt={top3[1]?.name} />
              <div className="absolute -bottom-3 -right-3 bg-slate-300 text-slate-800 w-8 h-8 rounded-full flex items-center justify-center font-bold">2</div>
            </div>
            <p className="mt-4 font-bold">{top3[1]?.name}</p>
            <p className="text-blue-200 text-sm">{top3[1]?.xp} XP</p>
            <div className="w-24 h-32 bg-slate-400/30 rounded-t-lg mt-4 backdrop-blur-sm" />
          </motion.div>

          {/* 1st Place */}
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="flex flex-col items-center order-1 md:order-2 z-10">
            <div className="relative">
              <Trophy className="w-10 h-10 text-yellow-300 absolute -top-12 left-1/2 -translate-x-1/2" />
              <img src={top3[0]?.avatar} className="w-28 h-28 rounded-full border-4 border-yellow-400 shadow-[0_0_30px_rgba(250,204,21,0.5)]" alt={top3[0]?.name} />
              <div className="absolute -bottom-3 -right-3 bg-yellow-400 text-yellow-900 w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg">1</div>
            </div>
            <p className="mt-4 font-bold text-xl">{top3[0]?.name}</p>
            <p className="text-yellow-200 font-bold">{top3[0]?.xp} XP</p>
            <div className="w-32 h-40 bg-yellow-400/30 rounded-t-lg mt-4 backdrop-blur-sm" />
          </motion.div>

          {/* 3rd Place */}
          <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} className="flex flex-col items-center order-3 md:order-3">
            <div className="relative">
              <img src={top3[2]?.avatar} className="w-20 h-20 rounded-full border-4 border-orange-300" alt={top3[2]?.name} />
              <div className="absolute -bottom-3 -right-3 bg-orange-300 text-orange-900 w-8 h-8 rounded-full flex items-center justify-center font-bold">3</div>
            </div>
            <p className="mt-4 font-bold">{top3[2]?.name}</p>
            <p className="text-blue-200 text-sm">{top3[2]?.xp} XP</p>
            <div className="w-24 h-24 bg-orange-400/30 rounded-t-lg mt-4 backdrop-blur-sm" />
          </motion.div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-sky-100">
        <h3 className="font-bold text-lg text-sky-900 mb-4">Bảng xếp hạng (Hạng 4 - 10)</h3>
        <div className="space-y-2">
          {rest.map((student, i) => (
            <div key={student.id} className="flex items-center justify-between p-4 hover:bg-sky-50 rounded-xl transition-colors border border-transparent hover:border-sky-100">
              <div className="flex items-center gap-4">
                <span className="font-bold text-sky-400 w-6 text-center">{i + 4}</span>
                <img src={student.avatar} alt={student.name} className="w-10 h-10 rounded-full" />
                <span className="font-bold text-sky-900">{student.name}</span>
              </div>
              <span className="bg-sky-100 text-sky-700 px-3 py-1 rounded-full font-bold text-sm">{student.xp} XP</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h2 className="text-2xl font-bold text-sky-900 mb-4">Bộ Sưu Tập Huy Hiệu 🏅</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {rewards.map(reward => (
            <motion.div whileHover={{ scale: 1.05 }} key={reward.id} className="bg-white p-4 rounded-2xl shadow-sm border border-sky-100 flex flex-col items-center text-center cursor-pointer">
              <img src={reward.imageUrl} alt={reward.title} className="w-16 h-16 mb-3" />
              <h4 className="font-bold text-sky-900 text-sm mb-1">{reward.title}</h4>
              <p className="text-xs text-sky-500 line-clamp-2">{reward.description}</p>
              <span className={`mt-2 text-xs font-bold px-2 py-1 rounded uppercase tracking-wider ${
                reward.type === 'Gold' ? 'text-yellow-700 bg-yellow-100' : 
                reward.type === 'Silver' ? 'text-slate-700 bg-slate-100' :
                reward.type === 'Bronze' ? 'text-orange-800 bg-orange-100' : 'text-purple-700 bg-purple-100'
              }`}>{reward.type === 'Gold' ? 'Vàng' : reward.type === 'Silver' ? 'Bạc' : reward.type === 'Bronze' ? 'Đồng' : 'Đặc Biệt'}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
