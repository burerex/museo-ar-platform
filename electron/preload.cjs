const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('museoDesktop', {
  isDesktop: true,
  zeroLocalServer: true,
  protocol: 'app://museoar',
  platform: process.platform,
  arch: process.arch,
  openExternal: (url) => ipcRenderer.invoke('museo:open-external', url)
});
