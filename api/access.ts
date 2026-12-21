// Vercel Function: tells the app whether its access code is valid and whether its holder is an
// admin (EVAL_PREMIUM_HOLDERS). The app shows the admin tools (other models, the scoring test
// set) only to admins; the other functions still check the code and the model themselves, so
// hiding a button is never the only guard.
//
// Calls no paid service: it only compares the code. Logs nothing.
import { codeHolder, fail, isAdmin, reply } from './_lib/access.js';

export function GET(request: Request): Response {
  const holder = codeHolder(request);
  if (holder === undefined) return fail(503, 'not-configured');
  if (holder === null) return fail(401, 'bad-code');
  return reply(200, { holder, admin: isAdmin(holder) });
}
