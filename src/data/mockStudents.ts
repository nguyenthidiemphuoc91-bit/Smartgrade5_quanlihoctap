import { Student } from '../types';

export const mockStudents: Student[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `std_${i + 1}`,
  name: `Học sinh ${i + 1}`,
  role: 'student',
  class: 'Lớp 5A',
  avatar: `https://api.dicebear.com/7.x/adventurer/svg?seed=Hs${i}&backgroundColor=b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc`,
  xp: Math.floor(Math.random() * 5000) + 500,
  coins: Math.floor(Math.random() * 1000) + 100,
  level: Math.floor(Math.random() * 10) + 1,
  badges: ['Huy hiệu Vàng', 'Ngôi sao Tiếng Anh'].slice(0, Math.floor(Math.random() * 3)),
  averageScore: Math.floor(Math.random() * 30) + 70, // 70 to 100
  assignmentsCompleted: Math.floor(Math.random() * 20),
  learningTimeHours: Math.floor(Math.random() * 50) + 10,
}));

// Add a specific one for testing login
mockStudents[0].name = "Lê Minh Phát";
mockStudents[0].id = "std_1";
