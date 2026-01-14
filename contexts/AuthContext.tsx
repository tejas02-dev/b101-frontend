"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef, ReactNode } from 'react';
import api from '@/lib/apis';

export type SubscriptionPlan = 'free' | 'pro';

interface SubscriptionLimits {
  maxPostsPerWeek?: number;
  maxVideoLength?: number; // in seconds
  maxVideoSize?: number; // in bytes
}

interface User {
  id: string;
  username: string;
  email: string;
  subscriptionPlan?: SubscriptionPlan;
  subscriptionLimits?: SubscriptionLimits;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, username: string, password: string) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  subscriptionPlan: SubscriptionPlan;
  isPro: boolean;
  subscriptionLimits: SubscriptionLimits;
  refreshSubscription: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const subscriptionFetchedRef = useRef<Set<string>>(new Set());

  // Fetch subscription plan from user-plan API
  const refreshSubscription = useCallback(async () => {
    try {
      const response = await api.get('/user-plan/me');
      const userPlanData = response.data.data;
      
      // Extract plan code and normalize to lowercase ('free' | 'pro')
      const planCode = userPlanData?.plan?.code?.toLowerCase();
      
      if (planCode === 'free' || planCode === 'pro') {
        const limits: SubscriptionLimits = {
          maxPostsPerWeek: userPlanData?.plan?.max_posts_per_week,
          maxVideoLength: userPlanData?.plan?.max_video_length,
          maxVideoSize: userPlanData?.plan?.max_video_size,
        };
        
        setUser(prevUser => {
          if (!prevUser) return prevUser;
          const updatedUser = {
            ...prevUser,
            subscriptionPlan: planCode as SubscriptionPlan,
            subscriptionLimits: limits,
          };
          localStorage.setItem('user', JSON.stringify(updatedUser));
          return updatedUser;
        });
      }
    } catch (error) {
      console.error('Error fetching subscription:', error);
      // Don't throw - subscription fetch failure shouldn't break the app
    }
  }, []);

  // Check for existing auth on mount
  useEffect(() => {
    const checkAuth = async () => {
      const storedUser = localStorage.getItem('user');

      if (storedUser) {
        try {
          const userData = JSON.parse(storedUser);
          setUser(userData);
          console.log('✅ Restored user from localStorage');
        } catch (error) {
          console.error('❌ Error parsing stored user data:', error);
          localStorage.removeItem('user');
        }
      }
      
      setLoading(false);
    };

    checkAuth();
  }, []);

  // Fetch subscription when user is set (only once per user ID)
  useEffect(() => {
    if (user?.id && !subscriptionFetchedRef.current.has(user.id) && !user.subscriptionPlan) {
      subscriptionFetchedRef.current.add(user.id);
      refreshSubscription();
    }
  }, [user?.id, user?.subscriptionPlan, refreshSubscription]);

  const login = async (email: string, password: string) => {
    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      });

      const { user: userData } = response.data.data;
      
      // Reset the fetched set for new user
      subscriptionFetchedRef.current.clear();
      
      // Backend sets HTTP-only cookies automatically
      // Store user data in localStorage for quick access
      localStorage.setItem('user', JSON.stringify(userData));
      
      console.log('✅ Login successful - cookies set by backend');
      
      setUser(userData);
    } catch (error: any) {
      const errorData = error.response?.data || {};
      const errorMessage = errorData.message || 'Login failed';
      const fieldErrors = errorData.errors || [];
      
      // Create an error object with message and field errors
      const customError: any = new Error(errorMessage);
      customError.fieldErrors = fieldErrors;
      throw customError;
    }
  };

  const register = async (email: string, username: string, password: string) => {
    try {
      const response = await api.post('/auth/register', {
        email,
        username,
        password,
      });

      const { user: userData } = response.data.data;
      
      // Reset the fetched set for new user
      subscriptionFetchedRef.current.clear();
      
      // Backend sets HTTP-only cookies automatically
      // Store user data in localStorage for quick access
      localStorage.setItem('user', JSON.stringify(userData));
      
      setUser(userData);
    } catch (error: any) {
      const errorData = error.response?.data || {};
      const errorMessage = errorData.message || 'Registration failed';
      const fieldErrors = errorData.errors || [];
      
      // Create an error object with message and field errors
      const customError: any = new Error(errorMessage);
      customError.fieldErrors = fieldErrors;
      throw customError;
    }
  };

  const logout = () => {
    // Clear user data from localStorage and state
    // Note: Cookies are cleared by backend when they expire or when logout API is called
    localStorage.removeItem('user');
    subscriptionFetchedRef.current.clear();
    setUser(null);
  };

  // Helper to get subscription plan, defaulting to 'free'
  const subscriptionPlan: SubscriptionPlan = user?.subscriptionPlan || 'free';
  const isPro = subscriptionPlan === 'pro';
  const subscriptionLimits: SubscriptionLimits = user?.subscriptionLimits || {};

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        register,
        logout,
        isAuthenticated: !!user,
        subscriptionPlan,
        isPro,
        subscriptionLimits,
        refreshSubscription,
      }}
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
