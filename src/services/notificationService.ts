import { INVITATION_CONFIG } from '../config/invitationData';
import type { AfterPlanSelection, TelemetryMetrics } from '../types/invitation';

interface NotificationPayload {
  afterPlan: AfterPlanSelection;
  metrics: TelemetryMetrics;
}

export interface NotificationResult {
  ok: boolean;
  provider: 'web3forms' | 'formsubmit';
  message: string;
}

function formatPlanSummary(afterPlan: AfterPlanSelection): string {
  if (afterPlan.category === 'comer') {
    if (afterPlan.foodOption === 'otro' && afterPlan.customFoodText?.trim()) {
      return `Ir a comer -> ${afterPlan.customFoodText.trim()}`;
    }
    return `Ir a comer -> ${afterPlan.foodLabel ?? 'Sin especificar'}`;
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
 * - Si está configurada VITE_WEB3FORMS_ACCESS_KEY, utiliza Web3Forms (100% directo).
 * - Por defecto, utiliza FormSubmit AJAX directo a hectorher149@gmail.com (sin codificar el "@").
 */
export async function sendInvitationSummaryEmail({
  afterPlan,
  metrics,
}: NotificationPayload): Promise<NotificationResult> {
  const { recipientEmail, web3formsAccessKey } = INVITATION_CONFIG.notification;
  const planSummary = formatPlanSummary(afterPlan);
  const totalSeconds = Object.values(metrics.stepDurationsSeconds).reduce(
    (acc, sec) => acc + sec,
    0,
  );

  // Claves limpias sin comillas ni caracteres especiales para compatibilidad total
  const reportFields = {
    Cita: `${INVITATION_CONFIG.movieTitle} - ${INVITATION_CONFIG.dateDisplay}, ${INVITATION_CONFIG.timeDisplay}`,
    Plan_elegido_post_cine: planSummary,
    Nota_adicional_de_Kelly: afterPlan.extraNote?.trim() || 'Ninguna',
    Intentos_de_presionar_Kelly: `${metrics.kellyDodgeAttempts} veces`,
    Intentos_de_presionar_No: `${metrics.noButtonClicks} veces`,
    Toques_en_el_corazon: `${metrics.heartTaps} toques`,
    Tiempo_total: `${totalSeconds} segundos`,
    Inicio: formatLocalDateTime(metrics.startedAt),
    Finalizacion: formatLocalDateTime(metrics.completedAt),
    Dispositivo: metrics.deviceInfo,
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
          subject: `Kelly completo tu invitacion 506 (${planSummary})`,
          from_name: 'Invitacion 506',
          ...reportFields,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        success?: boolean;
        message?: string;
      };
      return {
        ok: response.ok && Boolean(data.success),
        provider: 'web3forms',
        message: data.message ?? (response.ok ? 'Enviado con Web3Forms' : `HTTP ${response.status}`),
      };
    }

    // IMPORTANTE: FormSubmit requiere el "@" literal en la URL (no encodeURIComponent)
    const response = await fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: `Kelly completo tu invitacion 506 (${planSummary})`,
        _template: 'table',
        _captcha: 'false',
        ...reportFields,
      }),
    });

    const data = (await response.json().catch(() => ({}))) as {
      success?: boolean | string;
      message?: string;
    };

    const isSuccess =
      response.ok && (data.success === true || data.success === 'true');

    return {
      ok: isSuccess,
      provider: 'formsubmit',
      message:
        data.message ??
        (isSuccess ? 'Correo enviado correctamente.' : `Respuesta HTTP ${response.status}`),
    };
  } catch (err) {
    return {
      ok: false,
      provider: web3formsAccessKey.trim().length > 0 ? 'web3forms' : 'formsubmit',
      message: err instanceof Error ? err.message : 'Error de red al enviar correo',
    };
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
