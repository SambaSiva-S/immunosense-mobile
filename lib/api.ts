// lib/api.ts
import { forgetLogin, supabase } from './supabase';

export const API_BASE = 'https://immunosense-api.onrender.com';
const NO_CONNECTION = "We can't connect right now. Please try again in a moment.";

/** Calls the API as the signed-in person. If the login has just expired, renews it once and retries. */
async function request(path: string, init: RequestInit = {}) {
  const { data } = await supabase.auth.getSession();
  if (!data.session) throw new Error(NO_CONNECTION);

  const send = (token: string) =>
    fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...init.headers, Authorization: `Bearer ${token}` },
    });

  let res = await send(data.session.access_token);
  if (res.status === 401) {
    const renewed = await supabase.auth.refreshSession();
    if (renewed.data.session) res = await send(renewed.data.session.access_token);
  }
  if (res.status === 401 && (await res.clone().json().catch(() => null))?.detail === 'session_ended') {
    await forgetLogin(); // this phone was signed out from another device
  }
  if (!res.ok) throw new Error(`${init.method ?? 'GET'} ${path} failed: ${res.status}`);
  return res.json();
}

export const getMe = () => request('/v1/me');
