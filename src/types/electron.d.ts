// Electron API 类型定义

export interface ElectronAPI {
  app: {
    getVersion: () => Promise<string>;
    getPlatform: () => Promise<string>;
    isElectron: () => Promise<boolean>;
    install: () => Promise<{ success: boolean }>;
  };
  window: {
    minimize: () => Promise<void>;
    maximize: () => Promise<void>;
    close: () => Promise<void>;
  };
  dialog: {
    selectFile: (options?: {
      filters?: { name: string; extensions: string[] }[];
      title?: string;
    }) => Promise<{
      canceled: boolean;
      filePaths?: string[];
    }>;
    selectSavePath: (options?: {
      defaultPath?: string;
      filters?: { name: string; extensions: string[] }[];
      title?: string;
    }) => Promise<{
      canceled: boolean;
      filePath?: string;
    }>;
    showMessage: (options?: {
      type?: 'info' | 'error' | 'question' | 'warning' | 'none';
      title?: string;
      message?: string;
      detail?: string;
      buttons?: string[];
    }) => Promise<{ response: number }>;
  };
  shell: {
    showItemInFolder: (filePath: string) => Promise<void>;
    openPath: (filePath: string) => Promise<string>;
    openExternal: (url: string) => Promise<void>;
  };
  path: {
    getDownloads: () => Promise<string>;
    getDesktop: () => Promise<string>;
    getDocuments: () => Promise<string>;
  };
  fs: {
    exists: (filePath: string) => Promise<boolean>;
    mkdir: (dirPath: string, options?: { recursive?: boolean }) => Promise<{ success: boolean; error?: string }>;
  };
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI;
  }
}

export {};
