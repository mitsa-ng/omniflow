const { app, BrowserWindow, shell, Menu, session } = require('electron');
const path = require('path');

let mainWindow = null;

/* ── 移除限制播放的 response headers ── */
function setupSessionHeaders(sess) {
  sess.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };

    /* 刪除阻止嵌入 / 播放的 headers */
    delete headers['x-frame-options'];
    delete headers['X-Frame-Options'];
    delete headers['content-security-policy'];
    delete headers['Content-Security-Policy'];
    delete headers['x-content-type-options'];
    delete headers['X-Content-Type-Options'];

    /* 允許跨域媒體資源（HLS .m3u8 / .ts 片段）*/
    headers['Access-Control-Allow-Origin'] = ['*'];
    headers['Access-Control-Allow-Methods'] = ['GET, HEAD, OPTIONS'];

    callback({ responseHeaders: headers });
  });

  /* 允許所有權限請求 */
  sess.setPermissionRequestHandler((wc, permission, callback) => {
    callback(true);
  });

  sess.setPermissionCheckHandler((wc, permission) => {
    return true;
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
      /* Jellyfin 播放需要的設定 */
      allowRunningInsecureContent: true,
      webSecurity: false,
    },
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    backgroundColor: '#0e0f11',
    show: false,
  });

  mainWindow.loadFile(path.join(__dirname, 'www', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  /* ── webview 附加時的設定 ── */
  mainWindow.webContents.on('did-attach-webview', (event, webContents) => {

    setupSessionHeaders(webContents.session);

    webContents.setAudioMuted(false);

    /* 全螢幕支援 */
    webContents.on('enter-html-full-screen', () => {
      mainWindow.setFullScreen(true);
    });
    webContents.on('leave-html-full-screen', () => {
      mainWindow.setFullScreen(false);
    });

    webContents.setWindowOpenHandler(({ url }) => {
      webContents.loadURL(url);
      return { action: 'deny' };
    });

    /* 注入讓 Jellyfin 正常運作的 JS */
    webContents.on('dom-ready', () => {
      webContents.executeJavaScript(`
        /* 解除自動播放限制 */
        Object.defineProperty(document, 'hidden', { value: false });
        Object.defineProperty(document, 'visibilityState', { value: 'visible' });
        document.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);

        /* 讓 Jellyfin 認為有完整的媒體能力 */
        if (navigator.mediaCapabilities) {
          const origDecodingInfo = navigator.mediaCapabilities.decodingInfo.bind(navigator.mediaCapabilities);
          navigator.mediaCapabilities.decodingInfo = async (config) => {
            try { return await origDecodingInfo(config); }
            catch (e) { return { supported: true, smooth: true, powerEfficient: true }; }
          };
        }
      `).catch(() => {});
    });
  });
}

function buildMenu() {
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
      {
        label: app.name,
        submenu: [
          { role: 'about' },
          { type: 'separator' },
          { role: 'services' },
          { type: 'separator' },
          { role: 'hide' },
          { role: 'hideOthers' },
          { role: 'unhide' },
          { type: 'separator' },
          { role: 'quit' },
        ],
      },
      {
        label: 'Edit',
        submenu: [
          { role: 'undo' },
          { role: 'redo' },
          { type: 'separator' },
          { role: 'cut' },
          { role: 'copy' },
          { role: 'paste' },
          { role: 'selectAll' },
        ],
      },
      {
        label: 'View',
        submenu: [
          { role: 'reload' },
          { role: 'forceReload' },
          { type: 'separator' },
          { role: 'resetZoom' },
          { role: 'zoomIn' },
          { role: 'zoomOut' },
          { type: 'separator' },
          { role: 'togglefullscreen' },
        ],
      },
    ]));
  } else {
    Menu.setApplicationMenu(null);
  }
}

app.whenReady().then(() => {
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