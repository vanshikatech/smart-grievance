import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  signInWithPassword,
  signUpCitizen,
  signOutUser,
  requestPasswordReset,
  resetPasswordWithToken,
  getStoredSession,
  DEMO_ACCOUNTS
} from '../services/auth.js';
import { useToast } from '../components/common/Toast.jsx';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  // Load session from localStorage on initial render
  useEffect(() => {
    try {
      const stored = getStoredSession();
      if (stored.user && stored.token) {
        setUser(stored.user);
        setToken(stored.token);
      }
    } catch (err) {
      console.error('Error recovering session:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    setIsLoading(true);
    try {
      const result = await signInWithPassword(email, password);
      setUser(result.user);
      setToken(result.token);
      addToast(`Welcome back, ${result.user.name}! Authenticated as ${result.user.role.toUpperCase()}.`, 'success');
      return result;
    } catch (err) {
      addToast(err.message || 'Login failed. Please check your credentials.', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (citizenData) => {
    setIsLoading(true);
    try {
      const result = await signUpCitizen(citizenData);
      if (result.token) {
        setUser(result.user);
        setToken(result.token);
        addToast(`Citizen account registered! Welcome to Smart Grievance, ${result.user.name}.`, 'success');
      } else if (result.requiresEmailConfirm) {
        addToast('Registration submitted! Please verify your email to complete activation.', 'info');
      }
      return result;
    } catch (err) {
      addToast(err.message || 'Registration failed.', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    setIsLoading(true);
    try {
      await signOutUser();
      setUser(null);
      setToken(null);
      addToast('You have been successfully signed out.', 'info');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const forgotPassword = async (email) => {
    setIsLoading(true);
    try {
      const res = await requestPasswordReset(email);
      addToast(res.message, 'success');
      return res;
    } catch (err) {
      addToast(err.message || 'Failed to send recovery request.', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const resetPassword = async (newPassword, resetToken) => {
    setIsLoading(true);
    try {
      const res = await resetPasswordWithToken(newPassword, resetToken);
      addToast('Password has been updated! Please sign in with your new password.', 'success');
      return res;
    } catch (err) {
      addToast(err.message || 'Failed to reset password.', 'error');
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  // Helper to switch to any demo account immediately (for testing & evaluation)
  const quickDemoLogin = (roleKey) => {
    const demo = DEMO_ACCOUNTS[roleKey];
    if (demo) {
      return login(demo.email, demo.password);
    }
  };

  const value = {
    user,
    token,
    role: user?.role || 'guest',
    isAuthenticated: Boolean(user),
    isLoading,
    login,
    register,
    logout,
    forgotPassword,
    resetPassword,
    quickDemoLogin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
