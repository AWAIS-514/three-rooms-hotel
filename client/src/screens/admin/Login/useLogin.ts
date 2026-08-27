import { useState } from 'react';
import type { FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { api, messageOf } from '../../../api/index.ts';
import { session } from '../../../shared/helper/session.ts';

const DEFAULT_DESTINATION = '/admin/overview';

function redirectTarget(state: unknown): string {
  if (typeof state === 'object' && state !== null && 'from' in state) {
    const { from } = state;
    if (typeof from === 'object' && from !== null && 'pathname' in from) {
      const { pathname } = from;
      if (typeof pathname === 'string') return pathname;
    }
  }
  return DEFAULT_DESTINATION;
}

export function useLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setError('');
    setBusy(true);
    try {
      const result = await api.adminLogin(email, password);
      session.save(result.token, result.email);
      navigate(redirectTarget(location.state), { replace: true });
    } catch (err) {
      setError(messageOf(err));
    } finally {
      setBusy(false);
    }
  }

  return { email, password, error, busy, setEmail, setPassword, submit };
}
