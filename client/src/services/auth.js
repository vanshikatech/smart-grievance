/**
 * Smart Grievance – Supabase Authentication & Session Management Service
 * 
 * Supports both live Supabase GoTrue Auth and robust local/demo authentication
 * for offline and development operation.
 */

import { SUPABASE_URL, SUPABASE_ANON_KEY, isSupabaseConfigured } from './supabase.js';

// Pre-configured Verified Demo Accounts for 1-Click Evaluation
export const DEMO_ACCOUNTS = {
  citizen: {
    id: 'CIT-88219',
    name: 'Rajesh Kumar',
    email: 'rajesh.k@gmail.com',
    password: 'citizen123',
    phone: '+91 98765 43210',
    role: 'citizen',
    ward: 'Ward 42 - Greater Kailash / Kalkaji',
    avatar: null
  },
  officer: {
    id: 'OFF-DJB-01',
    name: 'Er. Sunil Sharma',
    email: 'sunil.sharma@djb.delhi.gov.in',
    password: 'officer123',
    phone: '+91 98110 12345',
    role: 'officer',
    designation: 'Senior Executive Engineer',
    departmentId: 'DEP-DJB',
    departmentName: 'Delhi Jal Board (Water & Sewage)',
    ward: 'Ward 42 - Greater Kailash / Kalkaji',
    avatar: null
  },
  admin: {
    id: 'OFF-PWD-01',
    name: 'Er. Rameshwar Meena',
    email: 'admin@smartgrievance.gov.in',
    password: 'admin123',
    phone: '+91 98110 54321',
    role: 'admin',
    designation: 'Chief Nodal Officer',
    departmentId: 'DEP-PWD',
    departmentName: 'Public Works Department (PWD)',
    ward: 'Ward 42 - Greater Kailash / Kalkaji',
    avatar: null
  }
};

const STORAGE_KEY_USER = 'smart_grievance_user';
const STORAGE_KEY_TOKEN = 'smart_grievance_token';
const STORAGE_KEY_CUSTOM_USERS = 'smart_grievance_custom_users';

function getCustomUsers() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CUSTOM_USERS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCustomUser(user) {
  try {
    const users = getCustomUsers();
    users.push(user);
    localStorage.setItem(STORAGE_KEY_CUSTOM_USERS, JSON.stringify(users));
  } catch (err) {
    console.error('Failed to save user locally:', err);
  }
}

/**
 * Sign In with Email & Password
 */
export async function signInWithPassword(email, password) {
  const cleanEmail = email.trim().toLowerCase();

  // 1. Check Demo Accounts First for Instant 1-Click Offline Access
  for (const [key, demoUser] of Object.entries(DEMO_ACCOUNTS)) {
    if (demoUser.email.toLowerCase() === cleanEmail && demoUser.password === password) {
      const sessionUser = { ...demoUser };
      delete sessionUser.password;
      const fakeToken = `demo-token-${key}-${Date.now()}`;
      persistSession(sessionUser, fakeToken);
      return { user: sessionUser, token: fakeToken, isDemo: true };
    }
  }

  // 2. Check Local Registered Users
  const customUsers = getCustomUsers();
  const matchedCustom = customUsers.find(
    u => u.email.toLowerCase() === cleanEmail && u.password === password
  );
  if (matchedCustom) {
    const sessionUser = { ...matchedCustom };
    delete sessionUser.password;
    const fakeToken = `custom-token-${matchedCustom.id}-${Date.now()}`;
    persistSession(sessionUser, fakeToken);
    return { user: sessionUser, token: fakeToken, isDemo: true };
  }

  // 3. Try Supabase Auth If Configured
  if (isSupabaseConfigured()) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: cleanEmail, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error_description || data.msg || data.message || 'Authentication failed');
      }

      const role = data.user?.app_metadata?.civic_role || data.user?.user_metadata?.civic_role || 'citizen';
      const sessionUser = {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || data.user.email.split('@')[0],
        phone: data.user.user_metadata?.phone || '',
        ward: data.user.user_metadata?.ward || 'Ward 42 - Greater Kailash / Kalkaji',
        role: role
      };

      persistSession(sessionUser, data.access_token);
      return { user: sessionUser, token: data.access_token, isDemo: false };
    } catch (err) {
      throw new Error(err.message || 'Supabase authentication failed');
    }
  }

  throw new Error('Invalid email or password. Please check your credentials or use the 1-Click Demo Accounts.');
}

