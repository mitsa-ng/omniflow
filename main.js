// preload.js 或 main.js 頂部加入

document.addEventListener('deviceready', applySafeArea);
document.addEventListener('DOMContentLoaded', applySafeArea);
window.addEventListener('resize', applySafeArea);

async function applySafeArea() {
  try {
    // Capacitor 6 的全域物件呼叫方式
    const { SafeArea } = Capacitor.Plugins;
    const result = await SafeArea.getSafeAreaInsets();
    const insets = result.insets;

    const root = document.documentElement;
    root.style.setProperty('--safe-top', insets.top + 'px');
    root.style.setProperty('--safe-bottom', insets.bottom + 'px');
    root.style.setProperty('--safe-left', insets.left + 'px');
    root.style.setProperty('--safe-right', insets.right + 'px');

    console.log('SafeArea applied:', insets);
  } catch (e) {
    console.warn('SafeArea plugin 不可用，fallback 到 env()', e);
    // Fallback：直接用 CSS env() 當備案
  }
}
const { app, BrowserWindow, shell, Menu, session, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');
app.commandLine.appendSwitch('disable-blink-features', 'AutomationControlled');

let mainWindow = null;
let playerWindow = null;

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';

/* ── Jellyfin host：從 localStorage 讀取，可動態更新 ── */
let jellyfinHost = '';

/* 從 localStorage 讀取設定（App 啟動時）*/
function loadJellyfinHost() {
  try {
    const data = require('fs').readFileSync(
      path.join(app.getPath('userData'), 'jellyfin-host.txt'), 'utf8'
    ).trim();
    if (data) jellyfinHost = data;
  } catch(e) { /* 第一次執行沒有檔案，忽略 */ }
}

function saveJellyfinHostToFile(host) {
  try {
    require('fs').writeFileSync(
      path.join(app.getPath('userData'), 'jellyfin-host.txt'), host, 'utf8'
    );
  } catch(e) {}
}

/* 接收 renderer 傳來的 Jellyfin host 設定 */
ipcMain.on('set-jellyfin-host', (event, host) => {
  jellyfinHost = host.trim();
  saveJellyfinHostToFile(jellyfinHost);
  console.log('Jellyfin host updated:', jellyfinHost);
});

/* 處理 webview 的檔案選擇 */
ipcMain.handle('select-files', async (event, options) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: options?.filters || [
      { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });
  
  if (result.canceled || !result.filePaths.length) {
    return { canceled: true, files: [] };
  }
  
  const files = result.filePaths.map(filePath => {
    try {
      const data = fs.readFileSync(filePath);
      const ext = path.extname(filePath).toLowerCase().slice(1);
      const mimeTypes = {
        'jpg': 'image/jpeg', 'jpeg': 'image/jpeg', 'png': 'image/png',
        'gif': 'image/gif', 'webp': 'image/webp', 'bmp': 'image/bmp'
      };
      return {
        name: path.basename(filePath),
        path: filePath,
        data: data.toString('base64'),
        mimeType: mimeTypes[ext] || 'application/octet-stream'
      };
    } catch(e) {
      return null;
    }
  }).filter(f => f !== null);
  
  return { canceled: false, files };
});

function isJellyfinVideoUrl(url) {
  if (!url) return false;
  /* 檢查是否為 Jellyfin 播放頁 */
  return url.includes('#/video') || url.includes('#!/video');
}

