/**
 * Smart Grievance – Supabase BaaS Client & Database Interface
 * 
 * Target Backend: Supabase PostgreSQL
 * Database: PostgreSQL with Row-Level-Security (RLS) & Realtime Subscriptions
 * Schema Parity: database/supabase_schema.sql
 */

// Supabase configuration parameters
export const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://smart-grievance.supabase.co';
export const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = () => {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && 
    import.meta.env.VITE_SUPABASE_ANON_KEY &&
    !import.meta.env.VITE_SUPABASE_URL.includes('your-supabase-url')
  );
};

/**
 * Standard Supabase REST query helper
 * Uses standard fetch against PostgREST endpoint
 */
export async function supabaseRestQuery(tableName, { select = '*', filter = {}, order, limit } = {}) {
  if (!isSupabaseConfigured()) {
    return { data: null, isMock: true, configured: false };
  }

  const query = new URLSearchParams();
  query.set('select', select);
  if (order) query.set('order', order);
  if (limit) query.set('limit', limit.toString());

  Object.entries(filter).forEach(([key, val]) => {
    query.set(key, `eq.${val}`);
  });

  const res = await fetch(`${SUPABASE_URL}/rest/v1/${tableName}?${query.toString()}`, {
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json',
      'Prefer': 'return=representation'
    }
  });

  if (!res.ok) {
    throw new Error(`Supabase error: ${res.statusText}`);
  }

  const data = await res.json();
  return { data, isMock: false, configured: true };
}

/**
 * Supabase RPC (Remote Procedure Call) Helper
 */
export async function supabaseRpc(functionName, params = {}) {
  if (!isSupabaseConfigured()) {
    return { data: null, configured: false };
  }

  const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${functionName}`, {
    method: 'POST',
    headers: {
      'apikey': SUPABASE_ANON_KEY,
      'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(params)
  });

  if (!res.ok) {
    throw new Error(`Supabase RPC error: ${res.statusText}`);
  }

  const data = await res.json();
  return { data, configured: true };
}

/**
 * Supabase Table Name Registry
 * Enforces schema parity across all modules
 */
export const SUPABASE_TABLES = {
  COMPLAINTS: 'complaints',
  DEPARTMENTS: 'departments',
  OFFICERS: 'officers',
  CITIZENS: 'citizens',
  CATEGORIES: 'categories',
  COMPLAINT_TIMELINE: 'complaint_timeline',
  ESCALATIONS: 'escalations',
  AUDIT_LOGS: 'audit_logs',
  COMMUNITY_ISSUES: 'community_issues',
  COMMUNITY_SUPPORTS: 'community_supports',
  COMMUNITY_FOLLOWS: 'community_follows',
  EMERGENCY_REPORTS: 'emergency_reports'
};
