/**
 * OmniFlow OAuth Relay — Cloudflare Worker v5 (Token 代換版)
 * 功能：App 領取時，由 Worker 加上 Secret 向 Google 換取 Token 後回傳。
 */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '*';
    const corsHeaders = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    };

    if (request.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

    const jsonResponse = (data, status = 200) => {
      return new Response(JSON.stringify(data), {
        status,
        headers: { ...corsHeaders, 'Content-Type': 'application/json; charset=utf-8' }
      });
    };

    // 1. /session：生成會話
    if (url.pathname === '/session') {
      const token = crypto.randomUUID().replace(/-/g, '');
      await env.OAUTH_CODES.put(`session:${token}`, 'pending', { expirationTtl: 300 });
      return jsonResponse({ token });
    }

    // 2. /callback：接收 Google Code 並存入 KV
    if (url.pathname === '/callback') {
      const code = url.searchParams.get('code');
      const state = url.searchParams.get('state');

      if (!code || !state) return new Response('授權資料不全', { status: 400 });

      // 暫存 code，等待 App 來領取時再換 Token
      await env.OAUTH_CODES.put(`session:${state}`, code, { expirationTtl: 120 });

      const appUrl = `com.omniflowlite.app://oauth?token=${state}`;
      return new Response(html('✅ 授權成功', '正在返回 OmniFlow...', appUrl), {
        headers: { 'Content-Type': 'text/html; charset=utf-8' }
      });
    }

    // 3. /code/:token：App 領取（此處執行代換邏輯）
    if (url.pathname.startsWith('/code/')) {
      const sessionToken = url.pathname.slice('/code/'.length);
      const code = await env.OAUTH_CODES.get(`session:${sessionToken}`);
      
      if (!code) return jsonResponse({ status: 'not_found' }, 404);
      if (code === 'pending') return jsonResponse({ status: 'pending' }, 202);

      // --- 核心代換邏輯 ---
      try {
        const clientId = "CLIENT_ID_REMOVED";
        const clientSecret = env.MOBILE_CLIENT_SECRET; // 讀取你設定的 Secret
        const redirectUri = `https://${url.hostname}/callback`;

        const googleResp = await fetch('https://oauth2.googleapis.com/token', {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            code: code,
            client_id: clientId,
            client_secret: clientSecret,
            redirect_uri: redirectUri,
            grant_type: 'authorization_code',
          }),
        });

        const tokenData = await googleResp.json();

        if (googleResp.ok) {
          // 換成功了，刪除 KV 並回傳 Token 給 App
          await env.OAUTH_CODES.delete(`session:${sessionToken}`);
          return jsonResponse({ status: 'success', ...tokenData });
        } else {
          // 換失敗了（例如 code 過期），回傳錯誤
          return jsonResponse({ status: 'error', detail: tokenData }, 400);
        }
      } catch (err) {
        return jsonResponse({ status: 'error', msg: err.message }, 500);
      }
    }

    return new Response('Not Found', { status: 404 });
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