import { useState } from 'react';
import { Camera, Ticket } from 'lucide-react';

interface SmartImageProps {
  src: string;
  alt: string;
  fallbackType: 'photo' | 'tickets';
  className?: string;
  onClick?: () => void;
}

/**
 * Muestra la imagen real si existe en /public/images/,
 * y ofrece un placeholder editorial limpio mientras colocas tus archivos finales.
 */
export function SmartImage({
  src,
  alt,
  fallbackType,
  className = '',
  onClick,
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    const isTicket = fallbackType === 'tickets';
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-champagne/60 bg-cream/70 px-6 py-10 text-center ${className}`}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-ivory text-sage shadow-xs">
          {isTicket ? <Ticket className="h-6 w-6" /> : <Camera className="h-6 w-6" />}
        </div>
        <div className="space-y-1">
          <p className="text-sm font-semibold text-charcoal">
            {isTicket ? 'Aquí van los boletos de Doomsday' : 'Aquí va tu foto graciosa'}
          </p>
          <p className="text-xs text-muted">
            Coloca tu imagen en <code className="rounded bg-sand/70 px-1.5 py-0.5 text-[11px]">public{src}</code>
          </p>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onClick={onClick}
      onError={() => setHasError(true)}
      className={className}
      loading="eager"
    />
  );
}
