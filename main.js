const { app, BrowserWindow, shell, Menu, session, ipcMain } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.commandLine.appendSwitch('disable-features', 'OutOfBlinkCors');

let mainWindow = null;
let playerWindow = null;

const CHROME_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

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

function isJellyfinVideoUrl(url) {
  if (!url) return false;
  /* 檢查是否為 Jellyfin 播放頁 */
  return url.includes('#/video') || url.includes('#!/video');
}

function setupSessionHeaders(sess) {
  sess.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };
    delete headers['x-frame-options'];
    delete headers['X-Frame-Options'];
    delete headers['content-security-policy'];
    delete headers['Content-Security-Policy'];
    delete headers['x-content-type-options'];
    delete headers['X-Content-Type-Options'];
    headers['Access-Control-Allow-Origin'] = ['*'];
    headers['Access-Control-Allow-Methods'] = ['GET, HEAD, OPTIONS'];
    callback({ responseHeaders: headers });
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
    setupSessionHeaders(webContents.session);
    webContents.setUserAgent(CHROME_UA);

    webContents.session.webRequest.onBeforeSendHeaders((details, callback) => {
      details.requestHeaders['User-Agent'] = CHROME_UA;
      callback({ requestHeaders: details.requestHeaders });
    });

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
      webContents.executeJavaScript(`
        Object.defineProperty(navigator, 'userAgent', {
          get: () => '${CHROME_UA}', configurable: true,
        });
        Object.defineProperty(document, 'hidden', { value: false, configurable: true });
        Object.defineProperty(document, 'visibilityState', { value: 'visible', configurable: true });
        document.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);

        /* hashchange 備援攔截 */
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

  session.defaultSession.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['User-Agent'] = CHROME_UA;
    callback({ requestHeaders: details.requestHeaders });
  });
  setupSessionHeaders(session.defaultSession);
  buildMenu();
  createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});