// Public client-side Sentry DSN for the AI-Chat-Export extension project.
// DSNs are safe to ship in client code; override the environment locally if
// you need to separate dev events from production ones.
globalThis.AI_CHAT_EXPORT_SENTRY = {
  dsn: 'https://4a4565ab7b5ebc2eb37dacf9d61dfe69@o4512544192856064.ingest.de.sentry.io/4512621609287760',
  environment: 'production',
  tracesSampleRate: 0.1,
};
