import type { JSX } from 'react';
import type { MessageProps } from '../../types.ts';

export function Message({ error, success }: MessageProps): JSX.Element | null {
  if (error) return <div className="msg error">{error}</div>;
  if (success) return <div className="msg success">{success}</div>;
  return null;
}
