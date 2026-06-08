import { Test } from '../types';

export const mockTests: Test[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `test_${i + 1}`,
  title: `Kiểm tra Lớp 5 bài ${i + 1}`,
  instructions: 'Hãy hoàn thành tất cả các câu hỏi trong thời gian quy định. Chúc bạn thi tốt!',
  timeLimitMinutes: Math.floor(Math.random() * 30) + 15,
  questions: ['q1', 'q2', 'q6', 'q11', 'q12'].slice(0, Math.floor(Math.random() * 4) + 1),
}));
