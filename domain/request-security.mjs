/** Security helpers shared by routes and isolated regression tests. */
export class RequestValidationError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'RequestValidationError';
    this.status = status;
  }
}

/** @param {Request} request */
export function isSameOrigin(request) {
  const origin = request.headers.get('origin');
  return !!origin && origin === new URL(request.url).origin;
}

/** Identity headers must be overwritten by the trusted Sites ingress. */
/** @param {Headers} headers @param {string | undefined} ownerEmail */
export function isTrustedOwner(headers, ownerEmail) {
  const id = headers.get('oai-authenticated-user-id');
  const email = headers.get('oai-authenticated-user-email');
  return !!id?.trim() && !!ownerEmail?.trim() && email?.toLowerCase() === ownerEmail.trim().toLowerCase();
}

/** Read a small JSON body with an actual streamed byte ceiling, even without Content-Length. */
/** @param {Request} request @param {number} [maxBytes] */
export async function readJsonObject(request, maxBytes = 4096) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') || '')) {
    throw new RequestValidationError('Send a JSON request.', 415);
  }
  const declared = request.headers.get('content-length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > maxBytes)) {
    throw new RequestValidationError('Request is too large.', 413);
  }
  if (!request.body) throw new RequestValidationError('Request details are missing.');
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const {done, value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        throw new RequestValidationError('Request is too large.', 413);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  let value;
  try { value = JSON.parse(new TextDecoder('utf-8', {fatal: true}).decode(bytes)); }
  catch { throw new RequestValidationError('Request details are not valid JSON.'); }
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new RequestValidationError('Request details must be an object.');
  }
  return value;
}

const allowedTypes = new Map([
  ['application/pdf', 'pdf'],
  ['image/png', 'png'],
  ['image/jpeg', 'jpg'],
]);

/** Existing files are unscanned and are served only as authenticated downloads. */
/** @param {string} original @param {string} mime */
export function safeAttachmentName(original, mime) {
  const extension = allowedTypes.get(mime);
  if (!extension) return null;
  const basename = original.split(/[\\/]/).pop() || 'plan';
  const stem = basename.normalize('NFKC').replace(/\.[^.]*$/, '')
    .replace(/[^A-Za-z0-9 _.-]/g, '').replace(/\s+/g, '-')
    .replace(/^[.\s-]+|[.\s-]+$/g, '').slice(0, 90) || 'plan';
  return `unscanned-${stem}.${extension}`;
}

export function retiredEnquiryResponse() {
  return Response.json({
    error: 'Online project briefs and file uploads are no longer available. Please call or WhatsApp Vertra.',
    phone: '+919036097877',
    whatsapp: 'https://wa.me/919036097877',
  }, {status: 410, headers: {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'}});
}
