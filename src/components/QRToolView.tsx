import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, ExternalLink, RefreshCw } from 'lucide-react';

/**
 * Herramienta privada para Héctor (accesible agregando ?qr=hector a la URL).
 * Genera el código QR en alta resolución listo para descargar y enviar a Kelly.
 */
export function QRToolView() {
  const defaultUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}`
      : '';

  const [targetUrl, setTargetUrl] = useState(defaultUrl);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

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

  return (
    <main className="bg-editorial flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-10">
      <div className="glass-card w-full max-w-md rounded-3xl p-6 text-center">
        <span className="inline-block rounded-full bg-sage-light px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-sage">
          Modo Privado · Generador QR
        </span>
        <h1 className="mt-3 font-serif text-3xl font-semibold text-charcoal">
          Código QR para tu invitación
        </h1>
        <p className="mt-1 text-xs text-muted">
          Una vez desplegada en Vercel, abre este mismo enlace con <code>?qr=hector</code> o
          pega tu URL abajo para descargar el QR.
        </p>

        <div className="mt-5 text-left">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-muted">
            Enlace de la invitación
          </label>
          <input
            type="url"
            value={targetUrl}
            onChange={(e) => setTargetUrl(e.target.value)}
            className="mt-1.5 w-full rounded-xl border border-sand bg-white px-3.5 py-2.5 text-xs text-charcoal focus:border-sage focus:outline-none"
          />
        </div>

        {qrDataUrl && (
          <div className="mt-6 flex flex-col items-center">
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
      </div>
    </main>
  );
}
