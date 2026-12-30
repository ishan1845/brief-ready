import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { API_BASE_URL, briefReadyApi } from '../services/api';
import {
  getOrCreateSessionId,
  getWorkspaceLabel,
  resetSessionId,
  setWorkspaceLabel as persistWorkspaceLabel,
} from '../utils/session';
import { ToastTone, useToast } from '../components/common/ToastProvider';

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
  notify: (message: string, tone?: 'emerald' | 'amber' | 'crimson' | 'cyan') => void;
}

const WorkspaceContext = createContext<WorkspaceContextValue | undefined>(undefined);

export function WorkspaceProvider({ children }: { children: React.ReactNode }) {
  const { showToast } = useToast();
  const [sessionId, setSessionId] = useState<string>(() => getOrCreateSessionId());
  const [workspaceLabel, setLabelState] = useState<string>(() => getWorkspaceLabel());
  const [apiStatus, setApiStatus] = useState<ApiConnectionStatus>('checking');
  const [apiModel, setApiModel] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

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
    setLabelState(label.trim() || 'Guest Workspace');
  }, []);

  const regenerateGuestSession = useCallback(() => {
    const next = resetSessionId();
    setSessionId(next);
    setActiveProjectId(null);
  }, []);

  const notify = useCallback(
    (message: string, tone: 'emerald' | 'amber' | 'crimson' | 'cyan' = 'cyan') => {
      const map: Record<typeof tone, ToastTone> = {
        emerald: 'success',
        amber: 'warning',
        crimson: 'error',
        cyan: 'info',
      };
      showToast(message, map[tone]);
    },
    [showToast]
  );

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
      notify,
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
      notify,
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
