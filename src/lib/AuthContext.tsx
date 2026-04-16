import React, { createContext, useContext, useEffect, useState } from 'react';

interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: 'student' | 'admin' | 'super-admin';
  department?: string;
  rollNo?: string;
  totalScore?: number;
  skills?: string[];
  github?: string;
  linkedin?: string;
}

interface AuthContextType {
  user: any | null;
  profile: UserProfile | null;
  loading: boolean;
  login: (role?: 'student' | 'admin' | 'super-admin') => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: Partial<UserProfile>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('mock_user');
    if (savedUser) {
      const parsed = JSON.parse(savedUser);
      setUser(parsed);
      setProfile(parsed);
    }
    setLoading(false);
  }, []);

  const login = async (role: 'student' | 'admin' | 'super-admin' = 'student') => {
    const mockUser: UserProfile = {
      uid: 'mock-123',
      email: 'student@example.com',
      displayName: 'Demo User',
      role: role,
      totalScore: 120,
      department: 'CS',
      rollNo: '2021CS001',
      skills: ['React', 'TypeScript', 'Node.js']
    };
    setUser(mockUser);
    setProfile(mockUser);
    localStorage.setItem('mock_user', JSON.stringify(mockUser));
  };

  const logout = async () => {
    setUser(null);
    setProfile(null);
    localStorage.removeItem('mock_user');
  };

  const updateProfile = async (data: Partial<UserProfile>) => {
    if (profile) {
      const updated = { ...profile, ...data };
      setProfile(updated);
      setUser(updated);
      localStorage.setItem('mock_user', JSON.stringify(updated));
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout, updateProfile }}>
      {children}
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
