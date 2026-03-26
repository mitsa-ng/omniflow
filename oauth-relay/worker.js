/**
 * OmniFlow OAuth Relay — Cloudflare Worker v3 (CORS 優化版)
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1. 定義 CORS Headers
    // 雖然可以使用 '*'，但針對 Capacitor 建議明確處理 Origin
    const origin = request.headers.get('Origin') || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
    };

    // 2. 處理 OPTIONS 預檢請求 (Preflight)
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    // 輔助函式：統一回應 JSON 並帶上 CORS
    const jsonResponse = (data, status = 200) => {
      return new Response(JSON.stringify(data), {
        status,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json; charset=utf-8'
        }
      });
    };

    // ── 健康檢查 ─────────────────────────────────────────
    if (url.pathname === '/') {
      return new Response('OmniFlow OAuth Relay v3 Online', { 
        status: 200, 
        headers: corsHeaders 
      });
    }

    // ── /session：App 申請一個 session token ─────────────
    if (url.pathname === '/session') {
      if (!env.OAUTH_CODES) {
        return jsonResponse({ error: 'KV OAUTH_CODES not bound' }, 500);
      }
      const token = crypto.randomUUID().replace(/-/g, '');
      // 5分鐘內必須完成 Google 授權流程
      await env.OAUTH_CODES.put(`session:${token}`, 'pending', { expirationTtl: 300 });
      return jsonResponse({ token });
    }

    // ── /callback：接收 Google OAuth redirect ────────────
    if (url.pathname === '/callback') {
      const code  = url.searchParams.get('code');
      const state = url.searchParams.get('state') || ''; 
      const error = url.searchParams.get('error');

      if (error || !code) {
        return new Response(html('❌ 登入取消', '請關閉此頁面並重試。', ''), {
          headers: { 'Content-Type': 'text/html; charset=utf-8' }
        });
      }

      // 儲存 code 到 KV，供 App 稍後領取
      if (env.OAUTH_CODES && state) {
        await env.OAUTH_CODES.put(`session:${state}`, code, { expirationTtl: 120 });
      }

      // 嘗試透過 Scheme 自動喚起 App
      const appUrl = `com.omniflow.app://oauth?token=${state}`;
      return new Response(html('✅ 授權成功', '正在為您返回 OmniFlow…', appUrl), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }

    // ── /code/:token：App 恢復前景後主動領取 code ─────────
    if (url.pathname.startsWith('/code/')) {
      const token = url.pathname.slice('/code/'.length);
      if (!env.OAUTH_CODES) {
        return jsonResponse({ error: 'KV not configured' }, 500);
      }
      
      const value = await env.OAUTH_CODES.get(`session:${token}`);
      
      if (!value) {
        return jsonResponse({ status: 'not_found' }, 404);
      }
      
      if (value === 'pending') {
        return jsonResponse({ status: 'pending' }, 202);
      }

      // 領取成功，立即刪除以保安全
      await env.OAUTH_CODES.delete(`session:${token}`);
      return jsonResponse({ code: value });
    }

    return new Response('Not Found', { status: 404, headers: corsHeaders });
  }
};

/**
 * 簡單的回傳 HTML 範本
 */
function html(title, msg, appUrl) {
  const redirectScript = appUrl ? `
    <script>
      // 1. 立即嘗試跳轉
      window.location.href = '${appUrl}';
      // 2. 1.5秒後若還在頁面上，顯示手動切換提示
      setTimeout(() => {
        const hint = document.getElementById('hint');
        if(hint) hint.style.display = 'block';
      }, 1500);
    </script>` : '';

  return `<!DOCTYPE html>
<html lang="zh-TW">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${title}</title>
<style>
  body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;
       display:flex;flex-direction:column;align-items:center;justify-content:center;
       min-height:100vh;margin:0;background:#0e0f11;color:#e8eaf0;text-align:center;padding:20px;}
  h1{font-size:24px;margin-bottom:12px;color:#fff;}
  p{color:#8b8fa8;font-size:16px;line-height:1.5;}
  #hint{display:none;margin-top:24px;color:#c8f264;font-weight:bold;
        padding:12px 20px;border:1px dashed #c8f264;border-radius:8px;}
</style>
</head>
<body>
  <h1>${title}</h1>
  <p>${msg}</p>
  <div id="hint">授權已完成！<br>請手動切換回 OmniFlow App</div>
  ${redirectScript}
</body>
</html>`;
}