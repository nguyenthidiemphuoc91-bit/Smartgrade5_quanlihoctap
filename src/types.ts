export type Role = 'teacher' | 'student';

export interface User {
  id: string;
  name: string;
  email?: string;
  role: Role;
  avatar?: string;
  class?: string;
  xp?: number;
  coins?: number;
  level?: number;
}

export interface Student extends User {
  role: 'student';
  badges: string[];
  averageScore: number;
  assignmentsCompleted: number;
  learningTimeHours: number;
}

export type QuestionType =
  | 'mcq'
  | 'fill_blank'
  | 'drag_drop'
  | 'matching'
  | 'rearrange'
  | 'true_false'
  | 'short_answer';

export type Difficulty = 'Easy' | 'Medium' | 'Hard';

export interface BaseQuestion {
  id: string;
  type: QuestionType;
  content: string;
  difficulty: Difficulty;
  image?: string;
  audio?: string;
  pdfUrl?: string;
  docUrl?: string;
  excelUrl?: string;
  youtubeUrl?: string;
  driveUrl?: string;
  points: number;
}

export interface MCQQuestion extends BaseQuestion {
  type: 'mcq';
  options: string[];
  correctAnswer: string;
}

export interface FillBlankQuestion extends BaseQuestion {
  type: 'fill_blank';
  correctAnswer: string;
}

export interface TrueFalseQuestion extends BaseQuestion {
  type: 'true_false';
  correctAnswer: boolean;
}

export interface ShortAnswerQuestion extends BaseQuestion {
  type: 'short_answer';
  rubric: string;
}

export type Question =
  | MCQQuestion
  | FillBlankQuestion
  | TrueFalseQuestion
  | ShortAnswerQuestion
  | BaseQuestion; // simplified for other types for now

export interface Assignment {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  totalScore: number;
  status: 'Assigned' | 'Submitted' | 'Late' | 'Completed';
  studentId?: string; // If assigned to specific student, otherwise broadcast
  pdfUrl?: string;
  youtubeUrl?: string;
  driveUrl?: string;
  questionCount?: number;
  questions?: string[]; // Array of question IDs
  image?: string;
  audio?: string;
  completedBy?: string[]; // Array of student IDs who completed
  submissions?: Record<string, {
    uploadedFiles: {name: string, url: string}[];
    submittedUrl?: string;
    submittedAt: string;
    feedback?: string;
    score?: number;
  }>;
}

export interface Test {
  id: string;
  title: string;
  instructions: string;
  timeLimitMinutes: number;
  questions: string[]; // Question IDs
  fileUrl?: string;
  youtubeUrl?: string;
  driveUrl?: string;
  fileName?: string;
  image?: string;
  audio?: string;
  completedBy?: string[]; // Array of student IDs who completed
  submissions?: Record<string, {
    uploadedFiles?: {name: string, url: string}[];
    submittedUrl?: string;
    answers?: Record<string, any>;
    submittedAt: string;
    feedback?: string;
    score?: number;
  }>;
}

export interface Reward {
  id: string;
  title: string;
  type: 'Gold' | 'Silver' | 'Bronze' | 'Special';
  description: string;
  imageUrl: string;
}

export interface GameConfig {
  id: string;
  name: string;
  description: string;
  iconType: 'memory' | 'math' | 'space' | 'ocean';
  isActive: boolean;
  playCount: number;
  maxQuestions?: number;
  questionIds?: string[];
}

export interface LearningMaterial {
  id: string;
  title: string;
  description: string;
  type: 'video' | 'pdf' | 'lesson';
  url: string;
  thumbnail: string;
  youtubeUrl?: string;
  driveUrl?: string;
}

export interface AppState {
  user: User | null;
  students: Student[];
  questions: Question[];
  assignments: Assignment[];
  tests: Test[];
  rewards: Reward[];
  games: GameConfig[];
  materials: LearningMaterial[];
}
