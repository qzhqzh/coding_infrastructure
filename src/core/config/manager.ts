import * as path from 'path';
import * as fs from 'fs-extra';
import { EditorAdapter, getEditorAdapter } from '../editors';
import { SavedConfig, ExportOptions, RestoreOptions, ListOptions } from '../../types';

function generateId(): string {
  return `ci_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getProjectRoot(): string {
  return path.join(__dirname, '..', '..', '..');
}

export class ConfigManager {
  private storageDir: string;

  constructor(storageDir?: string) {
    if (storageDir) {
      this.storageDir = storageDir;
    } else {
      this.storageDir = path.join(getProjectRoot(), '.ci-backups');
    }
  }

  async init(): Promise<void> {
    await fs.ensureDir(this.storageDir);
    const metadataPath = this.getMetadataPath();
    
    if (!(await fs.pathExists(metadataPath))) {
      await fs.writeJson(metadataPath, { backups: [] }, { spaces: 2 });
    }
  }

  private getMetadataPath(): string {
    return path.join(this.storageDir, 'metadata.json');
  }

  private getBackupPath(id: string): string {
    return path.join(this.storageDir, `${id}.json`);
  }

  private async readMetadata(): Promise<{ backups: SavedConfig[] }> {
    const metadataPath = this.getMetadataPath();
    return await fs.readJson(metadataPath);
  }

  private async writeMetadata(metadata: { backups: SavedConfig[] }): Promise<void> {
    const metadataPath = this.getMetadataPath();
    await fs.writeJson(metadataPath, metadata, { spaces: 2 });
  }

  async exportConfig(options: ExportOptions): Promise<SavedConfig> {
    const adapter = getEditorAdapter(options.editor);
    const configs = await adapter.exportConfigs();
    
    const backup: SavedConfig = {
      id: generateId(),
      name: options.name,
      editor: options.editor,
      timestamp: Date.now(),
      configs,
      description: options.description
    };

    await fs.writeJson(this.getBackupPath(backup.id), backup, { spaces: 2 });

    const metadata = await this.readMetadata();
    metadata.backups.push(backup);
    await this.writeMetadata(metadata);

    return backup;
  }

  async restoreConfig(options: RestoreOptions): Promise<void> {
    const metadata = await this.readMetadata();
    const backup = metadata.backups.find(b => b.id === options.backupId);
    
    if (!backup) {
      throw new Error(`Backup not found: ${options.backupId}`);
    }

    const adapter = getEditorAdapter(backup.editor);
    await adapter.importConfigs(backup.configs);
  }

  async listBackups(options: ListOptions = {}): Promise<SavedConfig[]> {
    const metadata = await this.readMetadata();
    let backups = metadata.backups;

    if (options.editor) {
      backups = backups.filter(b => b.editor === options.editor);
    }

    return backups.sort((a, b) => b.timestamp - a.timestamp);
  }

  async getBackup(backupId: string): Promise<SavedConfig | null> {
    const metadata = await this.readMetadata();
    return metadata.backups.find(b => b.id === backupId) || null;
  }

  async deleteBackup(backupId: string): Promise<void> {
    const metadata = await this.readMetadata();
    const index = metadata.backups.findIndex(b => b.id === backupId);
    
    if (index === -1) {
      throw new Error(`Backup not found: ${backupId}`);
    }

    await fs.remove(this.getBackupPath(backupId));
    metadata.backups.splice(index, 1);
    await this.writeMetadata(metadata);
  }

  getStorageDir(): string {
    return this.storageDir;
  }
}
