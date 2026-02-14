import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import * as path from 'path';
import { ConfigManager, getEditorAdapter, listSupportedEditors } from '../core';
import { SavedConfig } from '../types';
import { explainConfig } from '../core/config/explainer';

let mainWindow: BrowserWindow | null = null;
const manager = new ConfigManager();

console.log('[GUI] ConfigManager storageDir:', manager.getStorageDir());

async function createWindow(): Promise<void> {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 700,
    minWidth: 600,
    minHeight: 500,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: '编辑器配置管理工具',
    backgroundColor: '#1e1e1e'
  });

  const htmlPath = path.join(__dirname, 'index.html');
  await mainWindow.loadFile(htmlPath);
  
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

async function initApp(): Promise<void> {
  await manager.init();
}

app.whenReady().then(async () => {
  await initApp();
  await createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('list-backups', async (_event, editor?: string) => {
  return await manager.listBackups({ editor });
});

ipcMain.handle('export-config', async (_event, name: string, editor: string, description?: string) => {
  const backup = await manager.exportConfig({ name, editor, description });
  const explanations = explainConfig(backup.configs, editor);
  return { backup, explanations };
});

ipcMain.handle('restore-config', async (_event, backupId: string) => {
  await manager.restoreConfig({ backupId });
  return { success: true };
});

ipcMain.handle('delete-config', async (_event, backupId: string) => {
  await manager.deleteBackup(backupId);
  return { success: true };
});

ipcMain.handle('get-backup', async (_event, backupId: string) => {
  return await manager.getBackup(backupId);
});

ipcMain.handle('get-supported-editors', async () => {
  return listSupportedEditors();
});

ipcMain.handle('show-confirm-dialog', async (_event, message: string) => {
  const result = await dialog.showMessageBox(mainWindow!, {
    type: 'question',
    buttons: ['确认', '取消'],
    defaultId: 1,
    message
  });
  return result.response === 0;
});
