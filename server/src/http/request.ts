import type { Request } from 'express';
import { badRequest } from './errors.ts';
import { isValidDateString } from '../utils/dates.ts';
import type { IsoDate } from '../types.ts';

export function queryString(req: Request, key: string): string | undefined {
  const value = req.query[key];
  return typeof value === 'string' && value !== '' ? value : undefined;
}

export function queryDate(req: Request, key: string): IsoDate | undefined {
  const value = queryString(req, key);
  if (value === undefined) return undefined;
  if (!isValidDateString(value)) throw badRequest(`${key} must be a YYYY-MM-DD date`);
  return value;
}

export function routeParam(req: Request, key: string): string {
  const value = req.params[key];
  if (typeof value !== 'string') throw new Error(`route param ":${key}" is missing`);
  return value;
}

export function body(req: Request): unknown {
  return req.body;
}

export function prop(source: unknown, key: string): unknown {
  if (typeof source === 'object' && source !== null && key in source) {
    return (source as Record<string, unknown>)[key];
  }
  return undefined;
}
