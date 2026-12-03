import handler from "vinext/server/fetch-handler";
import { runWithConnectorBinding } from "../lib/connector-context";
import type { ConnectorBinding } from "../lib/connector-contract.mjs";
import { withSecurityHeaders } from '../domain/security-headers.mjs';

const worker = {
  async fetch(request: Request, env: Cloudflare.Env, ctx: ExecutionContext<{ CONNECTORS?: ConnectorBinding }>) {
    // A public standalone deployment cannot trust identity headers from callers.
    if (!import.meta.env.DEV) {
      const headers = new Headers(request.headers);
      headers.delete('oai-authenticated-user-id');
      headers.delete('oai-authenticated-user-email');
      const path = new URL(request.url).pathname;
      if (path === '/manage' || path.startsWith('/manage/') || path === '/api/manage' || path.startsWith('/api/plan/')) {
        const password = (env as Cloudflare.Env & {ADMIN_PASSWORD?: string}).ADMIN_PASSWORD;
        let supplied = '';
        try { const auth = request.headers.get('authorization') || ''; if(auth.startsWith('Basic ')) supplied = atob(auth.slice(6)); } catch {}
        const digest = async (text: string) => new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
        const a = await digest(supplied), b = await digest('admin:' + (password || ''));
        let difference = 0; for(let index = 0; index < a.length; index++) difference |= a[index] ^ b[index];
        if (!password || password.length < 20 || !env.ADMIN_EMAIL || difference !== 0) return new Response('Owner sign-in required.', {status:401,headers:{'WWW-Authenticate':'Basic realm="Vertra owner", charset="UTF-8"','Cache-Control':'no-store'}});
        headers.set('oai-authenticated-user-id','standalone-owner');
        headers.set('oai-authenticated-user-email',env.ADMIN_EMAIL);
      }
      request = new Request(request, {headers});
    }
    let binding = ctx.props?.CONNECTORS;
    // Local preview emulates the same request-scoped capability. This branch and
    // the auxiliary service binding are absent from production builds.
    if (import.meta.env.DEV && !binding && env.CONNECTORS) {
      const preview = env.CONNECTORS;
      const expiresAt = Date.now() + 60_000;
      binding = {
        async getContext() {
          if (Date.now() >= expiresAt) return { status: "request_context_expired" };
          return preview.getContext?.() ?? { status: "binding_unavailable" };
        },
        async invoke(connectorId, actionName, args) {
          if (Date.now() >= expiresAt) {
            return { status: "request_context_expired", message: "This request has expired. Please try again." };
          }
          return preview.invoke(connectorId, actionName, args);
        },
      };
    }
    const response=await runWithConnectorBinding(binding, () => handler.fetch(request, env, ctx));
    return withSecurityHeaders(response,request);
  },
};

export default worker;
