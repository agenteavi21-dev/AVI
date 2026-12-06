# Project memory

## Product intent & audience

- **AVI**: asistente personal multi-IA inspirado en JARVIS (Iron Man), en español; web adaptable con prioridad móvil (Android).
- **Multi-proveedor**: Google Gemini, Groq, OpenRouter y Cloudflare Workers AI; solo modelos gratuitos (nunca de pago). Espacios reservados para futuros OpenAI, Grok y Claude.
- Regla fuerte: no simular respuestas ni fingir conexión con una IA; AVI responde con aviso honesto si algo no está conectado o falla.
- App no publicada por decisión del usuario; todo en modo local.

## Brand personality & voice

- Tono elegante y futurista estilo JARVIS: servicial, preciso, **honesto** (declara fallos, límites alcanzados y proveedores sin clave).
- UI y respuestas en español.

## Visual design & UX direction

- Futurista: fondo negro/azul oscuro, holografía cyan, rejilla sutil, animaciones suaves.
- Núcleo central animado ("cerebro") con respiración/rotación/haz de escaneo; estados: En línea / Escuchando / Procesando.
- Chat: burbujas usuario derecha, AVI izquierda, con hora; indicador exacto "AVI está pensando...".
- Menú lateral (arriba izquierda) con estado del sistema y borrar historial; micrófono con anillos pulsantes.
- **Selector visual de proveedores** como panel desplegable holográfico sobre el cuadro de texto, con modelos gratuitos por proveedor (Llama 3.3, Gemini 2.0 Flash, DeepSeek V3, etc.); proveedor activo visible en barra superior; avisos de cambio/fallo de proveedor en barra inferior. Optimizado táctil/Android.
- Móvil primero: altura completa, controles táctiles grandes.
- Mantener el diseño existente de AVI ante nuevas funciones (decisión del usuario al integrar Gemini).

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind, lucide-react; sin paquetes extra de UI/iconos (según `.bolt/prompt`); alias `@/`.
- **Edge Function `avi-chat` desplegada** como gateway único de IA: llama a la API real de Gemini (Gemini 2.0 Flash, 2.0 Flash Lite, 1.5 Flash) con historial reciente; catálogo de modelos duplicado dentro de la función (autónoma, sin código compartido). Estructura preparada para los demás proveedores Multi-IA.
- **Claves solo en secretos del servidor**: GEMINI_API_KEY, GROQ_API_KEY, OPENROUTER_API_KEY, CLOUDFLARE_API_TOKEN + CLOUDFLARE_ACCOUNT_ID. Nunca al navegador ni en código. Proveedores se activan solos al añadir su clave; hasta entonces AVI indica cuál falta.
- **Failover automático**: si un proveedor falla o agota su límite gratuito, se cambia al siguiente disponible avisando al usuario.
- **BD revisada antes de tocarla**: solo existe la tabla `conversations`, correcta y sin duplicados; no se hicieron cambios en la base de datos.
- Supabase persiste historial de conversaciones; voz por entrada con Web Speech API nativa en español, sin librerías.

## Open questions & assumptions

- **GEMINI_API_KEY aún no está configurada en los secretos** (solo los de Supabase por defecto); hasta añadirla, AVI avisará honestamente que Gemini no tiene clave. Pendiente de acción del usuario.
- ¿Autenticación / historial multiusuario o por dispositivo?
- ¿Voz de salida (TTS) además del reconocimiento de entrada?
- Suposición: Web Speech API basta; algunos Android podrían requerir alternativa nativa.