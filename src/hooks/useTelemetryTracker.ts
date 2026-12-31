import { useCallback, useEffect, useRef } from 'react';
import type { StepId, TelemetryMetrics } from '../types/invitation';

/**
 * Registra de forma ligera y silenciosa las interacciones clave durante la invitación
 * (intentos fallidos en "Kelly", clics en "No", tiempo por pantalla) para incluirlas
 * en el correo resumen que recibe Héctor.
 */
export function useTelemetryTracker(currentStep: StepId) {
  const startedAtRef = useRef<string>(new Date().toISOString());
  const stepStartRef = useRef<number>(Date.now());
  const prevStepRef = useRef<StepId>(currentStep);

  const metricsRef = useRef<TelemetryMetrics>({
    startedAt: startedAtRef.current,
    heartTaps: 0,
    kellyDodgeAttempts: 0,
    noButtonClicks: 0,
    stepDurationsSeconds: {},
    deviceInfo: typeof navigator !== 'undefined' ? navigator.userAgent : 'Desconocido',
  });

  useEffect(() => {
    const now = Date.now();
    const prevStep = prevStepRef.current;

    if (prevStep !== currentStep) {
      const elapsedSec = Math.max(1, Math.round((now - stepStartRef.current) / 1000));
      metricsRef.current.stepDurationsSeconds[prevStep] =
        (metricsRef.current.stepDurationsSeconds[prevStep] ?? 0) + elapsedSec;
      stepStartRef.current = now;
      prevStepRef.current = currentStep;
    }
  }, [currentStep]);

  const recordHeartTap = useCallback(() => {
    metricsRef.current.heartTaps += 1;
  }, []);

  const recordKellyDodge = useCallback(() => {
    metricsRef.current.kellyDodgeAttempts += 1;
  }, []);

  const recordNoClick = useCallback(() => {
    metricsRef.current.noButtonClicks += 1;
  }, []);

  const getSnapshot = useCallback((): TelemetryMetrics => {
    const now = Date.now();
    const elapsedCurrent = Math.max(1, Math.round((now - stepStartRef.current) / 1000));
    return {
      ...metricsRef.current,
      completedAt: new Date().toISOString(),
      stepDurationsSeconds: {
        ...metricsRef.current.stepDurationsSeconds,
        [prevStepRef.current]:
          (metricsRef.current.stepDurationsSeconds[prevStepRef.current] ?? 0) + elapsedCurrent,
      },
    };
  }, []);

  return {
    recordHeartTap,
    recordKellyDodge,
    recordNoClick,
    getSnapshot,
  };
}
