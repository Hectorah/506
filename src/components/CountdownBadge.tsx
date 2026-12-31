import { useEffect, useState } from 'react';

interface CountdownBadgeProps {
  /** Fecha objetivo en formato ISO con zona horaria (ej. 2027-01-02T17:00:00-04:00) */
  targetIso?: string;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
}

// Sábado 02 de enero de 2027 a las 5:00 PM hora Venezuela (UTC-4)
const DEFAULT_TARGET_ISO = '2027-01-02T17:00:00-04:00';

function computeTimeLeft(targetMs: number): TimeLeft {
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isReached: true };
  }

  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds, isReached: false };
}

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export function CountdownBadge({ targetIso = DEFAULT_TARGET_ISO }: CountdownBadgeProps) {
  const targetMs = new Date(targetIso).getTime();
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => computeTimeLeft(targetMs));

  useEffect(() => {
    const interval = window.setInterval(() => {
      setTimeLeft(computeTimeLeft(targetMs));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [targetMs]);

  if (timeLeft.isReached) {
    return (
      <div className="rounded-2xl bg-sage-light/80 px-4 py-2.5 text-center text-xs font-semibold text-sage border border-sage/20">
        ¡Llegó el momento de nuestra cita! ✨
      </div>
    );
  }

  const units = [
    { label: 'Días', value: pad(timeLeft.days) },
    { label: 'Horas', value: pad(timeLeft.hours) },
    { label: 'Min', value: pad(timeLeft.minutes) },
    { label: 'Seg', value: pad(timeLeft.seconds) },
  ];

  return (
    <div className="rounded-2xl bg-ivory/90 px-3 py-3 border border-sand/80">
      <p className="text-center text-[10px] font-semibold uppercase tracking-[0.2em] text-muted mb-2">
        Cuenta regresiva
      </p>
      <div className="grid grid-cols-4 gap-1.5">
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex flex-col items-center justify-center rounded-xl bg-white/95 py-2 border border-champagne/25 shadow-2xs"
          >
            <span className="font-serif text-xl font-bold leading-none text-charcoal tabular-nums">
              {unit.value}
            </span>
            <span className="mt-1 text-[10px] font-medium text-muted">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
