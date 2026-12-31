import { INVITATION_CONFIG } from '../config/invitationData';
import type { AfterPlanSelection } from '../types/invitation';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const candidate = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      currentLine = candidate;
    } else {
      if (currentLine) lines.push(currentLine);
      currentLine = word;
    }
  }
  if (currentLine) lines.push(currentLine);
  return lines;
}

function getAfterPlanLine(afterPlan?: AfterPlanSelection): string {
  if (!afterPlan) return 'Plan sorpresa después del cine';
  if (afterPlan.category === 'comer') {
    const food = afterPlan.customFoodText || afterPlan.foodLabel || 'Ir a comer';
    return `Ir a comer · ${food}`;
  }
  return 'Beber algo y bailar';
}

/**
 * Renderiza la carta completa como una postal editorial en PNG de alta resolución
 * para que Kelly pueda guardarla directamente en la galería de su teléfono.
 */
export async function downloadLetterAsImage(afterPlan?: AfterPlanSelection): Promise<void> {
  // Asegura que las tipografías web estén listas antes de dibujar en el canvas
  if (typeof document !== 'undefined' && 'fonts' in document) {
    await document.fonts.ready;
  }

  const width = 1080;
  const paddingX = 110;
  const contentWidth = width - paddingX * 2;
  const lineHeight = 46;

  // Medición previa para ajustar la altura dinámicamente al texto final de la carta
  const measureCanvas = document.createElement('canvas');
  const measureCtx = measureCanvas.getContext('2d');
  if (!measureCtx) return;

  measureCtx.font = '400 30px "Plus Jakarta Sans", sans-serif';
  const wrappedParagraphs = INVITATION_CONFIG.letter.paragraphs.map((p) =>
    wrapText(measureCtx, p, contentWidth),
  );
  const totalTextLines = wrappedParagraphs.reduce((sum, lines) => sum + lines.length, 0);
  const paragraphsGap = (wrappedParagraphs.length - 1) * 34;

  const height = Math.max(
    1380,
    340 + totalTextLines * lineHeight + paragraphsGap + 410,
  );

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Fondo crema editorial suave
  const bgGradient = ctx.createLinearGradient(0, 0, width, height);
  bgGradient.addColorStop(0, '#FFFDF9');
  bgGradient.addColorStop(0.55, '#FAF5EC');
  bgGradient.addColorStop(1, '#F3EAE0');
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, width, height);

  // Marco exterior doble en dorado champán
  ctx.strokeStyle = 'rgba(200, 169, 126, 0.48)';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 48, width - 96, height - 96);

  ctx.strokeStyle = 'rgba(200, 169, 126, 0.25)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(62, 62, width - 124, height - 124);

  // Pequeña etiqueta superior
  ctx.fillStyle = '#6B8E78';
  ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦  INVITACIÓN 506  ✦', width / 2, 138);

  // Saludo
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2C2A29';
  ctx.font = '600 56px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(INVITATION_CONFIG.letter.salutation, paddingX, 232);

  // Línea separadora
  ctx.strokeStyle = 'rgba(200, 169, 126, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(paddingX, 266);
  ctx.lineTo(width - paddingX, 266);
  ctx.stroke();

  // Párrafos de la carta
  ctx.fillStyle = 'rgba(44, 42, 41, 0.88)';
  ctx.font = '400 30px "Plus Jakarta Sans", sans-serif';
  let cursorY = 336;

  for (const lines of wrappedParagraphs) {
    for (const line of lines) {
      ctx.fillText(line, paddingX, cursorY);
      cursorY += lineHeight;
    }
    cursorY += 34;
  }

  // Separador inferior antes de firma
  cursorY += 10;
  ctx.strokeStyle = 'rgba(200, 169, 126, 0.38)';
  ctx.beginPath();
  ctx.moveTo(paddingX, cursorY);
  ctx.lineTo(width - paddingX, cursorY);
  ctx.stroke();

  // Cierre y firma
  cursorY += 56;
  ctx.fillStyle = '#6B8E78';
  ctx.font = '600 25px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(INVITATION_CONFIG.letter.closing, paddingX, cursorY);

  cursorY += 66;
  ctx.fillStyle = '#2C2A29';
  ctx.font = 'italic 600 50px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(INVITATION_CONFIG.letter.signature, paddingX, cursorY);

  // Tarjeta inferior de recuerdo con los datos de la cita
  const boxY = height - 235;
  const boxHeight = 132;
  ctx.fillStyle = 'rgba(255, 253, 249, 0.85)';
  ctx.fillRect(paddingX, boxY, contentWidth, boxHeight);
  ctx.strokeStyle = 'rgba(107, 142, 120, 0.3)';
  ctx.lineWidth = 2;
  ctx.strokeRect(paddingX, boxY, contentWidth, boxHeight);

  ctx.fillStyle = '#6B8E78';
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('NUESTRA CITA', paddingX + 30, boxY + 42);

  ctx.fillStyle = '#2C2A29';
  ctx.font = '500 23px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${INVITATION_CONFIG.movieTitle} · ${INVITATION_CONFIG.dateDisplay} · ${INVITATION_CONFIG.timeDisplay}`,
    paddingX + 30,
    boxY + 78,
  );
  ctx.fillStyle = '#6E6A66';
  ctx.font = '400 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Después: ${getAfterPlanLine(afterPlan)}`, paddingX + 30, boxY + 110);

  // Descarga limpia como PNG
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = 'carta-de-hector.png';
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
