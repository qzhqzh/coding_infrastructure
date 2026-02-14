export interface EditorConfig {
  name: string;
  id: string;
  configPaths: string[];
  configFormat: 'json' | 'yaml' | 'toml';
}

export interface SavedConfig {
  id: string;
  name: string;
  editor: string;
  timestamp: number;
  configs: Record<string, unknown>[];
  description?: string;
}

export interface PresetConfig {
  id: string;
  name: string;
  editor: string;
  description: string;
  highlights: string[];
  configs: Record<string, unknown>[];
}

export interface ExportOptions {
  name: string;
  editor: string;
  description?: string;
}

export interface RestoreOptions {
  backupId: string;
  targetPath?: string;
}

export interface ListOptions {
  editor?: string;
}
