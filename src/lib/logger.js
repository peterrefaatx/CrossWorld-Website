const SENSITIVE_KEY_RE = /password|token|authorization|secret|jwt|cookie|apiKey/i;

function sanitizeArg(arg) {
  if (arg === null || arg === undefined || typeof arg !== "object") return arg;
  if (arg instanceof Error) {
    return { name: arg.name, message: arg.message };
  }
  try {
    return JSON.parse(
      JSON.stringify(arg, (k, v) => (SENSITIVE_KEY_RE.test(k) ? "[REDACTED]" : v))
    );
  } catch {
    return "[Unserializable Object]";
  }
}

export const logger = {
  error(message, ...args) {
    console.error(message, ...args.map(sanitizeArg));
  },
  warn(message, ...args) {
    console.warn(message, ...args.map(sanitizeArg));
  },
  info(message, ...args) {
    if (import.meta.env.DEV) {
      console.info(message, ...args.map(sanitizeArg));
    }
  },
  debug(message, ...args) {
    if (import.meta.env.DEV) {
      console.debug(message, ...args.map(sanitizeArg));
    }
  },
};