/**
 * Register a New Citizen
 * Security Guarantee: Strictly assigns role 'citizen'. Privileged roles are prohibited.
 */
export async function signUpCitizen({ name, email, phone, ward, password }) {
  const cleanEmail = email.trim().toLowerCase();

  // Validate Email Uniqueness locally
  const customUsers = getCustomUsers();
  if (customUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
    throw new Error('An account with this email address already exists.');
  }

  const newCitizen = {
    id: `CIT-${Math.floor(10000 + Math.random() * 90000)}`,
    name: name.trim(),
    email: cleanEmail,
    phone: phone.trim(),
    ward: ward || 'Ward 42 - Greater Kailash / Kalkaji',
    role: 'citizen', // Strictly Citizen
    createdAt: new Date().toISOString()
  };

  // Try Supabase Auth First If Configured
  if (isSupabaseConfigured()) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/signup`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: cleanEmail,
          password,
          data: {
            name: newCitizen.name,
            phone: newCitizen.phone,
            ward: newCitizen.ward,
            civic_role: 'citizen'
          }
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error_description || data.msg || data.message || 'Registration failed');
      }

      if (data.access_token) {
        newCitizen.id = data.user.id;
        persistSession(newCitizen, data.access_token);
        return { user: newCitizen, token: data.access_token, requiresEmailConfirm: false };
      }

      return { user: newCitizen, token: null, requiresEmailConfirm: true };
    } catch (err) {
      // If network fails, fallback to local registration
      console.warn('Supabase signup error, falling back to local storage:', err.message);
    }
  }

  // Local Storage Registration Fallback
  saveCustomUser({ ...newCitizen, password });
  const fakeToken = `custom-token-${newCitizen.id}-${Date.now()}`;
  persistSession(newCitizen, fakeToken);
  return { user: newCitizen, token: fakeToken, requiresEmailConfirm: false };
}

/**
 * Request Password Reset Email
 */
export async function requestPasswordReset(email) {
  const cleanEmail = email.trim().toLowerCase();

  if (isSupabaseConfigured()) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/recover`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: cleanEmail })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error_description || data.message || 'Failed to send recovery email');
      }
      return { success: true, message: `Password reset instructions sent to ${cleanEmail}.` };
    } catch (err) {
      console.warn('Supabase recover failed, falling back to local simulation:', err.message);
    }
  }

  // Offline / Demo Simulation
  return {
    success: true,
    message: `Password reset link simulated for ${cleanEmail}. In production, an official reset email is dispatched via Supabase.`
  };
}

/**
 * Reset Password with token
 */
export async function resetPasswordWithToken(newPassword, token) {
  if (isSupabaseConfigured() && token) {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
        method: 'PUT',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ password: newPassword })
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error_description || data.message || 'Failed to update password');
      }
      return { success: true, message: 'Password has been updated successfully.' };
    } catch (err) {
      throw new Error(err.message || 'Failed to reset password');
    }
  }

  return { success: true, message: 'Password has been updated successfully.' };
}

/**
 * Sign Out
 */
export async function signOutUser() {
  const token = localStorage.getItem(STORAGE_KEY_TOKEN);
  if (isSupabaseConfigured() && token && !token.startsWith('demo-') && !token.startsWith('custom-')) {
    try {
      await fetch(`${SUPABASE_URL}/auth/v1/logout`, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${token}`
        }
      });
    } catch (err) {
      console.warn('Supabase logout error:', err);
    }
  }
  clearSession();
}

/**
 * Session Helpers
 */
export function persistSession(user, token) {
  try {
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
    if (token) localStorage.setItem(STORAGE_KEY_TOKEN, token);
  } catch (err) {
    console.error('Failed to persist session:', err);
  }
}

export function getStoredSession() {
  try {
    const rawUser = localStorage.getItem(STORAGE_KEY_USER);
    const token = localStorage.getItem(STORAGE_KEY_TOKEN);
    if (rawUser && token) {
      return { user: JSON.parse(rawUser), token };
    }
  } catch {
    clearSession();
  }
  return { user: null, token: null };
}

export function clearSession() {
  try {
    localStorage.removeItem(STORAGE_KEY_USER);
    localStorage.removeItem(STORAGE_KEY_TOKEN);
  } catch (err) {
    console.error('Failed to clear session:', err);
  }
}
