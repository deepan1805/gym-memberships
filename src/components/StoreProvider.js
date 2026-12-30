'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  clearSession,
  clearStoredData,
  getSession,
  loadStoredData,
  saveStoredData,
  seedData,
  setSession,
} from '@/lib/store';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [data, setData] = useState(null);
  const [session, setSessionState] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      let stored = loadStoredData();
      if (!stored) {
        stored = await seedData();
        saveStoredData(stored);
      }
      if (!cancelled) {
        setData(stored);
        setSessionState(getSession());
        setReady(true);
      }
    }
    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateData = useCallback((updater) => {
    setData((prev) => {
      if (!prev) return prev;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveStoredData(next);
      return next;
    });
  }, []);

  const saveSession = useCallback((value) => {
    if (value) {
      setSession(value);
      setSessionState(value);
    } else {
      clearSession();
      setSessionState(null);
    }
  }, []);

  const resetDemo = useCallback(async () => {
    clearStoredData();
    const fresh = await seedData();
    saveStoredData(fresh);
    setData(fresh);
    setSessionState(null);
  }, []);

  return (
    <StoreContext.Provider
      value={{ data, ready, session, updateData, setSession: saveSession, resetDemo }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
