import { useSyncExternalStore } from 'react';
import { useLocation } from 'react-router-dom';
import type { UserRole } from '../types/common';

// Frontend demo only. A tab owns its data. Never store passwords, tokens or file bytes.
export function demoStore<T>(key: string, seed: T) {
  const storageKey = 'campus.phaseB.' + key;
  let value = seed;
  const listeners = new Set<() => void>();
  try {
    const saved = sessionStorage.getItem(storageKey);
    if (saved) value = JSON.parse(saved) as T;
  } catch { /* Private browsing can disable storage. Keep the in-memory session. */ }
  const get = () => value;
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => { listeners.delete(listener); };
  };
  function set(next: T | ((before: T) => T)) {
    value = typeof next === 'function' ? (next as (before: T) => T)(value) : next;
    try { sessionStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* Memory only */ }
    listeners.forEach(fn => fn());
  }
  return { get, set, use: () => useSyncExternalStore(subscribe, get, get) };
}

export const currentRole = demoStore<UserRole>('role', 'student');
export function usePortalRole(): UserRole {
  const { pathname } = useLocation();
  const stored = currentRole.use();
  if (pathname.startsWith('/faculty/')) return 'faculty';
  if (pathname.startsWith('/student/')) return 'student';
  if (pathname.startsWith('/maintenance/supervisor')) return 'supervisor';
  if (pathname === '/maintenance/staff' || pathname === '/maintenance/dashboard') return 'staff';
  return stored;
}

export const dashboard: Record<UserRole, string> = {
  student: '/student/dashboard', faculty: '/faculty/dashboard',
  staff: '/maintenance/staff', supervisor: '/maintenance/supervisor',
};
export const identities = {
  student: { name: 'Harsha Vardhan', subtitle: 'B.Tech CS & AI · Cohort ’26' },
  faculty: { name: 'Prof. David Vance', subtitle: 'Doctoral Research Director · ECE' },
  staff: { name: 'Marcus Campbell', subtitle: 'Lead Field Technician · TECH-409' },
  supervisor: { name: 'Marcus Campbell', subtitle: 'Operations Supervisor · SUP-104' },
};
export const profiles = demoStore('profiles', identities);
export const preferences = demoStore('preferences', {
  student: true, faculty: true, staff: true, supervisor: true,
});
