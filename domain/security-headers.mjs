// Start with reporting for the complete CSP so embedding, workers and WebGL can
// be checked before enforcing script restrictions. Never discard Set-Cookie.
const reportOnlyPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "media-src 'self' blob:",
  "connect-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self' https://chatgpt.com https://*.chatgpt.com https://*.chatgpt.site",
].join('; ');

/** @param {Response} response @param {Request} request */
export function withSecurityHeaders(response, request) {
  const secured = new Response(response.body, response);
  const url = new URL(request.url);
  secured.headers.set('X-Content-Type-Options', 'nosniff');
  secured.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  secured.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  if (url.protocol === 'https:') secured.headers.set('Strict-Transport-Security', 'max-age=31536000');
  const contentType = secured.headers.get('content-type') || '';
  if (contentType.includes('text/html')) secured.headers.set('Content-Security-Policy-Report-Only', reportOnlyPolicy);
  if (url.pathname === '/manage' || url.pathname.startsWith('/api/')) secured.headers.set('Cache-Control', 'private, no-store');
  return secured;
}
