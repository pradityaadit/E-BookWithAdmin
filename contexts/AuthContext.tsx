'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, storage } from '@/lib/storage';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => boolean;
  register: (name: string, email: string, password: string, profilePhoto?: string) => boolean;
  logout: () => void;
  updateProfile: (updates: Partial<User>) => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    storage.initializeData();
    const currentUser = storage.getCurrentUser();
    setUser(currentUser);
    setIsLoading(false);
  }, []);

  const login = (email: string, password: string): boolean => {
    const users = storage.getUsers();
    const foundUser = users.find(
      (u) => u.email === email && u.password === password
    );

    if (foundUser) {
      storage.setCurrentUser(foundUser);
      setUser(foundUser);
      return true;
    }

    return false;
  };

  const register = (
    name: string,
    email: string,
    password: string,
    profilePhoto?: string
  ): boolean => {
    const users = storage.getUsers();
    const existingUser = users.find((u) => u.email === email);

    if (existingUser) {
      return false;
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email,
      password,
      profilePhoto,
      role: 'user',
      createdAt: new Date().toISOString(),
    };

    storage.addUser(newUser);
    storage.setCurrentUser(newUser);
    setUser(newUser);
    return true;
  };

  const logout = () => {
    storage.setCurrentUser(null);
    setUser(null);
  };

  const updateProfile = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      storage.updateUser(user.id, updates);
      storage.setCurrentUser(updatedUser);
      setUser(updatedUser);
    }
  };

  return (
    <AuthContext.Provider
      value={{ user, login, register, logout, updateProfile, isLoading }}
    >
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
