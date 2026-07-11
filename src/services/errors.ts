// Maps raw Supabase/Postgres errors to short, friendly, user-facing copy.
// Raw error messages/codes are never shown directly in the UI.

export class ServiceError extends Error {
  constructor(message: string, public cause?: unknown) {
    super(message);
    this.name = "ServiceError";
  }
}

interface PostgrestLikeError {
  code?: string;
  message?: string;
}

export function toFriendlyMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  const err = error as PostgrestLikeError | undefined;

  if (!err) return fallback;

  switch (err.code) {
    case "23505":
      return "That already exists.";
    case "23503":
      return "That item no longer exists.";
    case "42501":
      return "You don't have permission to do that.";
    case "PGRST301":
    case "401":
      return "Your session expired. Please log in again.";
  }

  if (typeof err.message === "string") {
    if (err.message.toLowerCase().includes("failed to fetch")) {
      return "You appear to be offline. Check your connection and try again.";
    }
    if (err.message.toLowerCase().includes("invalid login credentials")) {
      return "Incorrect email or password.";
    }
    if (err.message.toLowerCase().includes("email not confirmed")) {
      return "Please confirm your email before logging in.";
    }
    if (err.message.toLowerCase().includes("user already registered")) {
      return "An account with that email already exists.";
    }
    if (err.message.toLowerCase().includes("password should be at least")) {
      return "Password must be at least 6 characters.";
    }
  }

  return fallback;
}

export function wrapError(error: unknown, fallback?: string): ServiceError {
  return new ServiceError(toFriendlyMessage(error, fallback), error);
}
