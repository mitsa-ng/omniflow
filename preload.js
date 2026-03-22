const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,

  /* 設定 Jellyfin 伺服器 */
  setJellyfinHost: (host) => {
    ipcRenderer.send('set-jellyfin-host', host);
  },
});