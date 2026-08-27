import type { ApiError, QueryValue, RequestOptions } from './types.ts';

const API_BASE = '/api';

export function buildQuery(params: Readonly<Record<string, QueryValue>>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value));
    }
  }
  const string = query.toString();
  return string ? `?${string}` : '';
}

function messageFrom(payload: unknown, status: number): string {
  if (typeof payload === 'object' && payload !== null && 'error' in payload) {
    const { error } = payload;
    if (typeof error === 'string') return error;
  }
  return `Request failed (${String(status)})`;
}

function detailsFrom(payload: unknown): unknown {
  if (typeof payload === 'object' && payload !== null && 'details' in payload) {
    return payload.details;
  }
  return undefined;
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal } = options;

  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'content-type': 'application/json' }),
      ...(token === undefined ? {} : { authorization: `Bearer ${token}` }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal,
  });

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const error = new Error(messageFrom(payload, response.status)) as ApiError;
    error.status = response.status;
    error.details = detailsFrom(payload);
    throw error;
  }

  return payload as T;
}
