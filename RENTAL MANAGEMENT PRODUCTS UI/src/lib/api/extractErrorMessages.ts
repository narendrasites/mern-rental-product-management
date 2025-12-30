// src/lib/api/extractErrorMessages.ts

export const extractErrorMessages = (err: any): string[] => {
  const res = err?.response;
  const data = res?.data;

  // Network error: no response but request was made
  if (!res && err?.request) {
    return ['No internet connection.'];
  }

  // Server returned HTML error page fallback
  if (typeof data === 'string' && data.startsWith('<!DOCTYPE html>')) {
    return ['Server error. Please try again later.'];
  }

  // Backend sent a string message
  if (typeof data?.message === 'string') {
    return [data.message];
  }

  // Backend sent an array of messages
  if (Array.isArray(data?.message)) {
    return data.message;
  }

  // Backend sent object with field messages, e.g. { email: ["Invalid"], ... }
  if (typeof data?.message === 'object' && data?.message !== null) {
    return Object.values(data.message).flat().map(String);
  }

  // Laravel style errors object
  if (typeof data?.errors === 'object' && data?.errors !== null) {
    return Object.values(data.errors).flat().map(String);
  }

  // Fallback: if error has a meaningful message and it's not a generic network error
  if (typeof err?.message === 'string' && err.message.toLowerCase() !== 'network error') {
    return [err.message];
  }

  // Default fallback
  return ['An unknown error occurred.'];
};
