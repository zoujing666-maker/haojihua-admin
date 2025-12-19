import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import { autoUpdater } from 'electron-updater';
import { join } from 'path';

// 禁用自动下载，手动控制更新流程
autoUpdater.autoDownload = false;

// 解决开发环境下的更新检测报错（仅生产环境检测更新）
const isDevelopment = process.env.NODE_ENV === 'development';

let mainWindow;

// 创建窗口函数
async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'), // 预加载脚本路径
      contextIsolation: true, // 安全最佳实践：开启上下文隔离
      nodeIntegration: false // 安全最佳实践：禁用node集成
    }
  });

  // 开发环境加载本地Vite服务
  if (isDevelopment) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
    mainWindow.webContents.openDevTools(); // 打开开发者工具
  } else {
    // 生产环境加载打包后的html文件
    mainWindow.loadFile(join(__dirname, '../../dist/index.html'));
    // 生产环境启动后检测更新
    autoUpdater.checkForUpdates();
  }
}

// 应用就绪后创建窗口
app.whenReady().then(createWindow);

// 监听更新可用事件
autoUpdater.on('update-available', (info) => {
  // 向渲染进程发送更新可用的消息
  mainWindow.webContents.send('update-available', info);
  // 也可以直接弹出系统对话框
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: '发现新版本',
    message: `当前版本：${app.getVersion()}，最新版本：${info.version}`,
    buttons: ['立即更新', '稍后']
  }).then((result) => {
    if (result.response === 0) {
      // 用户选择更新，开始下载更新包
      autoUpdater.downloadUpdate();
      mainWindow.webContents.send('update-download-start');
    }
  });
});

// 监听更新不可用事件
autoUpdater.on('update-not-available', (info) => {
  mainWindow.webContents.send('update-not-available', info);
});

// 监听下载进度事件
autoUpdater.on('download-progress', (progress) => {
  // 发送下载进度到渲染进程
  mainWindow.webContents.send('update-download-progress', progress);
});

// 监听更新包下载完成事件
autoUpdater.on('update-downloaded', (info) => {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: '更新包下载完成',
    message: '是否立即重启应用安装更新？',
    buttons: ['是', '稍后']
  }).then((result) => {
    if (result.response === 0) {
      // 退出并安装更新
      autoUpdater.quitAndInstall();
    }
  });
});

// 监听更新错误事件
autoUpdater.on('error', (err) => {
  mainWindow.webContents.send('update-error', err.message);
  dialog.showErrorBox('更新失败', `更新过程中出现错误：${err.message}`);
});

// 监听渲染进程的手动检查更新请求
ipcMain.handle('check-for-updates', async () => {
  if (!isDevelopment) {
    return await autoUpdater.checkForUpdates();
  } else {
    return { message: '开发环境不检测更新' };
  }
});

// 常规窗口关闭逻辑
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
    mainWindow = null;
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});