function setupSessionHeaders(sess) {
  sess.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };
    const url = details.url || '';
    const isMeta = /instagram\.com|threads\.net|facebook\.com|meta\.com/.test(url);

    /* 永遠移除 x-frame-options（允許嵌入）*/
    delete headers['x-frame-options'];
    delete headers['X-Frame-Options'];

    /* 不要移除 Meta 網站的 CSP（會導致更多問題）*/
    if (!isMeta) {
      delete headers['content-security-policy'];
      delete headers['Content-Security-Policy'];
      delete headers['x-content-type-options'];
      delete headers['X-Content-Type-Options'];

      /* 只對非 Meta 網站添加 CORS（Meta 有自己的 CORS）*/
      if (!headers['Access-Control-Allow-Origin'] && !headers['access-control-allow-origin']) {
        headers['Access-Control-Allow-Origin'] = ['*'];
        headers['Access-Control-Allow-Methods'] = ['GET, HEAD, OPTIONS'];
      }
    }
    callback({ responseHeaders: headers });
  });

  /* 送出請求時加入必要 headers（Meta/IG/Threads 需要 sec-fetch-* 和正確 referer）*/
  sess.webRequest.onBeforeSendHeaders((details, callback) => {
    const url = details.url || '';
    const isMeta = /instagram\.com|threads\.net|facebook\.com|meta\.com/.test(url);
    const h = { ...details.requestHeaders };
    h['User-Agent'] = CHROME_UA;
    if (isMeta) {
      h['sec-ch-ua'] = '"Chromium";v="124", "Google Chrome";v="124", "Not-A.Brand";v="99"';
      h['sec-ch-ua-mobile'] = '?0';
      h['sec-ch-ua-platform'] = '"Windows"';
      h['sec-fetch-dest'] = h['sec-fetch-dest'] || 'document';
      h['sec-fetch-mode'] = h['sec-fetch-mode'] || 'navigate';
      h['sec-fetch-site'] = h['sec-fetch-site'] || 'none';
      h['sec-fetch-user'] = '?1';
      h['upgrade-insecure-requests'] = '1';
      delete h['x-requested-with'];
    }
    callback({ requestHeaders: h });
  });

  sess.setPermissionRequestHandler((wc, permission, callback) => callback(true));
  sess.setPermissionCheckHandler(() => true);
}

