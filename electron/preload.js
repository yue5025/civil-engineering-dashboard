const { contextBridge, ipcRenderer } = require('electron');

// 暴露安全的 API 给渲染进程
contextBridge.exposeInMainWorld('electronAPI', {
  // 应用信息
  app: {
    getVersion: () => ipcRenderer.invoke('app:getVersion'),
    getPlatform: () => ipcRenderer.invoke('app:getPlatform'),
    isElectron: () => ipcRenderer.invoke('app:isElectron'),
    install: () => ipcRenderer.invoke('app:install'),
  },
  
  // 窗口控制
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
  },
  
  // 对话框
  dialog: {
    selectFile: (options) => ipcRenderer.invoke('dialog:selectFile', options),
    selectSavePath: (options) => ipcRenderer.invoke('dialog:selectSavePath', options),
    showMessage: (options) => ipcRenderer.invoke('dialog:showMessage', options),
  },
  
  // Shell 操作
  shell: {
    showItemInFolder: (filePath) => ipcRenderer.invoke('shell:showItemInFolder', filePath),
    openPath: (filePath) => ipcRenderer.invoke('shell:openPath', filePath),
    openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  },
  
  // 路径操作
  path: {
    getDownloads: () => ipcRenderer.invoke('path:getDownloads'),
    getDesktop: () => ipcRenderer.invoke('path:getDesktop'),
    getDocuments: () => ipcRenderer.invoke('path:getDocuments'),
  },
  
  // 文件系统操作
  fs: {
    exists: (filePath) => ipcRenderer.invoke('fs:exists', filePath),
    mkdir: (dirPath, options) => ipcRenderer.invoke('fs:mkdir', dirPath, options),
  },
});

// 监听来自主进程的消息
ipcRenderer.on('app:message', (event, message) => {
  console.log('Message from main:', message);
});
