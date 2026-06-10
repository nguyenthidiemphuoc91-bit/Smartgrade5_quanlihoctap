import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AppState, Student, Assignment, Test, Question, Reward, GameConfig, LearningMaterial } from '../types';
import { db } from '../lib/firebase';
import { collection, doc, onSnapshot, setDoc, deleteDoc, updateDoc } from 'firebase/firestore';

const defaultGames: GameConfig[] = [
  { id: 'memory', iconType: 'memory', name: 'Ghép hình Trí nhớ', description: 'Học sinh tìm các cặp thẻ giống nhau để luyện trí nhớ.', playCount: 124, isActive: true },
  { id: 'math', iconType: 'math', name: 'Toán học Vui nhộn', description: 'Luyện tập phép cộng trừ nhân chia tốc độ nhanh.', playCount: 89, isActive: true },
  { id: 'space', iconType: 'space', name: 'Hành trình Không gian', description: 'Trả lời câu hỏi trắc nghiệm để khám phá vũ trụ.', playCount: 56, isActive: true, maxQuestions: 5 },
  { id: 'ocean', iconType: 'ocean', name: 'Thám hiểm Đại dương', description: 'Trả lời câu hỏi Đúng/Sai để tìm kho báu đánh rơi.', playCount: 42, isActive: true, maxQuestions: 5 }
];

export const defaultMaterials: LearningMaterial[] = [
  { id: '1', title: 'Khám phá Hệ Mặt Trời', description: 'Tìm hiểu về các hành tinh và ngôi sao.', type: 'video', url: 'https://www.w3schools.com/html/mov_bbb.mp4', thumbnail: 'https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?auto=format&fit=crop&w=400&q=80' },
  { id: '2', title: 'Phân Số Cơ Bản', description: 'Hướng dẫn học phân số cho bé.', type: 'pdf', url: '#', thumbnail: 'https://images.unsplash.com/photo-1596495578065-6e0763fa1178?auto=format&fit=crop&w=400&q=80' },
  { id: '3', title: 'Quá trình Quang Hợp', description: 'Cây cối tự làm thức ăn như thế nào.', type: 'video', url: 'https://www.w3schools.com/html/mov_bbb.mp4', thumbnail: 'https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=400&q=80' },
];

interface AppDataContextType extends AppState {
  updateStudent: (student: Student) => Promise<void>;
  deleteStudent: (studentId: string) => Promise<void>;
  addAssignment: (assignment: Assignment) => Promise<void>;
  updateAssignment: (assignment: Assignment) => Promise<void>;
  deleteAssignment: (assignmentId: string) => Promise<void>;
  addQuestion: (question: Question) => Promise<void>;
  updateQuestion: (question: Question) => Promise<void>;
  deleteQuestion: (questionId: string) => Promise<void>;
  addGame: (game: GameConfig) => Promise<void>;
  updateGame: (game: GameConfig) => Promise<void>;
  deleteGame: (gameId: string) => Promise<void>;
  addMaterial: (material: LearningMaterial) => Promise<void>;
  deleteMaterial: (materialId: string) => Promise<void>;
  addStudent: (student: Student) => Promise<void>;
  addTest: (test: Test) => Promise<void>;
  updateTest: (test: Test) => Promise<void>;
  deleteTest: (testId: string) => Promise<void>;
}

