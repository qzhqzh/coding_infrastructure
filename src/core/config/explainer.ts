export interface ConfigExplanation {
  key: string;
  value: unknown;
  description: string;
  category: string;
}

export interface EditorConfigSchema {
  [key: string]: {
    description: string;
    category: string;
    defaultValue?: unknown;
  };
}

export const VSCODE_SCHEMA: EditorConfigSchema = {
  'editor.fontSize': {
    description: '编辑器字体大小',
    category: '编辑器外观',
    defaultValue: 14
  },
  'editor.fontFamily': {
    description: '编辑器字体系列',
    category: '编辑器外观'
  },
  'editor.tabSize': {
    description: '制表符宽度',
    category: '编辑器行为',
    defaultValue: 4
  },
  'editor.formatOnSave': {
    description: '保存时自动格式化代码',
    category: '编辑器行为'
  },
  'editor.minimap.enabled': {
    description: '显示代码缩略图',
    category: '编辑器外观'
  },
  'editor.bracketPairColorization.enabled': {
    description: '括号配对着色',
    category: '编辑器外观'
  },
  'workbench.colorTheme': {
    description: '工作区颜色主题',
    category: '工作区'
  },
  'files.autoSave': {
    description: '自动保存模式',
    category: '文件',
    defaultValue: 'off'
  },
  'terminal.integrated.fontSize': {
    description: '终端字体大小',
    category: '终端'
  },
  'git.autofetch': {
    description: '自动获取远程更新',
    category: 'Git'
  }
};

export const TRAE_SCHEMA: EditorConfigSchema = {
  'AI.toolcall.confirmMode': {
    description: 'AI 工具调用确认模式 (autoRun=自动执行, confirm=确认后执行)',
    category: 'AI 工具'
  },
  'AI.toolcall.v2.ide.mcp.autoRun': {
    description: 'MCP 工具自动运行模式 (alwaysRun=始终运行, confirm=需确认)',
    category: 'AI 工具'
  },
  'AI.toolcall.v2.ide.command.mode': {
    description: '命令执行模式 (blacklist=黑名单模式, whitelist=白名单模式)',
    category: 'AI 工具'
  },
  'editor.fontSize': {
    description: '编辑器字体大小',
    category: '编辑器外观',
    defaultValue: 14
  },
  'editor.fontFamily': {
    description: '编辑器字体系列',
    category: '编辑器外观'
  },
  'workbench.colorTheme': {
    description: '工作区颜色主题',
    category: '工作区'
  }
};

export function explainConfig(
  configs: Record<string, unknown>[],
  editor: string
): ConfigExplanation[] {
  const schema = editor.toLowerCase() === 'trae' ? TRAE_SCHEMA : VSCODE_SCHEMA;
  const explanations: ConfigExplanation[] = [];

  for (const config of configs) {
    const data = config.data as Record<string, unknown>;
    if (!data) continue;

    for (const [key, value] of Object.entries(data)) {
      const schemaInfo = schema[key];
      
      if (schemaInfo) {
        explanations.push({
          key,
          value,
          description: schemaInfo.description,
          category: schemaInfo.category
        });
      } else {
        explanations.push({
          key,
          value,
          description: '(未知配置项)',
          category: '其他'
        });
      }
    }
  }

  return explanations;
}

export function groupByCategory(explanations: ConfigExplanation[]): Map<string, ConfigExplanation[]> {
  const grouped = new Map<string, ConfigExplanation[]>();
  
  for (const exp of explanations) {
    const category = exp.category;
    if (!grouped.has(category)) {
      grouped.set(category, []);
    }
    grouped.get(category)!.push(exp);
  }
  
  return grouped;
}

export function formatExplanations(explanations: ConfigExplanation[]): string {
  const grouped = groupByCategory(explanations);
  let output = '\n';
  
  for (const [category, items] of grouped) {
    output += `【${category}】\n`;
    for (const item of items) {
      const valueStr = typeof item.value === 'object' 
        ? JSON.stringify(item.value) 
        : String(item.value);
      output += `  • ${item.key}: ${valueStr}\n`;
      output += `    说明: ${item.description}\n`;
    }
    output += '\n';
  }
  
  return output;
}
