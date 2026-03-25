const { contextBridge, ipcRenderer } = require('electron');

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  platform: process.platform,

  /* 設定 Jellyfin 伺服器 */
  setJellyfinHost: (host) => {
    ipcRenderer.send('set-jellyfin-host', host);
  },

  /* 檔案選擇對話框 */
  selectFiles: (options) => {
    return ipcRenderer.invoke('select-files', options);
  },

  /* 啟動頁面設定 */
  setStartupTab: (tabId) => {
    ipcRenderer.send('set-startup-tab', tabId);
  },
  getStartupTab: () => {
    return ipcRenderer.invoke('get-startup-tab');
  },
});