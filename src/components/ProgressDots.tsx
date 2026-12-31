import type { StepId } from '../types/invitation';

interface ProgressDotsProps {
  currentStep: StepId;
}

const VISIBLE_STEPS: StepId[] = [1, 2, 3, 4];

export function ProgressDots({ currentStep }: ProgressDotsProps) {
  if (currentStep === 0 || currentStep === 5) return null;

  return (
    <div
      aria-label="Progreso de la invitación"
      className="fixed top-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2"
    >
      {VISIBLE_STEPS.map((stepNum) => {
        const isActive = stepNum === currentStep;
        const isDone = stepNum < currentStep;
        return (
          <span
            key={stepNum}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              isActive
                ? 'w-6 bg-sage'
                : isDone
                  ? 'w-2 bg-sage/45'
                  : 'w-2 bg-champagne/40'
            }`}
          />
        );
      })}
    </div>
  );
}
