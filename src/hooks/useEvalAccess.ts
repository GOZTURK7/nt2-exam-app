import { useEffect, useState } from 'react';
import { EvalError, fetchAccess } from '../services/evalService';

export type AccessState =
  | { status: 'none' }                       // no code on this device
  | { status: 'checking' }
  | { status: 'valid'; holder: string; admin: boolean }
  | { status: 'bad' }                        // the server does not know the code
  | { status: 'unknown' };                   // offline or server error: treated as not admin

/**
 * Whether the stored access code is valid and belongs to an admin. Pass the code (or a value
 * that changes with it) so the check runs again after the code changes. Admin tools are only
 * shown for `valid` + `admin`; the server checks every call on its own.
 */
export function useEvalAccess(code: string): AccessState {
  const [state, setState] = useState<AccessState>(code ? { status: 'checking' } : { status: 'none' });

  useEffect(() => {
    if (!code) {
      setState({ status: 'none' });
      return;
    }
    let alive = true;
    setState({ status: 'checking' });
    fetchAccess()
      .then((a) => { if (alive) setState({ status: 'valid', holder: a.holder, admin: a.admin }); })
      .catch((e: unknown) => {
        if (alive) setState(e instanceof EvalError && e.code === 'bad-code' ? { status: 'bad' } : { status: 'unknown' });
      });
    return () => { alive = false; };
  }, [code]);

  return state;
}

export const isAdminState = (s: AccessState) => s.status === 'valid' && s.admin;
