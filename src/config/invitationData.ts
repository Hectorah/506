import type { FoodOption } from '../types/invitation';

/**
 * Configuración central de la invitación.
 * Puedes editar textos, opciones, carta o correo aquí sin tocar la lógica de los componentes.
 */
export const INVITATION_CONFIG = {
  senderName: 'Héctor',
  guestName: 'Kelly',

  // Datos de la cita
  dateDisplay: 'Sábado 02 de enero de 2027',
  timeDisplay: '5:00 PM',
  movieTitle: 'Doomsday',
  movieSubtitle: 'Función reservada para dos',

  // Rutas de archivos multimedia en /public
  media: {
    audioSrc: '/audio/Morat%20Ft.%20Juanes%20-%20506.mp3',
    audioTargetVolume: 0.3, // Volumen moderado (30%)
    funnyPhotoSrc: '/images/foto_graciosa.jpeg',
    ticketsPhotoSrc: '/images/entradas.png',
  },

  // Notificación automática por correo
  notification: {
    recipientEmail: 'hectorher149@gmail.com',
    /**
     * Opcional: si creas una Access Key gratuita en https://web3forms.com/
     * puedes colocarla en .env como VITE_WEB3FORMS_ACCESS_KEY=...
     * Si se deja vacío, la app enviará automáticamente vía FormSubmit AJAX directo a hectorher149@gmail.com.
     */
    web3formsAccessKey:
      (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY as string | undefined) ||
      '11670745-7242-46c7-95e9-9b7821c7af1a',
    /**
     * Opcional: número de WhatsApp en formato internacional sin "+" (ej: 584121234567).
     * Si lo defines en .env como VITE_WHATSAPP_NUMBER, se mostrará un botón discreto
     * al pie de la carta para que pueda escribirte directo si lo desea.
     */
    whatsappNumber: (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined) ?? '',
  },

  // Paso 0: Bienvenida interactiva con el corazón
  welcome: {
    tapsRequired: 5,
    hints: [
      'Toca el corazón varias veces para comenzar',
      'Sigue tocando suavemente...',
      'Un poquito más, ya casi se llena...',
      'Casi listo... uno más ✨',
      '¡Último toque!',
      'Abriendo tu invitación...',
    ],
  },

  // Paso 1: Identidad con botón evasivo
  identity: {
    greeting: 'Hola, soy Héctor…',
    question: '¿y tú eres?',
    blockedOption: 'Kelly',
    correctOption: 'El amor de su vida',
    dodgeMessages: [
      'Mmm... creo que ese botón no funciona 😌',
      'Buen intento, pero intenta con la otra opción 👀',
      'Nop, ese botón se resiste...',
      'Parece que el destino insiste en la otra respuesta ✨',
      'Jaja, ya sabes cuál tienes que presionar 😏',
    ],
  },

  // Paso 2: Foto graciosa + confirmación
  confirm: {
    question: '¿Segura que quieres salir con él?',
    photoCaption: 'Sí, este mismo sujeto 📸',
    yesLabel: 'Sí, obvio',
    noLabel: 'No',
    noResponses: [
      'Pues no se vale arrepentirse 😌',
      'Demasiado tarde, ya no hay devoluciones 😉',
      'El sistema no acepta un "no" por respuesta ✨',
      'Buen intento... pero igual nos vamos al cine 🎬',
    ],
  },

  // Paso 3: Boletos de cine
  tickets: {
    badge: 'Cita confirmada',
    headline: 'Okay, tienes una cita con él',
    note: 'Toca la imagen si quieres ver los detalles más de cerca',
    continueButton: 'Continuar',
  },

  // Paso 4: Plan post-cine
  afterPlan: {
    eyebrow: 'Ya va, espera un momento...',
    headline: 'Falta algo más',
    subtitle: 'No solo vamos al cine. Elige qué te provoca hacer después:',
    categories: [
      {
        id: 'comer' as const,
        title: 'Ir a comer algo rico',
        description: 'Elegir tu antojo favorito para seguir conversando',
        emoji: '🍽️',
      },
      {
        id: 'beber_bailar' as const,
        title: 'Beber algo y bailar',
        description: 'Unos tragos tranquilos, buena música y pasarla genial',
        emoji: '🥂',
      },
    ],
    foodOptions: [
      { id: 'hamburguesa', label: 'Hamburguesa', emoji: '🍔' },
      { id: 'arroz_chino', label: 'Arroz chino', emoji: '🥡' },
      { id: 'pasticho', label: 'Pasticho', emoji: '🍝' },
      { id: 'sushi', label: 'Sushi', emoji: '🍣' },
      { id: 'pollo', label: 'Pollo', emoji: '🍗' },
      { id: 'shawarma', label: 'Shawarma', emoji: '🌯' },
      { id: 'otro', label: 'Otra cosa...', emoji: '✨' },
    ] satisfies FoodOption[],
  },

  // Paso 5: Carta final (puedes editar cada párrafo a tu gusto antes de publicarla)
  letter: {
    envelopePrompt: 'Tienes una nota esperando',
    envelopeAction: 'Toca el sobre para abrirla',
    salutation: 'Para ti, Kelly:',
    paragraphs: [
      'A veces los tiempos no coinciden a la primera, y está bien. Lo bonito es cuando la vida vuelve a acomodar las cosas y te da la oportunidad de empezar bien, sin apuros y con las ganas correctas.',
      'Gracias por aceptar esta salida. Quise hacer algo pequeño pero especial porque, de verdad, no sé por qué pero pensé en los dos y desde hace mucho quería que saliéramos. Espero que la pasemos muy bien y puedas divertirte conmigo.',
      'No hay expectativas complicadas, solo ganas genuinas de pasarla increíble contigo y crear un muy buen recuerdo desde cero.',
    ],
    closing: 'Nos vemos el sábado 02 de enero a las 5:00 PM.',
    signature: 'Con cariño, Héctor',
  },
} as const;