/* ── 獨立播放視窗 ── */
function openPlayerWindow(url) {
  if (playerWindow && !playerWindow.isDestroyed()) {
    playerWindow.loadURL(url);
    playerWindow.focus();
    return;
  }

  playerWindow = new BrowserWindow({
    width: 1280,
    height: 720,
    title: 'OmniFlow Player',
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      allowRunningInsecureContent: true,
      webSecurity: false,
      backgroundThrottling: false,
    },
  });

  setupSessionHeaders(playerWindow.webContents.session);

  playerWindow.webContents.session.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['User-Agent'] = CHROME_UA;
    callback({ requestHeaders: details.requestHeaders });
  });

  playerWindow.loadURL(url);
  playerWindow.maximize();

  playerWindow.webContents.once('did-finish-load', () => {
    playerWindow.setFullScreen(true);
  });

  playerWindow.on('closed', () => { playerWindow = null; });

  playerWindow.webContents.on('before-input-event', (event, input) => {
    if (input.key === 'Escape' && playerWindow.isFullScreen()) {
      playerWindow.setFullScreen(false);
    }
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 375,
    minHeight: 600,
    title: 'OmniFlow',
    icon: path.join(__dirname, 'resources', 'icon.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      webviewTag: true,
      preload: path.join(__dirname, 'preload.js'),
      allowRunningInsecureContent: true,
      webSecurity: false,
      backgroundThrottling: false,
      webviewFullscreen: true,
    },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    backgroundColor: '#0e0f11',
    show: false,
  });

  mainWindow.loadFile(path.join(__dirname, 'www', 'index.html'));
  mainWindow.once('ready-to-show', () => { mainWindow.show(); mainWindow.focus(); });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  mainWindow.webContents.on('did-attach-webview', (event, webContents) => {
    /* UA 必須在 session 層設定才能覆蓋 webview 預設值 */
    webContents.session.setUserAgent(CHROME_UA);
    webContents.setUserAgent(CHROME_UA);

    /* 注入 preload 腳本，在頁面 JS 執行前覆蓋 navigator 屬性 */
    webContents.session.setPreloads([
      path.join(__dirname, 'webview-preload.js'),
    ]);

    /* 捕獲 webview 的 console 訊息 */
    webContents.on('console-message', (event, level, message, line, sourceId) => {
      const levels = ['debug', 'info', 'warn', 'error'];
      const prefix = levels[level] || 'log';
      console.log(`[webview:${prefix}] ${message}`);
    });

    /* 捕獲 webview 的錯誤 */
    webContents.on('render-process-gone', (event, details) => {
      console.log('WebView render process gone:', details.reason);
    });
    webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.log('WebView failed to load:', errorCode, errorDescription);
    });

    setupSessionHeaders(webContents.session);

    webContents.setAudioMuted(false);
    webContents.setWindowOpenHandler(({ url }) => {
      webContents.loadURL(url);
      return { action: 'deny' };
    });

    /* 攔截 Jellyfin SPA 路由變化 */
    webContents.on('did-navigate-in-page', (event, url) => {
      if (jellyfinHost && isJellyfinVideoUrl(url)) {
        openPlayerWindow(url);
        setTimeout(() => {
          try { webContents.goBack(); } catch(e) {}
        }, 300);
      }
    });

    webContents.on('enter-html-full-screen', () => mainWindow.setFullScreen(true));
    webContents.on('leave-html-full-screen', () => mainWindow.setFullScreen(false));

    webContents.on('dom-ready', () => {
      const url = webContents.getURL();
      const isMeta = /instagram\.com|threads\.net|facebook\.com/.test(url);

      webContents.executeJavaScript(`
        Object.defineProperty(navigator, 'userAgent', {
          get: () => '${CHROME_UA}', configurable: true,
        });
        Object.defineProperty(navigator, 'appVersion', {
          get: () => '5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          configurable: true,
        });
        Object.defineProperty(navigator, 'vendor', {
          get: () => 'Google Inc.', configurable: true,
        });
        Object.defineProperty(navigator, 'webdriver', {
          get: () => false, configurable: true,
        });
        Object.defineProperty(navigator, 'languages', {
          get: () => ['zh-TW', 'zh', 'en-US', 'en'], configurable: true,
        });
        if (!window.chrome) {
          window.chrome = { runtime: {}, loadTimes: () => {}, csi: () => {} };
        }
        /* 修復 document hidden/visibilityState */
        try {
          Object.defineProperty(document, 'hidden', { value: false, writable: true, configurable: true });
          Object.defineProperty(document, 'visibilityState', { value: 'visible', writable: true, configurable: true });
        } catch(e) {}
        try {
          document.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);
        } catch(e) {}

        ${isMeta ? `
        /* Meta 網站額外補丁：確保 React 渲染所需的環境 */
        window.__isMeta = true;
        /* 補上 Meta 的 performance 相關 API */
        if (!window.performance.memory) {
          Object.defineProperty(window.performance, 'memory', {
            get: () => ({ jsHeapSizeLimit: 2172649472, totalJSHeapSize: 20000000, usedJSHeapSize: 10000000 }),
            configurable: true,
          });
        }
        /* 隱藏 Electron/webview 特徵，防止 AI 檢測 - 完整版 */
        (function() {
          /* 移除 webview 特徵 */
          try { delete window.__gCrWeb; } catch(e) {}
          try { delete window.electron; } catch(e) {}
          try { delete window.require; } catch(e) {}
          try { delete window.process; } catch(e) {}
          
          /* 清理 chrome 對象 */
          if (window.chrome) {
            try { window.chrome.runtime = undefined; } catch(e) {}
            try { delete window.chrome.runtime; } catch(e) {}
            try { window.chrome.loadTimes = function() { return { navigationType: 0, wasFetchedFromCache: false, wasNpnNegotiated: false, wasAlternateProtocolAvailable: false, connectionInfo: 'h2' }; }; } catch(e) {}
          }
          
          /* 修復 navigator 物件 */
          Object.defineProperty(navigator, 'webdriver', { get: () => false, configurable: true });
          Object.defineProperty(navigator, 'hardwareConcurrency', { get: () => 8, configurable: true });
          Object.defineProperty(navigator, 'deviceMemory', { get: () => 8, configurable: true });
          Object.defineProperty(navigator, 'maxTouchPoints', { get: () => 0, configurable: true });
          Object.defineProperty(navigator, 'connection', { 
            get: () => ({ effectiveType: '4g', downlink: 10, rtt: 50, saveData: false }), 
            configurable: true 
          });
          
          /* 修復 plugins */
          Object.defineProperty(navigator, 'plugins', { 
            get: () => [{},{},{},{},{}], 
            configurable: true 
          });
          Object.defineProperty(navigator, 'mimeTypes', { 
            get: () => ({ length: 0, item: function() { return null; } }), 
            configurable: true 
          });
          
          /* 修復 languages */
          Object.defineProperty(navigator, 'languages', { 
            get: () => ['zh-TW', 'zh', 'en-US', 'en'], 
            configurable: true 
          });
          Object.defineProperty(navigator, 'language', { 
            get: () => 'zh-TW', 
            configurable: true 
          });
          
          /* 修復 permissions */
          if (window.navigator.permissions) {
            try {
              window.navigator.permissions.query = function(params) {
                return Promise.resolve({ state: 'granted', onchange: null });
              };
            } catch(e) {}
          }
          
          /* 修復 mediaDevices */
          if (!window.navigator.mediaDevices) {
            window.navigator.mediaDevices = {};
          }
          try {
            window.navigator.mediaDevices.enumerateDevices = function() {
              return Promise.resolve([]);
            };
          } catch(e) {}
          try {
            window.navigator.mediaDevices.getUserMedia = function(constraints) {
              return Promise.reject(new Error('NotAllowedError'));
            };
          } catch(e) {}
          
          /* 修復 webkit 相關 */
          if (!window.webkit) window.webkit = {};
          if (!window.webkit.messageHandlers) {
            window.webkit.messageHandlers = { 
              _: { postMessage: function() {} } 
            };
          }
          
          /* 修復 screen 物件 */
          Object.defineProperty(screen, 'availWidth', { get: () => screen.width, configurable: true });
          Object.defineProperty(screen, 'availHeight', { get: () => screen.height - 40, configurable: true });
          Object.defineProperty(screen, 'colorDepth', { get: () => 24, configurable: true });
          Object.defineProperty(screen, 'pixelDepth', { get: () => 24, configurable: true });
          
          /* 修復 window 物件 */
          Object.defineProperty(window, 'outerWidth', { get: () => window.innerWidth + 16, configurable: true });
          Object.defineProperty(window, 'outerHeight', { get: () => window.innerHeight + 16, configurable: true });
          Object.defineProperty(window, 'devicePixelRatio', { get: () => 1, configurable: true });
          
          /* 修復 IndexedDB */
          try {
            window.indexedDB = window.indexedDB || {};
            window.indexedDB.open = function() { 
              return { result: null, onsuccess: null, onerror: null, onupgradeneeded: null }; 
            };
          } catch(e) {}
          
          /* 修復 WebGL */
          try {
            const getParameter = WebGLRenderingContext.prototype.getParameter;
            WebGLRenderingContext.prototype.getParameter = function(param) {
              if (param === 37445) return 'Intel Inc.'; // VENDOR
              if (param === 37446) return 'Intel Iris OpenGL Engine'; // RENDERER
              return getParameter.call(this, param);
            };
          } catch(e) {}
          
          /* 修復 touch 事件 */
          try {
            if ('ontouchstart' in window) {
              window.ontouchstart = undefined;
            }
          } catch(e) {}
          
          /* 修復 notification */
          try {
            window.Notification = window.Notification || { permission: 'default', requestPermission: function() { return Promise.resolve('default'); } };
          } catch(e) {}
          
          /* 修復 clipboard */
          try {
            if (window.ClipboardItem) {
              delete window.ClipboardItem;
            }
          } catch(e) {}
          
          /* 隱藏 Canvas 指紋 */
          try {
            const origCanvasGetContext = HTMLCanvasElement.prototype.getContext;
            HTMLCanvasElement.prototype.getContext = function(type, options) {
              const context = origCanvasGetContext.call(this, type, options);
              if (context && (type === '2d' || type === 'webgl' || type === 'webgl2')) {
                const origGetParameter = context.getParameter;
                context.getParameter = function(param) {
                  if (param === 37445) return 'Google Inc. (NVIDIA)'; // NVIDIA GPU
                  if (param === 37446) return 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3080 Direct3D11 vs_5_0 ps_5_0)';
                  return origGetParameter.call(this, param);
                };
                if (context.drawImage) {
                  const origDrawImage = context.drawImage;
                  context.drawImage = function() { return context; };
                }
              }
              return context;
            };
            const origToDataURL = HTMLCanvasElement.prototype.toDataURL;
            HTMLCanvasElement.prototype.toDataURL = function() {
              return origToDataURL.apply(this, arguments);
            };
            const origToBlob = HTMLCanvasElement.prototype.toBlob;
            HTMLCanvasElement.prototype.toBlob = function() {
              return origToBlob.apply(this, arguments);
            };
          } catch(e) {}
          
          /* 隱藏 AudioContext 指紋 */
          try {
            if (window.AudioContext) {
              const origAudioContext = window.AudioContext;
              window.AudioContext = function() {
                return new origAudioContext();
              };
              window.AudioContext.prototype = origAudioContext.prototype;
            }
          } catch(e) {}
          
          /* 隱藏 WebGL 指紋 */
          try {
            const getParameter = WebGLRenderingContext.prototype.getParameter;
            WebGLRenderingContext.prototype.getParameter = function(param) {
              if (param === 37445) return 'Google Inc. (Intel)'; // VENDOR
              if (param === 37446) return 'ANGLE (Intel, Intel(R) UHD Graphics Direct3D11 vs_5_0 ps_5_0)'; // RENDERER
              return getParameter.call(this, param);
            };
          } catch(e) {}
          
          /* 修復 localStorage/sessionStorage */
          try {
            const origSetItem = Storage.prototype.setItem;
            Storage.prototype.setItem = function(key, value) {
              try { origSetItem.call(this, key, value); } catch(e) {}
            };
          } catch(e) {}
          
          /* 移除事件監聽器 */
          try {
            const origAddEventListener = document.addEventListener;
            document.addEventListener = function(type, listener, options) {
              if (type === 'beforeunload' || type === 'unload') return origAddEventListener.call(this, type, listener, options);
              return origAddEventListener.call(this, type, listener, options);
            };
          } catch(e) {}
        })();
        /* 確保 File API 正常運作（圖片上傳需要） */
        (function() {
          const nativeFileReader = window.FileReader;
          if (!window.File) {
            window.File = class File extends Blob {
              constructor(parts, name, opts) { super(parts, opts); this.name = name; this.lastModified = Date.now(); }
            };
          }
          if (!window.FileReader || !nativeFileReader) {
            window.FileReader = class FileReader {
              constructor() { 
                this.result = null; 
                this.error = null; 
                this.readyState = 0; 
                this.onload = null; 
                this.onerror = null; 
                this.onloadstart = null;
                this.onprogress = null;
              }
              readAsDataURL(file) {
                const self = this;
                try {
                  if (nativeFileReader) {
                    const reader = new nativeFileReader();
                    reader.onload = function(e) { 
                      self.result = e.target.result; 
                      if (self.onload) self.onload(e); 
                    };
                    reader.onerror = function(e) { 
                      self.error = e; 
                      if (self.onerror) self.onerror(e); 
                    };
                    reader.onloadstart = function(e) { if (self.onloadstart) self.onloadstart(e); };
                    reader.onprogress = function(e) { if (self.onprogress) self.onprogress(e); };
                    reader.readAsDataURL(file);
                  } else if (file && file instanceof Blob) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                      self.result = e.target.result;
                      if (self.onload) self.onload(e);
                    };
                    reader.onerror = function(e) {
                      self.error = e;
                      if (self.onerror) self.onerror(e);
                    };
                    reader.readAsDataURL(file);
                  } else {
                    this.result = 'data:;base64,';
                    if (this.onload) this.onload({target: {result: this.result}});
                  }
                } catch(e) { this.error = e; if (this.onerror) this.onerror(e); }
              }
              readAsText(file) {
                const self = this;
                try {
                  if (nativeFileReader) {
                    const reader = new nativeFileReader();
                    reader.onload = function(e) { self.result = e.target.result; if (self.onload) self.onload(e); };
                    reader.onerror = function(e) { self.error = e; if (self.onerror) self.onerror(e); };
                    reader.readAsText(file);
                  } else if (file && file instanceof Blob) {
                    const reader = new FileReader();
                    reader.onload = function(e) { self.result = e.target.result; if (self.onload) self.onload(e); };
                    reader.onerror = function(e) { self.error = e; if (self.onerror) self.onerror(e); };
                    reader.readAsText(file);
                  } else { this.result = ''; if (this.onload) this.onload({target: {result: ''}}); }
                } catch(e) { this.error = e; if (this.onerror) this.onerror(e); }
              }
              abort() { /* abort */ }
              EMPTY = 0; LOADING = 1; DONE = 2;
            };
          }
        })();
        /* 修復 input type=file 以支援檔案上傳 */
        const originalInput = HTMLInputElement.prototype.cloneNode;
        HTMLInputElement.prototype.cloneNode = function(deep) { 
          const cloned = originalInput.call(this, deep);
          if (this.type === 'file') cloned._fileInput = true;
          return cloned;
        };
        /* 確保 Clipboard API 可用 */
        if (!window.ClipboardItem) {
          window.ClipboardItem = class { constructor(data) { this.types = Object.keys(data); this.getType = (type) => data[type]; }; };
        }
        /* 確保表單文件輸入可用 */
        const origCreateElement = document.createElement.bind(document);
        document.createElement = function(tag) {
          const el = origCreateElement(tag);
          if (tag.toLowerCase() === 'input') {
            const origSetAttribute = el.setAttribute.bind(el);
            el.setAttribute = function(name, value) {
              if (name === 'type' && value === 'file') {
                el._originalFileInput = true;
              }
              return origSetAttribute(name, value);
            };
          }
          return el;
        };
        /* 攔截 input type=file 的點擊，使用 Electron API 開啟檔案對話框 */
        (function() {
          const fileInputClick = HTMLInputElement.prototype.click;
          HTMLInputElement.prototype.click = function() {
            if (this.type === 'file' && window.electronAPI && window.electronAPI.selectFiles) {
              const input = this;
              window.electronAPI.selectFiles({
                filters: [
                  { name: 'Images', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp'] },
                  { name: 'All Files', extensions: ['*'] }
                ]
              }).then(result => {
                if (!result.canceled && result.files && result.files.length > 0) {
                  const file = result.files[0];
                  const blob = new Blob([Uint8Array.from(atob(file.data), c => c.charCodeAt(0))], { type: file.mimeType });
                  const fileObj = new File([blob], file.name, { type: file.mimeType });
                  const dt = new DataTransfer();
                  dt.items.add(fileObj);
                  input.files = dt.files;
                  const event = new Event('change', { bubbles: true });
                  input.dispatchEvent(event);
                }
              });
              return;
            }
            return fileInputClick.call(this);
          };
        })();
        ` : ''}

        window.addEventListener('hashchange', () => {
          if (location.hash.includes('/video')) {
            document.title = '__OMNIFLOW_PLAY__' + location.href;
          }
        }, true);

        if (navigator.mediaCapabilities) {
          const orig = navigator.mediaCapabilities.decodingInfo.bind(navigator.mediaCapabilities);
          navigator.mediaCapabilities.decodingInfo = async (config) => {
            try { return await orig(config); }
            catch (e) { return { supported: true, smooth: true, powerEfficient: true }; }
          };
        }
      `).catch(() => {});

      /* Meta 網站：修復 webview 裡的 CSS 渲染（color-scheme 導致全黑）*/
      if (isMeta) {
        webContents.insertCSS(`
          :root, html {
            color-scheme: light !important;
            forced-color-adjust: none !important;
          }
        `).catch(() => {});

        /* 修復 viewport 縮放問題 */
        webContents.executeJavaScript(`
          /* 確保 viewport meta 正確 */
          let vp = document.querySelector('meta[name="viewport"]');
          if (!vp) {
            vp = document.createElement('meta');
            vp.name = 'viewport';
            document.head.appendChild(vp);
          }
          vp.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0';

          /* 重設 zoom */
          document.documentElement.style.zoom = '1';
          document.body && (document.body.style.zoom = '1');
        `).catch(() => {});

        /* 設定 webview 的 zoom factor */
        webContents.setZoomFactor(1.0);
        webContents.setZoomLevel(0);
      }
    });

    /* title 變化備援 */
    webContents.on('page-title-updated', (event, title) => {
      if (title && title.startsWith('__OMNIFLOW_PLAY__') && jellyfinHost) {
        const url = title.replace('__OMNIFLOW_PLAY__', '');
        openPlayerWindow(url);
        setTimeout(() => {
          try { webContents.goBack(); } catch(e) {}
        }, 200);
      }
    });
  });
}

