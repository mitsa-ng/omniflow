/**
 * OmniFlow OAuth Relay — Cloudflare Worker
 *
 * 功能：接收 Google OAuth redirect，立刻轉發到 App 的 Custom URL Scheme
 * 部署：https://dash.cloudflare.com → Workers & Pages → Create Worker
 * 免費方案：每天 10 萬次請求，完全夠用
 */

export default {
  async fetch(request) {
    const url = new URL(request.url);

    // Only handle the /callback path
    if (url.pathname !== '/callback') {
      return new Response('OmniFlow OAuth Relay is active.', { 
        status: 200,
        headers: { 'Content-Type': 'text/plain; charset=utf-8' }
      });
    }

    // Only allow GET requests
    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', { status: 405 });
    }

    // Capture query parameters and redirect to the App
    const params = url.search;
    const appUrl = `com.omniflow.app://oauth${params}`;

    return Response.redirect(appUrl, 302);
  },
};