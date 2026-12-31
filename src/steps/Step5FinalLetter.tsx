import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  Calendar,
  CalendarPlus,
  Check,
  Download,
  Heart,
  MailCheck,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { INVITATION_CONFIG } from '../config/invitationData';
import type { AfterPlanSelection } from '../types/invitation';
import { buildWhatsappConfirmUrl } from '../services/notificationService';
import { downloadLetterAsImage } from '../utils/exportLetterImage';
import { buildGoogleCalendarUrl } from '../utils/calendarLink';
import { CountdownBadge } from '../components/CountdownBadge';

interface Step5FinalLetterProps {
  letterOpened: boolean;
  letterClosed: boolean;
  afterPlan?: AfterPlanSelection;
  onEnsureAudio: () => void;
  onOpenLetter: () => void;
  onCloseLetter: () => void;
  onFadeOutAudio: () => void;
  onTriggerNotification: () => void;
}

function getReadableAfterPlan(afterPlan?: AfterPlanSelection): string {
  if (!afterPlan) return 'Sorpresa después del cine';
  if (afterPlan.category === 'comer') {
    const food = afterPlan.customFoodText || afterPlan.foodLabel || 'Comida rica';
    return `Ir a comer · ${food}`;
  }
  return 'Beber algo y bailar';
}

/**
 * Paso 5 (Cierre definitivo sin retorno):
 * 1. Envía silenciosamente las respuestas e interacciones al correo de Héctor.
 * 2. Sobre cerrado -> al tocarlo se abre y muestra la carta.
 * 3. Permite descargar/guardar la carta como imagen PNG en el teléfono.
 * 4. Botón "Cerrar carta" -> anima el cierre en el sobre, desvanece la música,
 *    intenta cerrar la pestaña y deja el sello final de despedida.
 */
