import { useCallback, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import { useBackgroundAudio } from './hooks/useBackgroundAudio';
import { useInvitationState } from './hooks/useInvitationState';
import { useTelemetryTracker } from './hooks/useTelemetryTracker';
import { sendInvitationSummaryEmail } from './services/notificationService';
import { AudioController } from './components/AudioController';
import { ProgressDots } from './components/ProgressDots';
import { QRToolView } from './components/QRToolView';
import { Step0Welcome } from './steps/Step0Welcome';
import { Step1Identity } from './steps/Step1Identity';
import { Step2Confirm } from './steps/Step2Confirm';
import { Step3Tickets } from './steps/Step3Tickets';
import { Step4AfterPlan } from './steps/Step4AfterPlan';
import { Step5FinalLetter } from './steps/Step5FinalLetter';

function isQrMode(): boolean {
  if (typeof window === 'undefined') return false;
  return new URLSearchParams(window.location.search).get('qr') === 'hector';
}

export function App() {
  if (isQrMode()) {
    return <QRToolView />;
  }

  return <InvitationExperience />;
}

function InvitationExperience() {
  const {
    step,
    persisted,
    goToNextStep,
    saveAfterPlanAndProceed,
    markLetterOpened,
    markLetterClosed,
    markNotificationSent,
  } = useInvitationState();

  const { isPlaying, isMuted, hasStarted, audioError, startAudio, toggleMute, fadeOutAudio } =
    useBackgroundAudio();

  const { recordHeartTap, recordKellyDodge, recordNoClick, getSnapshot } =
    useTelemetryTracker(step);

  const sendingRef = useRef(false);

  const handleTriggerNotification = useCallback(() => {
    if (persisted.notificationSent || sendingRef.current || !persisted.afterPlan) {
      return;
    }

    sendingRef.current = true;
    const metrics = getSnapshot();

    sendInvitationSummaryEmail({
      afterPlan: persisted.afterPlan,
      metrics,
    })
      .then((result) => {
        if (result.ok) {
          markNotificationSent();
        }
      })
      .finally(() => {
        sendingRef.current = false;
      });
  }, [getSnapshot, markNotificationSent, persisted.afterPlan, persisted.notificationSent]);

  return (
    <main className="bg-editorial relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-x-hidden">
      {/* Control discreto de música de fondo */}
      <AudioController
        visible={(hasStarted || step > 0) && !persisted.letterClosed}
        isMuted={isMuted}
        isPlaying={isPlaying}
        audioError={audioError}
        onToggleMute={toggleMute}
      />

      {/* Indicador sutil de avance en pasos 1..4 */}
      <ProgressDots currentStep={step} />

      <AnimatePresence mode="wait">
        {step === 0 && (
          <Step0Welcome
            onFirstInteraction={startAudio}
            onHeartTap={recordHeartTap}
            onComplete={() => goToNextStep(1)}
          />
        )}

        {step === 1 && (
          <Step1Identity
            onKellyDodge={recordKellyDodge}
            onContinue={() => goToNextStep(2)}
          />
        )}

        {step === 2 && (
          <Step2Confirm
            onNoClick={recordNoClick}
            onYesClick={() => goToNextStep(3)}
          />
        )}

        {step === 3 && <Step3Tickets onContinue={() => goToNextStep(4)} />}

        {step === 4 && (
          <Step4AfterPlan
            onConfirmPlan={(selection) => {
              saveAfterPlanAndProceed(selection);
            }}
          />
        )}

        {step === 5 && (
          <Step5FinalLetter
            letterOpened={persisted.letterOpened}
            letterClosed={persisted.letterClosed}
            afterPlan={persisted.afterPlan}
            onEnsureAudio={startAudio}
            onOpenLetter={markLetterOpened}
            onCloseLetter={markLetterClosed}
            onFadeOutAudio={fadeOutAudio}
            onTriggerNotification={handleTriggerNotification}
          />
        )}
      </AnimatePresence>
    </main>
  );
}

export default App;