function buildMenu() {
  const devToolsAccelerator = process.platform === 'darwin' ? 'Cmd+Alt+I' : 'F12';
  const template = [
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { type: 'separator' },
        {
          label: '開發者工具',
          accelerator: devToolsAccelerator,
          click: () => { mainWindow.webContents.toggleDevTools(); },
        },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
  ];

  if (process.platform === 'darwin') {
    template.unshift(
      {
        label: app.name,
        submenu: [
          { role: 'about' }, { type: 'separator' },
          { role: 'services' }, { type: 'separator' },
          { role: 'hide' }, { role: 'hideOthers' }, { role: 'unhide' },
          { type: 'separator' }, { role: 'quit' },
        ],
      },
      {
        label: 'Edit',
        submenu: [
          { role: 'undo' }, { role: 'redo' }, { type: 'separator' },
          { role: 'cut' }, { role: 'copy' }, { role: 'paste' }, { role: 'selectAll' },
        ],
      }
    );
  }

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  loadJellyfinHost(); // 啟動時讀取已儲存的設定

  /* defaultSession */
  setupSessionHeaders(session.defaultSession);

  /* webview 的 persist:browser partition — 在視窗建立前先設定好 */
  const browserSess = session.fromPartition('persist:browser');
  browserSess.setUserAgent(CHROME_UA);
  browserSess.setPreloads([path.join(__dirname, 'webview-preload.js')]);
  setupSessionHeaders(browserSess);

  buildMenu();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});