// src/lib/api/handleApiError.ts
import { toast } from 'sonner';
import { extractErrorMessages } from './extractErrorMessages';

export const handleApiError = (err: any) => {
  const messages = extractErrorMessages(err);
  const show = (msg: string) => toast.error(msg, { duration: 4000 });

  if (messages.length > 0) {
    messages.forEach(show);
  }

};
