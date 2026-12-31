import { INVITATION_CONFIG } from '../config/invitationData';
import type { AfterPlanSelection, TelemetryMetrics } from '../types/invitation';

interface NotificationPayload {
  afterPlan: AfterPlanSelection;
  metrics: TelemetryMetrics;
}

function formatPlanSummary(afterPlan: AfterPlanSelection): string {
  if (afterPlan.category === 'comer') {
    if (afterPlan.foodOption === 'otro' && afterPlan.customFoodText?.trim()) {
      return `Ir a comer → ${afterPlan.customFoodText.trim()}`;
    }
    return `Ir a comer → ${afterPlan.foodLabel ?? 'Sin especificar'}`;
  }
  return 'Beber algo y bailar';
}

function formatLocalDateTime(iso?: string): string {
  if (!iso) return 'No disponible';
  try {
    return new Date(iso).toLocaleString('es-VE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
  } catch {
    return iso;
  }
}

/**
 * Envía el resumen completo de las respuestas e interacciones de Kelly al correo de Héctor.
 * - Si está configurada VITE_WEB3FORMS_ACCESS_KEY, utiliza Web3Forms.
 * - Por defecto (zero-config), utiliza FormSubmit AJAX directo a hectorher149@gmail.com.
 */
export async function sendInvitationSummaryEmail({
  afterPlan,
  metrics,
}: NotificationPayload): Promise<boolean> {
  const { recipientEmail, web3formsAccessKey } = INVITATION_CONFIG.notification;
  const planSummary = formatPlanSummary(afterPlan);
  const totalSeconds = Object.values(metrics.stepDurationsSeconds).reduce(
    (acc, sec) => acc + sec,
    0,
  );

  const reportFields = {
    Cita: `${INVITATION_CONFIG.movieTitle} — ${INVITATION_CONFIG.dateDisplay}, ${INVITATION_CONFIG.timeDisplay}`,
    'Plan elegido post-cine': planSummary,
    'Nota adicional de Kelly': afterPlan.extraNote?.trim() || 'Ninguna',
    'Intentos de presionar "Kelly"': `${metrics.kellyDodgeAttempts} veces`,
    'Intentos de presionar "No"': `${metrics.noButtonClicks} veces`,
    'Toques en el corazón inicial': `${metrics.heartTaps} toques`,
    'Tiempo total interactuando': `${totalSeconds} segundos`,
    'Inicio de la invitación': formatLocalDateTime(metrics.startedAt),
    'Finalización': formatLocalDateTime(metrics.completedAt),
    'Dispositivo': metrics.deviceInfo,
  };

  try {
    if (web3formsAccessKey.trim().length > 0) {
      const response = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: web3formsAccessKey.trim(),
          subject: `✨ Kelly completó tu invitación 506 (${planSummary})`,
          from_name: 'Invitación 506',
          ...reportFields,
        }),
      });
      return response.ok;
    }

    // Fallback directo al correo vía FormSubmit AJAX (sin backend)
    const response = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          _subject: `✨ Kelly completó tu invitación 506 (${planSummary})`,
          _template: 'table',
          _captcha: 'false',
          ...reportFields,
        }),
      },
    );

    return response.ok;
  } catch {
    return false;
  }
}

export function buildWhatsappConfirmUrl(afterPlan?: AfterPlanSelection): string | null {
  const cleanPhone = INVITATION_CONFIG.notification.whatsappNumber.replace(/\D/g, '');
  if (!cleanPhone) return null;

  const planText = afterPlan ? formatPlanSummary(afterPlan) : 'nuestro plan';
  const extra = afterPlan?.extraNote?.trim() ? ` (${afterPlan.extraNote.trim()})` : '';
  const text = `¡Acabo de abrir tu invitación! Nos vemos el sábado 02 de enero a las 5:00 PM para Doomsday 🎬✨ Y después elegí: ${planText}${extra}.`;

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}
