import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { INVITATION_CONFIG } from '../config/invitationData';

interface Step1IdentityProps {
  onKellyDodge: () => void;
  onContinue: () => void;
}

interface Offset {
  x: number;
  y: number;
}

/**
 * Paso 1: "Hola, soy Héctor… ¿y tú eres?"
 * El botón "Kelly" se escapa dentro de un área segura cada vez que intenta tocarlo,
 * obligándola de forma divertida a presionar "El amor de su vida".
 */
export function Step1Identity({ onKellyDodge, onContinue }: Step1IdentityProps) {
  const arenaRef = useRef<HTMLDivElement | null>(null);
  const lastMoveAtRef = useRef<number>(0);
  const [dodgeCount, setDodgeCount] = useState(0);
  const [offset, setOffset] = useState<Offset>({ x: 0, y: 0 });

  const dodgeMessages = INVITATION_CONFIG.identity.dodgeMessages;
  const activeMessage =
    dodgeCount > 0 ? dodgeMessages[(dodgeCount - 1) % dodgeMessages.length] : null;

  const moveKellyButton = () => {
    // Evita doble conteo si un navegador táctil dispara pointerDown y click en el mismo toque
    const now = Date.now();
    if (now - lastMoveAtRef.current < 180) return;
    lastMoveAtRef.current = now;

    onKellyDodge();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(12);
    }

    const arena = arenaRef.current;
    // Calculamos límites seguros para que el botón jamás se salga del ancho de un celular
    const maxX = arena ? Math.max(48, Math.min(92, arena.clientWidth * 0.28)) : 68;
    const maxY = 58;

    let nextX = 0;
    let nextY = 0;
    // Garantizamos que siempre se mueva una distancia perceptible desde su posición actual
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidateX = Math.round((Math.random() * 2 - 1) * maxX);
      const candidateY = Math.round((Math.random() * 2 - 1) * maxY);
      const dist = Math.hypot(candidateX - offset.x, candidateY - offset.y);
      if (dist > 55) {
        nextX = candidateX;
        nextY = candidateY;
        break;
      }
      nextX = candidateX;
      nextY = candidateY;
    }

    setOffset({ x: nextX, y: nextY });
    setDodgeCount((c) => c + 1);
  };

  return (
    <motion.section
      key="step-1"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45 }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
    >
      <div className="glass-card w-full max-w-sm rounded-3xl px-6 py-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-light px-3 py-1 text-[11px] font-semibold tracking-wider text-sage uppercase">
          <Sparkles className="h-3 w-3" />
          Antes de empezar
        </span>

        <div className="mt-5 space-y-1.5">
          <h2 className="font-serif text-4xl font-semibold text-charcoal leading-tight">
            {INVITATION_CONFIG.identity.greeting}
          </h2>
          <p className="font-serif text-2xl italic text-muted">
            {INVITATION_CONFIG.identity.question}
          </p>
        </div>

        {/* Zona interactiva con espacio libre para el botón evasivo */}
        <div
          ref={arenaRef}
          className="relative mt-8 flex min-h-52 flex-col items-center justify-center gap-4 overflow-hidden rounded-2xl bg-ivory/70 px-4 py-6 border border-sand/70"
        >
          {/* Botón evasivo "Kelly": empieza arriba y destacado para que intente tocarlo primero */}
          <motion.button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              moveKellyButton();
            }}
            onClick={(e) => {
              e.preventDefault();
              moveKellyButton();
            }}
            animate={{
              x: offset.x,
              y: offset.y,
              rotate: dodgeCount === 0 ? 0 : dodgeCount % 2 === 0 ? -3 : 3,
              scale: dodgeCount === 0 ? 1 : 0.94,
            }}
            transition={{ type: 'spring', stiffness: 460, damping: 22 }}
            className={`z-20 cursor-pointer rounded-2xl px-6 py-3.5 text-sm font-semibold select-none transition-colors ${
              dodgeCount === 0
                ? 'w-full max-w-[230px] bg-sage text-white shadow-[0_10px_24px_-6px_rgba(107,142,120,0.72)] ring-2 ring-sage/20'
                : 'min-w-[140px] border border-champagne/55 bg-white/95 text-charcoal/85 shadow-sm'
            }`}
          >
            {INVITATION_CONFIG.identity.blockedOption}
          </motion.button>

          {/* Botón correcto: discreto al principio, cobra protagonismo apenas "Kelly" se escapa */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            animate={{
              scale: dodgeCount === 0 ? 0.98 : Math.min(1.08, 1 + dodgeCount * 0.015),
            }}
            onClick={onContinue}
            className={`z-10 w-full max-w-[230px] cursor-pointer rounded-2xl px-5 py-3.5 text-sm font-semibold transition-all duration-300 ${
              dodgeCount === 0
                ? 'border border-champagne/45 bg-white/90 text-charcoal/80 shadow-2xs hover:bg-cream'
                : 'bg-sage text-white shadow-[0_8px_20px_-6px_rgba(107,142,120,0.65)] hover:bg-sage-dark'
            }`}
          >
            {INVITATION_CONFIG.identity.correctOption} ✨
          </motion.button>
        </div>

        {/* Mensaje gracioso cuando intenta tocar su nombre */}
        <div className="mt-4 min-h-10 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {activeMessage ? (
              <motion.p
                key={`${dodgeCount}-${activeMessage}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                className="text-xs font-medium text-slate-soft"
              >
                {activeMessage}
              </motion.p>
            ) : (
              <p className="text-xs text-muted/70">Elige una de las dos opciones</p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.section>
  );
}
