import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Calendar, Clock, Film, ArrowRight, X, ZoomIn } from 'lucide-react';
import { INVITATION_CONFIG } from '../config/invitationData';
import { SmartImage } from '../components/SmartImage';
import { CountdownBadge } from '../components/CountdownBadge';

interface Step3TicketsProps {
  onContinue: () => void;
}

/**
 * Paso 3: Confirmación de fecha/hora y presentación estilo boleto de cine
 * con el capture de las entradas para Doomsday.
 */
export function Step3Tickets({ onContinue }: Step3TicketsProps) {
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      confetti({
        particleCount: 42,
        spread: 68,
        origin: { y: 0.35 },
        colors: ['#6B8E78', '#C8A97E', '#C97A73', '#E8DFD1'],
        scalar: 0.85,
      });
    }, 260);

    return () => window.clearTimeout(timer);
  }, []);

  return (
    <>
      <motion.section
        key="step-3"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -16 }}
        transition={{ duration: 0.5 }}
        className="flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-16"
      >
        <div className="w-full max-w-sm">
          {/* Encabezado */}
          <div className="text-center mb-5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-light px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-sage">
              {INVITATION_CONFIG.tickets.badge} ✨
            </span>
            <h2 className="mt-3 font-serif text-4xl font-semibold text-charcoal leading-tight">
              {INVITATION_CONFIG.tickets.headline}
            </h2>
          </div>

          {/* Tarjeta tipo entrada de cine */}
          <div className="glass-card relative overflow-hidden rounded-3xl">
            {/* Cabecera con fecha, hora y película */}
            <div className="bg-cream/80 px-6 pt-6 pb-5">
              <div className="flex items-center justify-between gap-2 text-xs text-muted">
                <span className="inline-flex items-center gap-1.5 font-medium text-charcoal">
                  <Film className="h-3.5 w-3.5 text-sage" />
                  Cine · {INVITATION_CONFIG.movieTitle}
                </span>
                <span className="rounded-full bg-ivory px-2.5 py-0.5 text-[11px] font-medium text-champagne border border-champagne/30">
                  2 boletos
                </span>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-2xl bg-ivory/90 p-3.5 border border-sand/70">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-light text-sage">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] uppercase tracking-wider text-muted">Fecha</p>
                    <p className="text-sm font-semibold text-charcoal">
                      {INVITATION_CONFIG.dateDisplay}
                    </p>
                  </div>
                </div>

                <div className="h-px bg-sand/70" />

                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sage-light text-sage">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] uppercase tracking-wider text-muted">Hora</p>
                    <p className="text-sm font-semibold text-charcoal">
                      {INVITATION_CONFIG.timeDisplay}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-3">
                <CountdownBadge />
              </div>
            </div>

            {/* Separador perforado estilo boleto */}
            <div className="relative flex items-center bg-white/70">
              <span className="-ml-3 h-6 w-6 rounded-full bg-[#F5F1E9] border-r border-champagne/25" />
              <div className="flex-1 border-t-2 border-dashed border-champagne/40 mx-1" />
              <span className="-mr-3 h-6 w-6 rounded-full bg-[#F5F1E9] border-l border-champagne/25" />
            </div>

            {/* Capture real de los boletos */}
            <div className="bg-white/70 px-5 pt-4 pb-5">
              <div className="relative group overflow-hidden rounded-2xl border border-sand/80 bg-ivory">
                <SmartImage
                  src={INVITATION_CONFIG.media.ticketsPhotoSrc}
                  alt={`Boletos de cine para ${INVITATION_CONFIG.movieTitle}`}
                  fallbackType="tickets"
                  onClick={() => setZoomOpen(true)}
                  className="max-h-72 w-full cursor-zoom-in bg-white object-contain transition duration-300 group-hover:scale-[1.01]"
                />
                <button
                  type="button"
                  onClick={() => setZoomOpen(true)}
                  aria-label="Ampliar imagen de boletos"
                  className="absolute right-2.5 bottom-2.5 flex items-center gap-1 rounded-full bg-charcoal/70 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs"
                >
                  <ZoomIn className="h-3 w-3" />
                  Ver
                </button>
              </div>
              <p className="mt-2.5 text-center text-[11px] text-muted">
                {INVITATION_CONFIG.tickets.note}
              </p>
            </div>
          </div>

          {/* Botón continuar */}
          <motion.button
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={onContinue}
            className="mt-6 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-sage px-6 py-4 text-sm font-semibold text-white shadow-[0_10px_24px_-8px_rgba(107,142,120,0.7)] transition hover:bg-sage-dark"
          >
            <span>{INVITATION_CONFIG.tickets.continueButton}</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </motion.section>

      {/* Lightbox para ver el capture de los boletos en pantalla completa */}
      <AnimatePresence>
        {zoomOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal/85 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setZoomOpen(false)}
              aria-label="Cerrar vista ampliada"
              className="fixed top-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white"
            >
              <X className="h-5 w-5" />
            </button>
            <motion.div
              initial={{ scale: 0.92 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.92 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-2xl bg-ivory p-2"
            >
              <SmartImage
                src={INVITATION_CONFIG.media.ticketsPhotoSrc}
                alt={`Boletos de cine para ${INVITATION_CONFIG.movieTitle}`}
                fallbackType="tickets"
                className="max-h-[82dvh] w-full rounded-xl object-contain"
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
