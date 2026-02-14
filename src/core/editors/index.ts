import * as os from 'os';
import * as path from 'path';
import * as fs from 'fs-extra';

export abstract class EditorAdapter {
  abstract readonly id: string;
  abstract readonly name: string;
  abstract readonly configPaths: string[];
  abstract readonly configFormat: 'json' | 'yaml' | 'toml';

  abstract getConfigDir(): string;

  async exportConfigs(): Promise<Record<string, unknown>[]> {
    const configs: Record<string, unknown>[] = [];
    
    for (const configPath of this.configPaths) {
      const expandedPath = this.expandPath(configPath);
      
      if (await fs.pathExists(expandedPath)) {
        const content = await fs.readJson(expandedPath);
        configs.push({
          path: configPath,
          data: content
        });
      }
    }
    
    return configs;
  }

  async importConfigs(configs: Record<string, unknown>[]): Promise<void> {
    for (const config of configs) {
      const configPath = this.expandPath(config.path as string);
      await fs.ensureDir(path.dirname(configPath));
      await fs.writeJson(configPath, config.data, { spaces: 2 });
    }
  }

  protected expandPath(relativePath: string): string {
    const homeDir = os.homedir();
    return relativePath.replace(/^~/, homeDir);
  }

  getConfigFiles(): string[] {
    return this.configPaths;
  }
}

export function getEditorAdapter(editorId: string): EditorAdapter {
  switch (editorId.toLowerCase()) {
    case 'vscode':
    case 'code':
    case 'vsc':
      return new VSCodeAdapter();
    case 'trae':
      return new TraeAdapter();
    default:
      throw new Error(`Unsupported editor: ${editorId}`);
  }
}

export function listSupportedEditors(): { id: string; name: string }[] {
  return [
    { id: 'vscode', name: 'Visual Studio Code' },
    { id: 'trae', name: 'Trae' }
  ];
}

class VSCodeAdapter extends EditorAdapter {
  readonly id = 'vscode';
  readonly name = 'Visual Studio Code';
  readonly configFormat: 'json' = 'json';

  getConfigDir(): string {
    const homeDir = os.homedir();
    if (process.platform === 'win32') {
      return path.join(homeDir, 'AppData', 'Roaming', 'Code', 'User');
    } else if (process.platform === 'darwin') {
      return path.join(homeDir, 'Library', 'Application Support', 'Code', 'User');
    } else {
      return path.join(homeDir, '.config', 'Code', 'User');
    }
  }

  get configPaths(): string[] {
    const configDir = this.getConfigDir();
    return [
      path.join(configDir, 'settings.json'),
      path.join(configDir, 'keybindings.json'),
      path.join(configDir, 'snippets', '*.json')
    ];
  }
}

class TraeAdapter extends EditorAdapter {
  readonly id = 'trae';
  readonly name = 'Trae';
  readonly configFormat: 'json' = 'json';

  private resolveConfigDir(): string {
    const homeDir = os.homedir();
    const baseDir = path.join(homeDir, 'AppData', 'Roaming');
    
    if (process.platform === 'win32') {
      const possibleDirs = ['Trae', 'Trae CN', 'TraeAI'];
      for (const dir of possibleDirs) {
        const configDir = path.join(baseDir, dir, 'User');
        if (fs.existsSync(configDir)) {
          return configDir;
        }
      }
      return path.join(baseDir, 'Trae', 'User');
    } else if (process.platform === 'darwin') {
      return path.join(homeDir, 'Library', 'Application Support', 'Trae', 'User');
    } else {
      return path.join(homeDir, '.config', 'Trae', 'User');
    }
  }

  getConfigDir(): string {
    return this.resolveConfigDir();
  }

  get configPaths(): string[] {
    const configDir = this.resolveConfigDir();
    return [
      path.join(configDir, 'settings.json'),
      path.join(configDir, 'keybindings.json'),
      path.join(configDir, 'snippets', '*.json')
    ];
  }
}
