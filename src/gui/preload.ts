const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  listBackups: (editor?: string) => ipcRenderer.invoke('list-backups', editor),
  exportConfig: (name: string, editor: string, description?: string) => 
    ipcRenderer.invoke('export-config', name, editor, description),
  restoreConfig: (backupId: string) => ipcRenderer.invoke('restore-config', backupId),
  deleteConfig: (backupId: string) => ipcRenderer.invoke('delete-config', backupId),
  getBackup: (backupId: string) => ipcRenderer.invoke('get-backup', backupId),
  getSupportedEditors: () => ipcRenderer.invoke('get-supported-editors'),
  showConfirmDialog: (message: string) => ipcRenderer.invoke('show-confirm-dialog', message)
});
