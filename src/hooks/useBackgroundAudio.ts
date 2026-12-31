import { useCallback, useEffect, useRef, useState } from 'react';
import { INVITATION_CONFIG } from '../config/invitationData';

interface UseBackgroundAudioReturn {
  isPlaying: boolean;
  isMuted: boolean;
  hasStarted: boolean;
  audioError: boolean;
  startAudio: () => void;
  toggleMute: () => void;
  fadeOutAudio: () => void;
}

/**
 * Controla la música de fondo ("506 - Morat") cumpliendo las políticas de Android/Chrome:
 * - Se activa en el primer gesto del usuario (primer toque al corazón).
 * - Aplica fade-in suave hasta un volumen moderado (30%).
 * - Se mantiene en bucle continuo entre todas las pantallas.
 */
export function useBackgroundAudio(): UseBackgroundAudioReturn {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const fadeIntervalRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [audioError, setAudioError] = useState(false);

  useEffect(() => {
    const audio = new Audio(INVITATION_CONFIG.media.audioSrc);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0.01;

    const handleError = () => {
      setAudioError(true);
    };

    const handlePlay = () => {
      setIsPlaying(true);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    audio.addEventListener('error', handleError);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    audioRef.current = audio;

    return () => {
      if (fadeIntervalRef.current !== null) {
        window.clearInterval(fadeIntervalRef.current);
      }
      audio.pause();
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audioRef.current = null;
    };
  }, []);

  const startAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || hasStarted || audioError) return;

    const targetVolume = INVITATION_CONFIG.media.audioTargetVolume;
    audio.volume = 0.02;

    audio
      .play()
      .then(() => {
        setHasStarted(true);
        setIsPlaying(true);

        // Fade-in progresivo para una entrada agradable y sin sobresaltos
        const steps = 20;
        const stepMs = 90;
        const increment = (targetVolume - 0.02) / steps;

        fadeIntervalRef.current = window.setInterval(() => {
          if (!audioRef.current) return;
          const nextVol = Math.min(targetVolume, audioRef.current.volume + increment);
          audioRef.current.volume = nextVol;
          if (nextVol >= targetVolume && fadeIntervalRef.current !== null) {
            window.clearInterval(fadeIntervalRef.current);
            fadeIntervalRef.current = null;
          }
        }, stepMs);
      })
      .catch(() => {
        // Si el archivo aún no existe o el navegador bloqueó el intento, no rompemos el flujo
        setAudioError(true);
      });
  }, [audioError, hasStarted]);

  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!hasStarted && !audioError) {
      startAudio();
      return;
    }

    const nextMuted = !audio.muted;
    audio.muted = nextMuted;
    setIsMuted(nextMuted);
  }, [audioError, hasStarted, startAudio]);

  const fadeOutAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || audio.paused) return;

    if (fadeIntervalRef.current !== null) {
      window.clearInterval(fadeIntervalRef.current);
      fadeIntervalRef.current = null;
    }

    const startVol = audio.volume;
    const steps = 16;
    const stepMs = 80;
    const decrement = startVol / steps;

    fadeIntervalRef.current = window.setInterval(() => {
      if (!audioRef.current) return;
      const nextVol = Math.max(0, audioRef.current.volume - decrement);
      audioRef.current.volume = nextVol;
      if (nextVol <= 0.005) {
        audioRef.current.pause();
        setIsPlaying(false);
        if (fadeIntervalRef.current !== null) {
          window.clearInterval(fadeIntervalRef.current);
          fadeIntervalRef.current = null;
        }
      }
    }, stepMs);
  }, []);

  return {
    isPlaying,
    isMuted,
    hasStarted,
    audioError,
    startAudio,
    toggleMute,
    fadeOutAudio,
  };
}