const AppDataContext = createContext<AppDataContextType | undefined>(undefined);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tests, setTests] = useState<Test[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [games, setGames] = useState<GameConfig[]>(defaultGames);
  const [materials, setMaterials] = useState<LearningMaterial[]>(defaultMaterials);

  useEffect(() => {
    const unsubStudents = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => doc.data() as Student);
      setStudents(usersData.filter(u => u.role === 'student'));
    });
    
    const unsubAssignments = onSnapshot(collection(db, 'assignments'), (snapshot) => {
      setAssignments(snapshot.docs.map(doc => doc.data() as Assignment));
    });

    const unsubTests = onSnapshot(collection(db, 'tests'), (snapshot) => {
      setTests(snapshot.docs.map(doc => doc.data() as Test));
    });

    const unsubQuestions = onSnapshot(collection(db, 'questions'), (snapshot) => {
      setQuestions(snapshot.docs.map(doc => doc.data() as Question));
    });

    const unsubRewards = onSnapshot(collection(db, 'rewards'), (snapshot) => {
      setRewards(snapshot.docs.map(doc => doc.data() as Reward));
    });

    const unsubMaterials = onSnapshot(collection(db, 'materials'), (snapshot) => {
      const dbMaterials = snapshot.docs.map(doc => doc.data() as LearningMaterial);
      setMaterials(dbMaterials);
    });

    const unsubGames = onSnapshot(collection(db, 'games'), (snapshot) => {
      const dbGames = snapshot.docs.map(doc => doc.data() as GameConfig);
      setGames(dbGames.length > 0 ? dbGames : defaultGames);
    });

    return () => {
      unsubStudents();
      unsubAssignments();
      unsubTests();
      unsubQuestions();
      unsubRewards();
      unsubMaterials();
      unsubGames();
    };
  }, []);

  const updateStudent = async (updatedStudent: Student) => {
    await setDoc(doc(db, 'users', updatedStudent.id), updatedStudent, { merge: true });
  };

  const addStudent = async (student: Student) => {
    await setDoc(doc(db, 'users', student.id), student);
  };

  const deleteStudent = async (studentId: string) => {
    await deleteDoc(doc(db, 'users', studentId));
  };

  const sanitizeUndefined = (obj: any) => {
    const newObj = { ...obj };
    Object.keys(newObj).forEach(key => {
      if (newObj[key] === undefined) {
        delete newObj[key];
      }
    });
    return newObj;
  };

  const addAssignment = async (assignment: Assignment) => {
    await setDoc(doc(db, 'assignments', assignment.id), sanitizeUndefined(assignment));
  };

  const updateAssignment = async (updatedResult: Assignment) => {
    await setDoc(doc(db, 'assignments', updatedResult.id), sanitizeUndefined(updatedResult), { merge: true });
  };

  const deleteAssignment = async (assignmentId: string) => {
    await deleteDoc(doc(db, 'assignments', assignmentId));
  };

  const addQuestion = async (question: Question) => {
    await setDoc(doc(db, 'questions', question.id), sanitizeUndefined(question));
  };

  const updateQuestion = async (updatedQuestion: Question) => {
    await setDoc(doc(db, 'questions', updatedQuestion.id), sanitizeUndefined(updatedQuestion), { merge: true });
  };

  const deleteQuestion = async (questionId: string) => {
    await deleteDoc(doc(db, 'questions', questionId));
  };
  
  const addGame = async (game: GameConfig) => {
    await setDoc(doc(db, 'games', game.id), sanitizeUndefined(game));
  };

  const updateGame = async (updatedGame: GameConfig) => {
    await setDoc(doc(db, 'games', updatedGame.id), sanitizeUndefined(updatedGame), { merge: true });
  };

  const deleteGame = async (gameId: string) => {
    await deleteDoc(doc(db, 'games', gameId));
  };

  const addMaterial = async (material: LearningMaterial) => {
    await setDoc(doc(db, 'materials', material.id), sanitizeUndefined(material));
  };

  const deleteMaterial = async (materialId: string) => {
    await deleteDoc(doc(db, 'materials', materialId));
  };

  const addTest = async (test: Test) => {
    await setDoc(doc(db, 'tests', test.id), sanitizeUndefined(test));
  };

  const updateTest = async (updatedTest: Test) => {
    await setDoc(doc(db, 'tests', updatedTest.id), sanitizeUndefined(updatedTest), { merge: true });
  };

  const deleteTest = async (testId: string) => {
    await deleteDoc(doc(db, 'tests', testId));
  };

  return (
    <AppDataContext.Provider
      value={{
        user: null, 
        students,
        assignments,
        tests,
        questions,
        rewards,
        games,
        materials,
        updateStudent,
        deleteStudent,
        addAssignment,
        updateAssignment,
        deleteAssignment,
        addQuestion,
        updateQuestion,
        deleteQuestion,
        addGame,
        updateGame,
        deleteGame,
        addMaterial,
        deleteMaterial,
        addStudent,
        addTest,
        updateTest,
        deleteTest,
      }}
    >
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (context === undefined) {
    throw new Error('useAppData must be used within an AppDataProvider');
  }
  return context;
}
