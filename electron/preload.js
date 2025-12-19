import { contextBridge, ipcRenderer } from 'electron';

// 向渲染进程暴露安全的API接口
contextBridge.exposeInMainWorld('electronAPI', {
  // 手动检查更新（调用主进程的方法）
  checkForUpdates: () => ipcRenderer.invoke('check-for-updates'),
  // 监听更新可用事件
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (event, info) => callback(info)),
  // 监听更新不可用事件
  onUpdateNotAvailable: (callback) => ipcRenderer.on('update-not-available', (event, info) => callback(info)),
  // 监听下载进度事件
  onUpdateDownloadProgress: (callback) => ipcRenderer.on('update-download-progress', (event, progress) => callback(progress)),
  // 监听更新错误事件
  onUpdateError: (callback) => ipcRenderer.on('update-error', (event, message) => callback(message)),
  // 监听下载开始事件
  onUpdateDownloadStart: (callback) => ipcRenderer.on('update-download-start', callback),
  // 移除事件监听（防止内存泄漏）
  removeAllListeners: () => {
    ipcRenderer.removeAllListeners('update-available');
    ipcRenderer.removeAllListeners('update-not-available');
    ipcRenderer.removeAllListeners('update-download-progress');
    ipcRenderer.removeAllListeners('update-error');
    ipcRenderer.removeAllListeners('update-download-start');
  }
});