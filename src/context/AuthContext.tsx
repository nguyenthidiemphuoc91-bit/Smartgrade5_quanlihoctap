import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Role } from '../types';
import { auth, db } from '../lib/firebase';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  logout: () => void;
  isTeacher: boolean;
  isStudent: boolean;
  loginAsUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Fetch user from firestore
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        
        const isSpecialAdmin = firebaseUser.email === 'tamruochat35@gmail.com';
        
        if (userDoc.exists()) {
          let userDocData = userDoc.data() as User;
          
          // Force tamruochat35@gmail.com to be teacher if not already
          if (isSpecialAdmin && userDocData.role !== 'teacher') {
            userDocData.role = 'teacher';
            userDocData.avatar = firebaseUser.photoURL || `https://api.dicebear.com/7.x/micah/svg?seed=${firebaseUser.uid}&backgroundColor=f9c9b6,f8b195,f67280`;
            await setDoc(userDocRef, { role: 'teacher', avatar: userDocData.avatar }, { merge: true });
          }
          
          setUser(userDocData);
        } else {
          // Fallback if not found in db yet, create the document
          const derivedRole = isSpecialAdmin ? 'teacher' : 'student';
          const newUserDocData = {
            id: firebaseUser.uid,
            name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Tài khoản mới',
            email: firebaseUser.email?.endsWith('@smartgrade5.local') ? firebaseUser.email.replace('@smartgrade5.local', '') : (firebaseUser.email || ''),
            role: derivedRole,
            avatar: firebaseUser.photoURL || `https://api.dicebear.com/7.x/${derivedRole === 'teacher' ? 'micah' : 'adventurer'}/svg?seed=${firebaseUser.uid}&backgroundColor=${derivedRole === 'teacher' ? 'f9c9b6,f8b195,f67280' : 'b6e3f4,c0aede,d1d4f9,ffdfbf,ffd5dc'}`,
            class: '5A1',
            xp: 0,
            coins: 0,
            level: 1,
            badges: [],
            averageScore: 0,
            assignmentsCompleted: 0,
            learningTimeHours: 0
          };
          
          await setDoc(userDocRef, newUserDocData);
          setUser(newUserDocData as User);
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const loginAsUser = (newUser: User) => {
    setUser(newUser);
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setUser(null);
    } catch (error) {
      console.error("Logout error", error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        logout,
        loginAsUser,
        isTeacher: user?.role === 'teacher',
        isStudent: user?.role === 'student',
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
