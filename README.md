# Invitación Interactiva "506" — Héctor & Kelly

Aplicación web *Mobile-First* pensada para abrirse desde Android vía WhatsApp o Código QR.

## 1. Coloca tus archivos multimedia

Antes de publicar la versión final, agrega estos 3 archivos con el nombre exacto:

- `public/audio/506.mp3` — Canción **"506 - Morat"** (sonará en volumen moderado desde el primer toque al corazón).
- `public/images/hector-graciosa.jpg` — Tu foto graciosa.
- `public/images/boletos-doomsday.jpg` — Capture de los boletos de **Doomsday**.

Si quieres editar la carta, las frases o los planes, todo está centralizado en `src/config/invitationData.ts`.

## 2. Cómo recibir sus respuestas en `hectorher149@gmail.com`

La app ya viene configurada para enviar un resumen automático (plan elegido, nota adicional, cuántas veces intentó tocar "Kelly", cuántas veces tocó "No", tiempo total, etc.) a **`hectorher149@gmail.com`**.

Tienes **dos formas** de activarlo:

- **Opción A (Más rápida — FormSubmit, sin código ni claves):**
  1. Cuando publiques en Vercel, haz una prueba completa tú mismo desde tu celular o PC.
  2. Al llegar a la carta, te llegará un único correo de **FormSubmit** a `hectorher149@gmail.com` pidiendo confirmar que eres dueño del correo.
  3. Haz clic en **Activate Form** una sola vez. A partir de ahí, todos los envíos llegarán directo a tu bandeja.
- **Opción B (Web3Forms — sin correo de confirmación):**
  1. Entra a [https://web3forms.com/](https://web3forms.com/), escribe `hectorher149@gmail.com` y obtén tu *Access Key* gratis.
  2. En Vercel (Settings → Environment Variables), agrega `VITE_WEB3FORMS_ACCESS_KEY` con esa clave y redespliega.

## 3. Comandos locales

```bash
npm install
npm run dev     # Probar en local (agrega --host para abrirlo desde tu celular en el mismo Wi-Fi)
npm run build   # Compilar para producción
```

## 4. Trucos ocultos solo para ti

- **Reiniciar tus pruebas:** Como al finalizar se bloquea el regreso, si quieres volver a verla desde el inicio abre la URL con `?reset=hector` al final (ej. `https://tu-app.vercel.app/?reset=hector`).
- **Generar el Código QR en alta calidad:** Una vez publicada en Vercel, abre `https://tu-app.vercel.app/?qr=hector` y podrás descargar el QR en PNG listo para enviárselo o imprimirlo.
