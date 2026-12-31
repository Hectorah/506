import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, ExternalLink, Mail, RefreshCw } from 'lucide-react';
import { INVITATION_CONFIG } from '../config/invitationData';
import {
  sendInvitationSummaryEmail,
  type NotificationResult,
} from '../services/notificationService';

/**
 * Herramienta privada para Héctor (accesible agregando ?qr=hector a la URL).
 * - Genera el código QR en alta resolución listo para descargar y enviar a Kelly.
 * - Incluye botón de prueba/activación directa del correo para verificar en 2 segundos.
 */
export function QRToolView() {
  const defaultUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

  const [targetUrl, setTargetUrl] = useState(defaultUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailResult, setEmailResult] = useState<NotificationResult | null>(null);

  useEffect(() => {
    if (!targetUrl.trim()) return;
    QRCode.toDataURL(targetUrl.trim(), {
      width: 900,
      margin: 2,
      color: {
        dark: '#2C2A29',
        light: '#FAF7F2',
      },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [targetUrl]);

  const handleTestEmail = async () => {
    setTestingEmail(true);
    setEmailResult(null);
    const result = await sendInvitationSummaryEmail({
      afterPlan: {
        category: 'comer',
        categoryLabel: 'Ir a comer algo rico',
        foodOption: 'sushi',
        foodLabel: 'Sushi (Prueba de Héctor)',
        extraNote: 'Correo de prueba desde el panel privado',
      },
      metrics: {
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        heartTaps: 5,
        kellyDodgeAttempts: 3,
        noButtonClicks: 1,
        stepDurationsSeconds: { 0: 4, 1: 6, 2: 5, 3: 8, 4: 10 },
        deviceInfo: navigator.userAgent,
      },
    });
    setEmailResult(result);
    setTestingEmail(false);
  };

  return (
    <main className="bg-editorial flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-10">
      <div className="glass-card w-full max-w-md rounded-3xl p-6 text-center space-y-6">
        <div>
          <span className="inline-block rounded-full bg-sage-light px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sage">
            Panel Privado · Héctor
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold text-charcoal">
            Código QR y prueba de correo
          </h1>
          <p className="mt-1 text-xs text-muted">
            Este QR apunta al enlace limpio que le enviarás a Kelly.
          </p>
        </div>

        <div className="text-left">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Enlace para Kelly
          </label>
          <input
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-xs text-charcoal focus:border-sage focus:outline-none"
          />
        </div>

        {qrDataUrl && (
          <div className="flex flex-col items-center">
            <div className="rounded-2xl border border-champagne/40 bg-ivory p-4 shadow-sm">
              <img
                src={qrDataUrl}
                alt="Código QR de la invitación"
                className="h-56 w-56 rounded-lg"
              />
              <p className="mt-2 font-serif text-lg italic text-charcoal">
                Escanea con sonido ✨
              </p>
            </div>

            <div className="mt-5 flex w-full flex-col gap-2.5">
              <a
                href={qrDataUrl}
                download="invitacion-506-qr.png"
                className="flex w-full items-center justify-center gap-2 rounded-2xl bg-sage px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-sage-dark"
              >
                <Download className="h-4 w-4" />
                <span>Descargar QR en alta calidad (PNG)</span>
              </a>

              <div className="grid grid-cols-2 gap-2">
                <a
                  href={defaultUrl}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-sand bg-white px-3 py-2.5 text-xs font-medium text-charcoal"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Ver invitación
                </a>
                <a
                  href={`${defaultUrl}?reset=hector`}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-sand bg-white px-3 py-2.5 text-xs font-medium text-charcoal"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Reiniciar prueba
                </a>
              </div>
            </div>
          </div>
        )}

        {/* Diagnóstico y prueba directa del correo */}
        <div className="rounded-2xl border border-sand bg-ivory/80 p-4 text-left space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-charcoal">
                Probar correo ({INVITATION_CONFIG.notification.recipientEmail})
              </p>
              <p className="text-[11px] text-muted">
                Envía una prueba ahora y mira la respuesta exacta del servicio.
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={testingEmail}
            onClick={handleTestEmail}
            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-sage/40 bg-sage-light/70 px-4 py-2.5 text-xs font-semibold text-sage transition hover:bg-sage-light disabled:opacity-60"
          >
            <Mail className="h-3.5 w-3.5" />
            <span>{testingEmail ? 'Enviando prueba...' : 'Enviar correo de prueba ahora'}</span>
          </button>

          {emailResult && (
            <div
              className={`rounded-xl p-3 text-xs leading-relaxed ${
                emailResult.ok
                  ? 'bg-sage-light text-sage-dark border border-sage/30'
                  : 'bg-cream text-charcoal border border-champagne/50'
              }`}
            >
              <p className="font-semibold">
                {emailResult.ok ? '✅ Enviado correctamente' : '⚠️ Respuesta del servicio'} (
                {emailResult.provider}):
              </p>
              <p className="mt-1 break-words">{emailResult.message}</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
