import { useCallback, useEffect, useState } from 'react';
import type {
  AfterPlanSelection,
  InvitationPersistState,
  StepId,
} from '../types/invitation';

const STORAGE_KEY = 'invitacion_506_hector_kelly_v1';

const DEFAULT_PERSIST_STATE: InvitationPersistState = {
  completed: false,
  letterOpened: false,
  letterClosed: false,
  notificationSent: false,
};

function readInitialPersistState(): InvitationPersistState {
  if (typeof window === 'undefined') return DEFAULT_PERSIST_STATE;

  // Atajo oculto solo para pruebas de Héctor: abrir la URL con ?reset=hector
  const params = new URLSearchParams(window.location.search);
  if (params.get('reset') === 'hector') {
    window.localStorage.removeItem(STORAGE_KEY);
    params.delete('reset');
    const cleanUrl = `${window.location.pathname}${
      params.toString() ? `?${params.toString()}` : ''
    }`;
    window.history.replaceState(null, '', cleanUrl);
    return DEFAULT_PERSIST_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSIST_STATE;
    const parsed = JSON.parse(raw) as Partial<InvitationPersistState>;
    return {
      completed: Boolean(parsed.completed),
      letterOpened: Boolean(parsed.letterOpened),
      letterClosed: Boolean(parsed.letterClosed),
      afterPlan: parsed.afterPlan,
      completedAt: parsed.completedAt,
      notificationSent: Boolean(parsed.notificationSent),
    };
  } catch {
    return DEFAULT_PERSIST_STATE;
  }
}

export function useInvitationState() {
  const [persisted, setPersisted] = useState<InvitationPersistState>(readInitialPersistState);
  const [step, setStep] = useState<StepId>(() => (persisted.completed ? 5 : 0));

  // Sincroniza cambios en localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Modo incógnito estricto: continuamos en memoria
    }
  }, [persisted]);

  // Bloqueo del botón/gesto "Atrás" en Android una vez completada la invitación o al llegar a la carta
  useEffect(() => {
    if (!persisted.completed && step < 5) return;

    const lockHistory = () => {
      window.history.pushState({ locked: true }, '', window.location.href);
    };

    lockHistory();
    window.addEventListener('popstate', lockHistory);

    return () => {
      window.removeEventListener('popstate', lockHistory);
    };
  }, [persisted.completed, step]);

  const goToNextStep = useCallback((nextStep: StepId) => {
    setStep((current) => (nextStep > current ? nextStep : current));
  }, []);

  const saveAfterPlanAndProceed = useCallback((selection: AfterPlanSelection) => {
    setPersisted((prev) => ({
      ...prev,
      afterPlan: selection,
      completed: true,
      completedAt: new Date().toISOString(),
    }));
    setStep(5);
  }, []);

  const markLetterOpened = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      completed: true,
      letterOpened: true,
      completedAt: prev.completedAt ?? new Date().toISOString(),
    }));
  }, []);

  const markLetterClosed = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      completed: true,
      letterOpened: true,
      letterClosed: true,
      completedAt: prev.completedAt ?? new Date().toISOString(),
    }));
  }, []);

  const markNotificationSent = useCallback(() => {
    setPersisted((prev) => ({
      ...prev,
      notificationSent: true,
    }));
  }, []);

  return {
    step,
    persisted,
    goToNextStep,
    saveAfterPlanAndProceed,
    markLetterOpened,
    markLetterClosed,
    markNotificationSent,
  };
}
