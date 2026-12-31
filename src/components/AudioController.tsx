import { Volume2, VolumeX } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AudioControllerProps {
  visible: boolean;
  isMuted: boolean;
  isPlaying: boolean;
  audioError: boolean;
  onToggleMute: () => void;
}

export function AudioController({
  visible,
  isMuted,
  isPlaying,
  audioError,
  onToggleMute,
}: AudioControllerProps) {
  if (audioError) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          onClick={onToggleMute}
          aria-label={isMuted ? 'Activar música' : 'Silenciar música'}
          className="glass-card fixed top-4 right-4 z-40 flex items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium text-charcoal/80 transition active:scale-95"
        >
          {isMuted || !isPlaying ? (
            <VolumeX className="h-3.5 w-3.5 text-muted" />
          ) : (
            <Volume2 className="h-3.5 w-3.5 text-sage" />
          )}
          <span className="tracking-wide">506</span>
          {!isMuted && isPlaying && (
            <span className="flex items-end gap-0.5 h-3">
              <motion.span
                className="w-0.5 rounded-full bg-sage"
                animate={{ height: ['35%', '100%', '45%'] }}
                transition={{ duration: 0.9, repeat: Infinity, ease: 'easeInOut' }}
              />
              <motion.span
                className="w-0.5 rounded-full bg-sage"
                animate={{ height: ['80%', '30%', '95%'] }}
                transition={{ duration: 0.75, repeat: Infinity, ease: 'easeInOut', delay: 0.15 }}
              />
              <motion.span
                className="w-0.5 rounded-full bg-sage"
                animate={{ height: ['45%', '85%', '35%'] }}
                transition={{ duration: 1.05, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
              />
            </span>
          )}
        </motion.button>
      )}
    </AnimatePresence>
  );
}
