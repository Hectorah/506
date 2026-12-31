import { INVITATION_CONFIG } from '../config/invitationData';
import type { AfterPlanSelection } from '../types/invitation';

/**
 * Construye un enlace directo de Google Calendar para guardar la cita en Android
 * con un solo toque, incluyendo el plan post-cine elegido por Kelly.
 */
export function buildGoogleCalendarUrl(afterPlan?: AfterPlanSelection): string {
  const title = `Cita con ${INVITATION_CONFIG.senderName} · Cine (${INVITATION_CONFIG.movieTitle})`;

  // Sábado 02 de enero de 2027, 5:00 PM a 9:00 PM hora Venezuela (UTC-4)
  // Convertido a UTC: 2027-01-02 21:00Z hasta 2027-01-03 01:00Z
  const dates = '20270102T210000Z/20270103T010000Z';

  let planLine = 'Plan especial después del cine';
  if (afterPlan) {
    if (afterPlan.category === 'comer') {
      const food = afterPlan.customFoodText || afterPlan.foodLabel || 'Comida rica';
      planLine = `Ir a comer (${food})`;
    } else {
      planLine = 'Beber algo y bailar';
    }
  }

  const extra = afterPlan?.extraNote?.trim()
    ? `\nNota: ${afterPlan.extraNote.trim()}`
    : '';

  const details = `Cine: ${INVITATION_CONFIG.movieTitle} (${INVITATION_CONFIG.dateDisplay} · ${INVITATION_CONFIG.timeDisplay})\nDespués del cine: ${planLine}${extra}\n\nInvitación 506 ✨`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates,
    details,
    ctz: 'America/Caracas',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
