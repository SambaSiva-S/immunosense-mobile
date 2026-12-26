// lib/api.ts
import { supabase } from './supabase';

const API_BASE = 'https://immunosense-api.onrender.com';

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getMe() {
  const headers = await authHeaders();
  const res = await fetch(`${API_BASE}/v1/me`, {
    headers: { 'Content-Type': 'application/json', ...headers },
  });
  if (!res.ok) throw new Error(`GET /v1/me failed: ${res.status}`);
  return res.json();
}

