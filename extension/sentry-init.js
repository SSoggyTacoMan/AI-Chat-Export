(function initSentry() {
  const SentryGlobal = globalThis.Sentry;
  const config = globalThis.AI_CHAT_EXPORT_SENTRY || {};
  if (!SentryGlobal || typeof SentryGlobal.init !== 'function' || !config.dsn) return;

  let release;
  try {
    release = `ai-chat-export@${chrome.runtime.getManifest().version}`;
  } catch (_) {
    release = 'ai-chat-export@1.5.0';
  }
  const integrations =
    typeof SentryGlobal.browserTracingIntegration === 'function'
      ? [SentryGlobal.browserTracingIntegration()]
      : [];

  SentryGlobal.init({
    dsn: config.dsn,
    environment: config.environment || 'production',
    release: config.release || release,
    tracesSampleRate:
      typeof config.tracesSampleRate === 'number' ? config.tracesSampleRate : 0.1,
    integrations,
    dataCollection: { userInfo: false },
  });
})();
