import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { API_BASE_URL, briefReadyApi } from '../services/api';
import {
  getOrCreateSessionId,
  getWorkspaceLabel,
  resetSessionId,
  setWorkspaceLabel as persistWorkspaceLabel,
} from '../utils/session';

export type ApiConnectionStatus = 'checking' | 'online' | 'offline';

interface WorkspaceContextValue {
  sessionId: string;
  workspaceLabel: string;
  isGuest: boolean;
  apiStatus: ApiConnectionStatus;
  apiBaseUrl: string;
  apiModel: string | null;
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  setWorkspaceLabel: (label: string) => void;
  regenerateGuestSession: () => void;
  recheckApiHealth: () => Promise<void>;
  toast: { id: number; tone: 'emerald' | 'amber' | 'crimson' | 'cyan'; message: string } | null;
  notify: (message: string, tone?: 'emerald' | 'amber' | 'crimson' | 'cyan') => void;
  dismissToast: () => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());
  const [workspaceLabel, setLabelState] = useState<string>(() => getWorkspaceLabel());
  const [apiStatus, setApiStatus] = useState<ApiConnectionStatus>('checking');
  const [apiModel, setApiModel] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [toast, setToast] = useState<WorkspaceContextValue['toast']>(null);

  const recheckApiHealth = useCallback(async () => {
    setApiStatus('checking');
    try {
      const res = await briefReadyApi.healthCheck();
      setApiStatus('online');
      setApiModel(res.model ?? null);
    } catch {
      setApiStatus('offline');
      setApiModel(null);
    }
  }, []);

  useEffect(() => {
    void recheckApiHealth();
  }, [recheckApiHealth]);

  const setWorkspaceLabel = useCallback((label: string) => {
    persistWorkspaceLabel(label);
    setLabelState(label.trim() || 'Guest Hardware Bay');
  }, []);

  const regenerateGuestSession = useCallback(() => {
    const next = resetSessionId();
    setSessionId(next);
    setActiveProjectId(null);
  }, []);

  const notify = useCallback(
    (message: string, tone: 'emerald' | 'amber' | 'crimson' | 'cyan' = 'cyan') => {
      setToast({ id: Date.now(), tone, message });
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const value = useMemo<WorkspaceContextValue>(
    () => ({
      sessionId,
      workspaceLabel,
      isGuest: true,
      apiStatus,
      apiBaseUrl: API_BASE_URL,
      apiModel,
      activeProjectId,
      setActiveProjectId,
      setWorkspaceLabel,
      regenerateGuestSession,
      recheckApiHealth,
      toast,
      notify,
      dismissToast,
    }),
    [
      sessionId,
      workspaceLabel,
      apiStatus,
      apiModel,
      activeProjectId,
      setWorkspaceLabel,
      regenerateGuestSession,
      recheckApiHealth,
      toast,
      notify,
      dismissToast,
    ]
  );

  return <WorkspaceContext.Provider value={value}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace(): WorkspaceContextValue {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider');
  }
  return ctx;
}
