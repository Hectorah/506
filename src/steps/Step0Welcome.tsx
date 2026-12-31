import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { INVITATION_CONFIG } from '../config/invitationData';

interface Step0WelcomeProps {
  onFirstInteraction: () => void;
  onHeartTap: () => void;
  onComplete: () => void;
}

/**
 * Pantalla de bienvenida centrada:
 * Muestra "Héctor" y un corazón debajo que Kelly debe presionar varias veces
 * para ir llenándolo hasta el 100%. El primer toque desbloquea la música de fondo.
 */
export function Step0Welcome({
  onFirstInteraction,
  onHeartTap,
  onComplete,
}: Step0WelcomeProps) {
  const tapsRequired = INVITATION_CONFIG.welcome.tapsRequired;
  const [taps, setTaps] = useState(0);
  const [isCompleting, setIsCompleting] = useState(false);
  const [ripples, setRipples] = useState<number[]>([]);

  const progress = Math.min(1, taps / tapsRequired);
  const hintIndex = Math.min(taps, INVITATION_CONFIG.welcome.hints.length - 1);
  const currentHint = INVITATION_CONFIG.welcome.hints[hintIndex];

  const handleTapHeart = () => {
    if (isCompleting) return;

    if (taps === 0) {
      onFirstInteraction();
    }

    onHeartTap();

    // Micro-vibración táctil sutil en dispositivos Android compatibles
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(18);
    }

    const nextTaps = taps + 1;
    setTaps(nextTaps);

    const rippleId = Date.now() + nextTaps;
    setRipples((prev) => [...prev.slice(-3), rippleId]);

    if (nextTaps >= tapsRequired) {
      setIsCompleting(true);
      confetti({
        particleCount: 38,
        spread: 60,
        origin: { y: 0.54 },
        colors: ['#C97A73', '#6B8E78', '#C8A97E', '#E8DFD1'],
        scalar: 0.85,
      });
      window.setTimeout(() => {
        onComplete();
      }, 750);
    }
  };

  // Coordenada Y del rectángulo de llenado dentro del viewBox 0..100 del corazón SVG
  const fillY = 100 - progress * 100;

  return (
    <motion.section
      key="step-0"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.45 }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 py-10 text-center"
    >
      <div className="flex flex-col items-center justify-center gap-8 max-w-xs w-full">
        {/* Nombre centrado */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="space-y-2"
        >
          <p className="text-[11px] font-medium uppercase tracking-[0.28em] text-muted/80">
            Una invitación de
          </p>
          <h1 className="font-serif text-6xl font-semibold tracking-wide text-charcoal">
            {INVITATION_CONFIG.senderName}
          </h1>
        </motion.div>

        {/* Corazón interactivo con llenado progresivo */}
        <div className="relative flex items-center justify-center py-2">
          {/* Ondas sutiles en cada toque */}
          <AnimatePresence>
            {ripples.map((id) => (
              <motion.span
                key={id}
                initial={{ scale: 0.85, opacity: 0.45 }}
                animate={{ scale: 1.65, opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
                className="pointer-events-none absolute h-32 w-32 rounded-full border border-coral-soft/50"
              />
            ))}
          </AnimatePresence>

          {/* Halo suave que respira antes de completar */}
          {!isCompleting && (
            <motion.div
              animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.6, 0.35] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className="pointer-events-none absolute h-36 w-36 rounded-full bg-coral-soft/12 blur-xl"
            />
          )}

          <motion.button
            type="button"
            onClick={handleTapHeart}
            whileTap={{ scale: 0.88 }}
            animate={
              isCompleting
                ? { scale: [1, 1.18, 1.05] }
                : { scale: 1 + progress * 0.08 }
            }
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            aria-label={`Toca el corazón para llenarlo (${taps} de ${tapsRequired})`}
            className="relative flex h-36 w-36 cursor-pointer items-center justify-center rounded-full focus:outline-none"
          >
            <svg
              viewBox="0 0 100 100"
              className="h-32 w-32 drop-shadow-[0_10px_22px_rgba(201,122,115,0.22)]"
            >
              <defs>
                <clipPath id="welcome-heart-clip">
                  <path d="M50 88 C47 85 12 62 12 34 C12 20 23 11 35 11 C43 11 48 16 50 21 C52 16 57 11 65 11 C77 11 88 20 88 34 C88 62 53 85 50 88 Z" />
                </clipPath>
                <linearGradient id="heart-fill-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D88C84" />
                  <stop offset="100%" stopColor="#B9645C" />
                </linearGradient>
              </defs>

              {/* Fondo suave del corazón vacío */}
              <path
                d="M50 88 C47 85 12 62 12 34 C12 20 23 11 35 11 C43 11 48 16 50 21 C52 16 57 11 65 11 C77 11 88 20 88 34 C88 62 53 85 50 88 Z"
                fill="#F5ECE5"
              />

              {/* Llenado animado desde abajo hacia arriba */}
              <g clipPath="url(#welcome-heart-clip)">
                <motion.rect
                  x="0"
                  width="100"
                  height="110"
                  fill="url(#heart-fill-grad)"
                  initial={{ y: 100 }}
                  animate={{ y: fillY }}
                  transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                />
                {/* Brillo sutil superior sobre el nivel del llenado */}
                {progress > 0 && progress < 1 && (
                  <motion.ellipse
                    cx="50"
                    rx="46"
                    ry="4.5"
                    fill="rgba(255, 250, 245, 0.35)"
                    initial={{ cy: 100 }}
                    animate={{ cy: fillY }}
                    transition={{ type: 'spring', stiffness: 120, damping: 18 }}
                  />
                )}
              </g>

              {/* Contorno fino elegante */}
              <path
                d="M50 88 C47 85 12 62 12 34 C12 20 23 11 35 11 C43 11 48 16 50 21 C52 16 57 11 65 11 C77 11 88 20 88 34 C88 62 53 85 50 88 Z"
                fill="none"
                stroke="#C97A73"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </motion.button>
        </div>

        {/* Placeholder / indicación sutil debajo del corazón */}
        <div className="min-h-12 flex flex-col items-center gap-2.5">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentHint}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -5 }}
              transition={{ duration: 0.25 }}
              className="text-sm font-medium text-muted"
            >
              {currentHint}
            </motion.p>
          </AnimatePresence>

          {/* Barra/puntos discretos de progreso de toques */}
          <div className="flex items-center gap-1.5">
            {Array.from({ length: tapsRequired }).map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx < taps ? 'w-4 bg-coral-soft' : 'w-1.5 bg-champagne/40'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
