import { Question } from '../types';

export const mockQuestions: Question[] = [
  // 5 Multiple Choice
  {
    id: 'q1',
    type: 'mcq',
    content: '5 x 8 bằng bao nhiêu?',
    difficulty: 'Easy',
    points: 10,
    options: ['35', '40', '45', '50'],
    correctAnswer: '40',
  },
  {
    id: 'q2',
    type: 'mcq',
    content: 'Hành tinh nào được gọi là Hành tinh Đỏ?',
    difficulty: 'Easy',
    points: 10,
    options: ['Sao Kim', 'Sao Hỏa', 'Sao Mộc', 'Sao Thổ'],
    correctAnswer: 'Sao Hỏa',
  },
  {
    id: 'q3',
    type: 'mcq',
    content: 'Thủ đô của nước Pháp là gì?',
    difficulty: 'Medium',
    points: 10,
    options: ['Luân Đôn', 'Berlin', 'Paris', 'Madrid'],
    correctAnswer: 'Paris',
  },
  {
    id: 'q4',
    type: 'mcq',
    content: 'Có bao nhiêu châu lục trên thế giới?',
    difficulty: 'Easy',
    points: 10,
    options: ['5', '6', '7', '8'],
    correctAnswer: '7',
  },
  {
    id: 'q5',
    type: 'mcq',
    content: 'Đại dương lớn nhất trên Trái Đất là gì?',
    difficulty: 'Medium',
    points: 10,
    options: ['Đại Tây Dương', 'Ấn Độ Dương', 'Bắc Băng Dương', 'Thái Bình Dương'],
    correctAnswer: 'Thái Bình Dương',
  },

  // 3 Fill in the blanks
  {
    id: 'q6',
    type: 'fill_blank',
    content: 'Mặt trời mọc ở hướng ____.',
    difficulty: 'Easy',
    points: 10,
    correctAnswer: 'đông',
  },
  {
    id: 'q7',
    type: 'fill_blank',
    content: 'Nước sôi ở ____ độ C.',
    difficulty: 'Medium',
    points: 10,
    correctAnswer: '100',
  },
  {
    id: 'q8',
    type: 'fill_blank',
    content: 'Một hình tam giác có ____ cạnh.',
    difficulty: 'Easy',
    points: 10,
    correctAnswer: '3',
  },

  // 3 True False
  {
    id: 'q9',
    type: 'true_false',
    content: 'Có thể nhìn thấy Vạn Lý Trường Thành từ mặt trăng.',
    difficulty: 'Hard',
    points: 10,
    correctAnswer: false,
  },
  {
    id: 'q10',
    type: 'true_false',
    content: 'Nhện là một loại côn trùng.',
    difficulty: 'Medium',
    points: 10,
    correctAnswer: false,
  },
  {
    id: 'q11',
    type: 'true_false',
    content: 'Trái đất chỉ có một mặt trăng.',
    difficulty: 'Easy',
    points: 10,
    correctAnswer: true,
  },

  // 3 Short Answer
  {
    id: 'q12',
    type: 'short_answer',
    content: 'Giải thích tại sao thực vật cần ánh sáng mặt trời.',
    difficulty: 'Medium',
    points: 20,
    rubric: 'Độ chính xác (10), Đầy đủ (5), Cấu trúc (5)',
  },
  {
    id: 'q13',
    type: 'short_answer',
    content: 'Mô tả vòng tuần hoàn của nước một cách đơn giản.',
    difficulty: 'Hard',
    points: 20,
    rubric: 'Độ chính xác (10), Sử dụng từ khóa đúng (5), Sự rõ ràng (5)',
  },
  {
    id: 'q14',
    type: 'short_answer',
    content: 'Viết một đoạn văn ngắn về con vật em yêu thích nhất.',
    difficulty: 'Easy',
    points: 15,
    rubric: 'Ngữ pháp (5), Sáng tạo (5), Độ dài (5)',
  },

  // 6 Other simulated types for now fallback to base question rendering
  {
    id: 'q15', type: 'drag_drop', content: 'Ghép các con vật với môi trường sống của chúng', difficulty: 'Medium', points: 15
  },
  {
    id: 'q16', type: 'matching', content: 'Ghép thủ đô với quốc gia tương ứng', difficulty: 'Easy', points: 10
  },
  {
    id: 'q17', type: 'rearrange', content: 'Sắp xếp lại các từ để tạo thành một câu hoàn chỉnh', difficulty: 'Medium', points: 15
  },
  {
    id: 'q18', type: 'drag_drop', content: 'Sắp xếp các hành tinh theo thứ tự từ mặt trời', difficulty: 'Hard', points: 20
  },
  {
    id: 'q19', type: 'matching', content: 'Ghép hình khối với tên gọi của chúng', difficulty: 'Easy', points: 10
  },
  {
    id: 'q20', type: 'rearrange', content: 'Sắp xếp các sự kiện lịch sử theo trình tự thời gian', difficulty: 'Hard', points: 20
  }
];
