
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  
  // preload.js contextBridge
openFileDialog: (opts) => ipcRenderer.invoke('open-file-dialog', opts),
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

  /* Google Drive 雲端同步 */
  gdriveGetAccessToken: () => ipcRenderer.invoke('gdrive-get-access-token'),
  gdriveLogin:     ()          => ipcRenderer.invoke('gdrive-login'),
  gdriveLogout:    ()          => ipcRenderer.invoke('gdrive-logout'),
  gdriveGetStatus: ()          => ipcRenderer.invoke('gdrive-get-status'),
  gdrivePush:      (json)      => ipcRenderer.invoke('gdrive-push', json),
  gdrivePull:      ()          => ipcRenderer.invoke('gdrive-pull'),
});