export function Step5FinalLetter({
  letterOpened,
  letterClosed,
  afterPlan,
  onEnsureAudio,
  onOpenLetter,
  onCloseLetter,
  onFadeOutAudio,
  onTriggerNotification,
}: Step5FinalLetterProps) {
  const [isClosingAnim, setIsClosingAnim] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    onTriggerNotification();
  }, [onTriggerNotification]);

  const handleOpenEnvelope = () => {
    onEnsureAudio();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(20);
    }
    confetti({
      particleCount: 30,
      spread: 55,
      origin: { y: 0.55 },
      colors: ['#C8A97E', '#6B8E78', '#C97A73', '#F3EDE2'],
      scalar: 0.8,
    });
    onOpenLetter();
  };

  const handleSaveLetter = async () => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(14);
    }
    await downloadLetterAsImage(afterPlan);
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 3200);
  };

  const handleCloseLetter = () => {
    if (isClosingAnim) return;
    setIsClosingAnim(true);
    onFadeOutAudio();

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate([15, 40, 20]);
    }

    // Fase 1: termina la animación de guardado de la carta y pasa al estado sellado final
    window.setTimeout(() => {
      onCloseLetter();
      setIsClosingAnim(false);

      // Fase 2: intenta cerrar automáticamente la pestaña (si el navegador lo permite)
      window.setTimeout(() => {
        window.close();
      }, 1400);
    }, 850);
  };

  const whatsappUrl = buildWhatsappConfirmUrl(afterPlan);
  const googleCalendarUrl = buildGoogleCalendarUrl(afterPlan);

  const viewState = letterClosed
    ? 'finished'
    : !letterOpened
      ? 'closed_envelope'
      : 'opened_letter';

  return (
    <motion.section
      key="step-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.55 }}
      className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-12"
    >
      <AnimatePresence mode="wait">
        {viewState === 'closed_envelope' && (
          /* Estado 1: Sobre cerrado interactivo */
          <motion.div
            key="closed-envelope"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -14 }}
            transition={{ duration: 0.45 }}
            className="flex w-full max-w-sm flex-col items-center text-center"
          >
            <p className="text-xs font-medium uppercase tracking-[0.22em] text-muted">
              {INVITATION_CONFIG.letter.envelopePrompt}
            </p>
            <h2 className="mt-2 font-serif text-4xl font-semibold text-charcoal">
              Una última cosita…
            </h2>

            <motion.button
              type="button"
              onClick={handleOpenEnvelope}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              aria-label="Abrir carta"
              className="group relative mt-8 w-full max-w-[300px] cursor-pointer focus:outline-none"
            >
              <div className="relative aspect-[4/2.8] w-full overflow-hidden rounded-2xl border border-champagne/45 bg-gradient-to-b from-[#FFFDF9] to-[#F2E9DB] shadow-[0_20px_40px_-16px_rgba(44,42,41,0.18)]">
                <svg
                  viewBox="0 0 320 220"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="none"
                >
                  <polygon points="0,220 160,115 320,220" fill="#EFE4D2" opacity="0.7" />
                  <polygon
                    points="0,0 160,122 320,0"
                    fill="#F8F1E5"
                    stroke="#D9C3A3"
                    strokeWidth="1.5"
                  />
                </svg>

                <motion.div
                  animate={{ scale: [1, 1.07, 1] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-1/2 left-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sage text-white shadow-[0_8px_18px_-4px_rgba(107,142,120,0.75)] ring-4 ring-ivory"
                >
                  <Heart className="h-5 w-5 fill-white/90" />
                </motion.div>
              </div>

              <p className="mt-5 text-sm font-medium text-sage">
                {INVITATION_CONFIG.letter.envelopeAction} ✨
              </p>
            </motion.button>
          </motion.div>
        )}

        {viewState === 'opened_letter' && (
          /* Estado 2: Carta abierta con opción de guardar o cerrar */
          <motion.div
            key="opened-letter"
            initial={{ opacity: 0, y: 26, scale: 0.96 }}
            animate={
              isClosingAnim
                ? {
                    opacity: 0,
                    scale: 0.72,
                    y: 44,
                    rotateX: 28,
                  }
                : {
                    opacity: 1,
                    y: 0,
                    scale: 1,
                    rotateX: 0,
                  }
            }
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: isClosingAnim ? 0.75 : 0.6, ease: 'easeInOut' }}
            className="w-full max-w-sm space-y-4"
          >
            {/* Hoja de la carta */}
            <article className="letter-paper relative overflow-hidden rounded-3xl px-6 py-8">
              <div className="flex items-center justify-between border-b border-champagne/25 pb-4">
                <span className="font-serif text-2xl font-semibold text-charcoal">
                  {INVITATION_CONFIG.letter.salutation}
                </span>
                <Sparkles className="h-4 w-4 text-champagne" />
              </div>

              <div className="mt-5 space-y-4 text-[14.5px] leading-relaxed text-charcoal/85">
                {INVITATION_CONFIG.letter.paragraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="mt-6 pt-5 border-t border-champagne/25">
                <p className="text-xs font-medium text-sage">
                  {INVITATION_CONFIG.letter.closing}
                </p>
                <p className="mt-2 font-serif text-2xl italic font-semibold text-charcoal">
                  {INVITATION_CONFIG.letter.signature}
                </p>
              </div>
            </article>

            {/* Pase final guardado de la cita */}
            <div className="glass-card rounded-2xl p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sage">
                <Calendar className="h-3.5 w-3.5" />
                <span>Nuestra cita guardada</span>
              </div>
              <div className="space-y-1 text-xs text-charcoal/85">
                <p>
                  <span className="text-muted">Cine:</span>{' '}
                  <strong>{INVITATION_CONFIG.movieTitle}</strong> ({INVITATION_CONFIG.dateDisplay} ·{' '}
                  {INVITATION_CONFIG.timeDisplay})
                </p>
                <p>
                  <span className="text-muted">Después:</span>{' '}
                  <strong>{getReadableAfterPlan(afterPlan)}</strong>
                </p>
                {afterPlan?.extraNote && (
                  <p>
                    <span className="text-muted">Nota:</span> {afterPlan.extraNote}
                  </p>
                )}
              </div>

              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-sage/35 bg-sage-light/65 px-3.5 py-2.5 text-xs font-semibold text-sage transition hover:bg-sage-light active:scale-[0.98]"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Agregar a Google Calendar</span>
              </a>
            </div>

            {/* Acciones de cierre: Guardar carta (opcional) y Cerrar carta */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={handleSaveLetter}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-champagne/50 bg-white/95 px-4 py-3.5 text-xs font-semibold text-charcoal shadow-2xs transition hover:bg-cream"
              >
                {savedNotice ? (
                  <>
                    <Check className="h-4 w-4 text-sage" />
                    <span className="text-sage">¡Guardada!</span>
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 text-sage" />
                    <span>Guardar carta</span>
                  </>
                )}
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                disabled={isClosingAnim}
                onClick={handleCloseLetter}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl bg-sage px-4 py-3.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(107,142,120,0.65)] transition hover:bg-sage-dark disabled:opacity-60"
              >
                <MailCheck className="h-4 w-4" />
                <span>Cerrar carta</span>
              </motion.button>
            </div>

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-2xl border border-sage/30 bg-sage-light/60 px-5 py-3 text-xs font-semibold text-sage transition hover:bg-sage-light"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Escribirle a {INVITATION_CONFIG.senderName}</span>
              </a>
            )}
          </motion.div>
        )}

        {viewState === 'finished' && (
          /* Estado 3: Carta sellada y despedida final */
          <motion.div
            key="finished-sealed"
            initial={{ opacity: 0, scale: 0.88, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="flex w-full max-w-sm flex-col items-center text-center"
          >
            {/* Sobre sellado con animación de confirmación */}
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
              className="relative w-full max-w-[240px]"
            >
              <div className="relative aspect-[4/2.7] w-full overflow-hidden rounded-2xl border border-champagne/45 bg-gradient-to-b from-[#FFFDF9] to-[#F2E9DB] shadow-[0_16px_34px_-14px_rgba(44,42,41,0.16)]">
                <svg
                  viewBox="0 0 320 220"
                  className="absolute inset-0 h-full w-full"
                  preserveAspectRatio="none"
                >
                  <polygon points="0,220 160,118 320,220" fill="#EFE4D2" opacity="0.7" />
                  <motion.polygon
                    initial={{ points: '0,0 160,15 320,0' }}
                    animate={{ points: '0,0 160,122 320,0' }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                    fill="#F8F1E5"
                    stroke="#D9C3A3"
                    strokeWidth="1.5"
                  />
                </svg>

                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.35, type: 'spring', stiffness: 280, damping: 16 }}
                  className="absolute top-1/2 left-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-sage text-white shadow-md ring-4 ring-ivory"
                >
                  <Check className="h-5 w-5" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.45 }}
              className="mt-7 space-y-2.5"
            >
              <span className="inline-block rounded-full bg-sage-light px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-sage">
                Invitación finalizada ✨
              </span>
              <h2 className="font-serif text-4xl font-semibold text-charcoal">
                Nos vemos el sábado
              </h2>
              <p className="text-sm text-muted leading-relaxed max-w-[280px] mx-auto">
                Tu elección ya quedó guardada. Ya puedes cerrar esta pestaña.
              </p>
            </motion.div>

            {/* Cuenta regresiva en el cierre sellado */}
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.45 }}
              className="mt-6 w-full max-w-[300px]"
            >
              <CountdownBadge />
            </motion.div>

            {/* Acciones discretas de recuerdo y calendario */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.75 }}
              className="mt-5 flex flex-wrap items-center justify-center gap-2"
            >
              <button
                type="button"
                onClick={handleSaveLetter}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-champagne/45 bg-white/85 px-4 py-2 text-xs font-medium text-muted transition hover:text-charcoal"
              >
                {savedNotice ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-sage" />
                    <span className="text-sage">Carta guardada</span>
                  </>
                ) : (
                  <>
                    <Download className="h-3.5 w-3.5 text-sage" />
                    <span>Guardar carta</span>
                  </>
                )}
              </button>

              <a
                href={googleCalendarUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-full border border-sage/35 bg-sage-light/70 px-4 py-2 text-xs font-medium text-sage transition hover:bg-sage-light"
              >
                <CalendarPlus className="h-3.5 w-3.5" />
                <span>Google Calendar</span>
              </a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.section>
  );
}
