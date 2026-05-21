/**
 * Standard error envelope per AR-9.
 */

export interface ErrorEnvelope {
  error: {
    code: string;
    message: string;
    field?: string;
  };
}

export function errorEnvelope(code: string, message: string, field?: string): ErrorEnvelope {
  const envelope: ErrorEnvelope = { error: { code, message } };
  if (field !== undefined) envelope.error.field = field;
  return envelope;
}
