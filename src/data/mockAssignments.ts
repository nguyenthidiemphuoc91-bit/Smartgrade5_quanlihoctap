import { Assignment } from '../types';
import { mockQuestions } from './mockQuestions';

const statuses: ('Assigned' | 'Submitted' | 'Late' | 'Completed')[] = ['Assigned', 'Submitted', 'Late', 'Completed'];

// Helper to get random questions
const getRandomQuestions = (count: number) => {
  const shuffled = [...mockQuestions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count).map(q => q.id);
};

export const mockAssignments: Assignment[] = Array.from({ length: 20 }).map((_, i) => ({
  id: `assign_${i + 1}`,
  title: `Bài tập về nhà: Chương ${i + 1}`,
  description: 'Hãy đọc kỹ bài và trả lời các câu hỏi liên quan nhé.',
  dueDate: new Date(Date.now() + (Math.random() * 10 - 5) * 86400000).toISOString(),
  totalScore: 100,
  status: statuses[Math.floor(Math.random() * statuses.length)],
  studentId: i % 2 === 0 ? 'std_1' : undefined,
  questions: getRandomQuestions(3), // assign 3 questions to each mock
  questionCount: 3,
}));
