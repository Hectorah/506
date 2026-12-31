import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { INVITATION_CONFIG } from '../config/invitationData';
import { SmartImage } from '../components/SmartImage';

interface Step2ConfirmProps {
  onNoClick: () => void;
  onYesClick: () => void;
}

/**
 * Paso 2: Foto graciosa de Héctor + "¿Segura que quieres salir con él?"
 * Si dice "No", muestra mensajes simpáticos como "Pues no se vale arrepentirse"
 * mientras "Sí" cobra protagonismo.
 */
export function Step2Confirm({ onNoClick, onYesClick }: Step2ConfirmProps) {
  const [noClicks, setNoClicks] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);

  const responses = INVITATION_CONFIG.confirm.noResponses;
  const activeResponse =
    noClicks > 0 ? responses[(noClicks - 1) % responses.length] : null;

  const handleNo = () => {
    onNoClick();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([15, 30, 15]);
    }
    setNoClicks((n) => n + 1);
    setShakeKey((k) => k + 1);
  };

  // Escala sutil: "No" se vuelve un poco más tímido y "Sí" un poco más seguro
  const yesScale = Math.min(1.12, 1 + noClicks * 0.035);
  const noScale = Math.max(0.76, 1 - noClicks * 0.06);

  return (
    <motion.section
      key="step-2"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -16 }}
      transition={{ duration: 0.45 }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
    >
      <div className="glass-card w-full max-w-sm rounded-3xl px-6 py-7 text-center">
        {/* Foto estilo Polaroid suave */}
        <motion.div
          initial={{ rotate: -2, scale: 0.94 }}
          animate={{ rotate: -1.5, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="mx-auto w-full max-w-[260px] rounded-2xl bg-white p-3 pb-4 shadow-[0_12px_28px_-12px_rgba(44,42,41,0.22)] border border-sand/60"
        >
          <SmartImage
            src={INVITATION_CONFIG.media.funnyPhotoSrc}
            alt="Foto graciosa de Héctor"
            fallbackType="photo"
            className="aspect-[4/4.3] w-full rounded-xl object-cover"
          />
          <p className="mt-2.5 font-serif text-base italic text-muted">
            {INVITATION_CONFIG.confirm.photoCaption}
          </p>
        </motion.div>

        <h2 className="mt-6 font-serif text-3xl font-semibold text-charcoal leading-snug">
          {INVITATION_CONFIG.confirm.question}
        </h2>

        {/* Aviso travieso al tocar "No" */}
        <div className="mt-3 min-h-11 flex items-center justify-center">
          <AnimatePresence mode="wait">
            {activeResponse && (
              <motion.div
                key={shakeKey}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  x: [0, -6, 6, -4, 4, 0],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4 }}
                className="rounded-xl bg-cream px-4 py-2 text-xs font-medium text-charcoal border border-champagne/40"
              >
                {activeResponse}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Botones Sí / No */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            animate={{ scale: yesScale }}
            onClick={onYesClick}
            className="flex-1 cursor-pointer rounded-2xl bg-sage px-5 py-3.5 text-sm font-semibold text-white shadow-[0_8px_20px_-6px_rgba(107,142,120,0.65)] transition hover:bg-sage-dark"
          >
            {INVITATION_CONFIG.confirm.yesLabel}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.92 }}
            animate={{ scale: noScale }}
            onClick={handleNo}
            className="cursor-pointer rounded-2xl border border-champagne/50 bg-white/90 px-6 py-3.5 text-sm font-medium text-muted transition hover:bg-cream"
          >
            {INVITATION_CONFIG.confirm.noLabel}
          </motion.button>
        </div>
      </div>
    </motion.section>
  );
}
