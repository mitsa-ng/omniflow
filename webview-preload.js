const { ipcRenderer } = require('electron');

window.electronAPI = {
  selectFiles: (options) => {
    return ipcRenderer.invoke('select-files', options);
  },
};