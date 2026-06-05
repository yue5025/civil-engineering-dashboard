const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');

// 保持窗口对象的全局引用，防止被垃圾回收
let mainWindow;

// 判断是否为开发环境
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

function createWindow() {
  // 创建浏览器窗口
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    titleBarStyle: 'default',
    show: false, // 先不显示，等加载完成再显示
  });

  // 加载应用
  if (isDev) {
    // 开发环境：加载 Vite 开发服务器
    mainWindow.loadURL('http://localhost:5173');
    // 打开开发者工具
    mainWindow.webContents.openDevTools();
  } else {
    // 生产环境：加载打包后的文件
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  // 窗口加载完成后显示
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // 窗口关闭时清理引用
  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // 处理新窗口打开，使用系统浏览器
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// 应用就绪时创建窗口
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    // macOS: 点击 dock 图标时重新创建窗口
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

// 所有窗口关闭时退出应用
app.on('window-all-closed', () => {
  // macOS 除外
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// IPC 处理：获取应用版本
ipcMain.handle('app:getVersion', () => {
  return app.getVersion();
});

// IPC 处理：获取平台信息
ipcMain.handle('app:getPlatform', () => {
  return process.platform;
});

// IPC 处理：检查是否为 Electron 环境
ipcMain.handle('app:isElectron', () => {
  return true;
});

// IPC 处理：最小化窗口
ipcMain.handle('window:minimize', () => {
  if (mainWindow) {
    mainWindow.minimize();
  }
});

// IPC 处理：最大化/还原窗口
ipcMain.handle('window:maximize', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

// IPC 处理：关闭窗口
ipcMain.handle('window:close', () => {
  if (mainWindow) {
    mainWindow.close();
  }
});

// IPC 处理：选择文件
ipcMain.handle('dialog:selectFile', async (event, options) => {
  if (!mainWindow) return { canceled: true };
  
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: options?.filters || [
      { name: '所有文件', extensions: ['*'] },
    ],
    ...options,
  });
  
  return result;
});

// IPC 处理：选择保存路径
ipcMain.handle('dialog:selectSavePath', async (event, options) => {
  if (!mainWindow) return { canceled: true };
  
  const result = await dialog.showSaveDialog(mainWindow, {
    ...options,
  });
  
  return result;
});

// IPC 处理：显示消息框
ipcMain.handle('dialog:showMessage', async (event, options) => {
  if (!mainWindow) return { response: 0 };
  
  const result = await dialog.showMessageBox(mainWindow, {
    type: 'info',
    buttons: ['确定'],
    defaultId: 0,
    ...options,
  });
  
  return result;
});

// IPC 处理：在资源管理器中显示文件
ipcMain.handle('shell:showItemInFolder', (event, filePath) => {
  shell.showItemInFolder(filePath);
});

// IPC 处理：打开文件
ipcMain.handle('shell:openPath', async (event, filePath) => {
  const result = await shell.openPath(filePath);
  return result;
});

// IPC 处理：打开外部链接
ipcMain.handle('shell:openExternal', (event, url) => {
  shell.openExternal(url);
});

// IPC 处理：获取下载目录
ipcMain.handle('path:getDownloads', () => {
  return path.join(os.homedir(), 'Downloads');
});

// IPC 处理：获取桌面目录
ipcMain.handle('path:getDesktop', () => {
  return path.join(os.homedir(), 'Desktop');
});

// IPC 处理：获取文档目录
ipcMain.handle('path:getDocuments', () => {
  return path.join(os.homedir(), 'Documents');
});

// IPC 处理：检查路径是否存在
ipcMain.handle('fs:exists', (event, filePath) => {
  return fs.existsSync(filePath);
});

// IPC 处理：创建目录
ipcMain.handle('fs:mkdir', (event, dirPath, options) => {
  try {
    fs.mkdirSync(dirPath, { recursive: true, ...options });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// 处理安装请求
ipcMain.handle('app:install', async () => {
  // 在 Electron 环境中，应用已经"安装"了
  // 这里可以显示一个提示，告诉用户应用已经安装
  await dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: '应用已安装',
    message: '智慧土木工程管理平台已安装',
    detail: '您可以通过开始菜单或桌面快捷方式启动应用。',
    buttons: ['确定'],
  });
  return { success: true };
});
