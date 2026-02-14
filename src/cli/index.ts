import { Command } from 'commander';
import chalk from 'chalk';
import inquirer from 'inquirer';
import { ConfigManager, listSupportedEditors } from '../core';
import { SavedConfig } from '../types';
import { explainConfig, formatExplanations } from '../core/config/explainer';

const program = new Command();
const manager = new ConfigManager();

function formatDate(timestamp: number): string {
  return new Date(timestamp).toLocaleString('zh-CN');
}

async function initManager(): Promise<void> {
  await manager.init();
}

async function listBackups(editor?: string): Promise<void> {
  await initManager();
  const backups = await manager.listBackups({ editor });
  
  if (backups.length === 0) {
    console.log(chalk.yellow('暂无备份记录'));
    return;
  }
  
  console.log(chalk.bold('\n备份列表:\n'));
  backups.forEach((backup: SavedConfig, index: number) => {
    console.log(`${chalk.green(index + 1)}. ${backup.name}`);
    console.log(`   编辑器: ${backup.editor}`);
    console.log(`   时间: ${formatDate(backup.timestamp)}`);
    console.log(`   ID: ${chalk.gray(backup.id)}`);
    if (backup.description) {
      console.log(`   描述: ${backup.description}`);
    }
    console.log();
  });
}

async function exportConfig(name: string, editor: string, description?: string): Promise<void> {
  await initManager();
  
  try {
    const backup = await manager.exportConfig({ name, editor, description });
    console.log(chalk.green(`\n配置导出成功!`));
    console.log(`备份名称: ${backup.name}`);
    console.log(`备份 ID: ${chalk.cyan(backup.id)}`);
    console.log(`存储位置: ${manager.getStorageDir()}\n`);
    
    if (backup.configs && backup.configs.length > 0) {
      const explanations = explainConfig(backup.configs, editor);
      if (explanations.length > 0) {
        console.log(chalk.bold('配置解析:'));
        console.log(formatExplanations(explanations));
      }
    }
  } catch (error) {
    console.error(chalk.red(`导出失败: ${(error as Error).message}`));
    process.exit(1);
  }
}

async function restoreConfig(backupId: string): Promise<void> {
  await initManager();
  
  try {
    await manager.restoreConfig({ backupId });
    console.log(chalk.green('\n配置恢复成功!\n'));
  } catch (error) {
    console.error(chalk.red(`恢复失败: ${(error as Error).message}`));
    process.exit(1);
  }
}

async function deleteBackup(backupId: string): Promise<void> {
  await initManager();
  
  try {
    await manager.deleteBackup(backupId);
    console.log(chalk.green('\n备份删除成功!\n'));
  } catch (error) {
    console.error(chalk.red(`删除失败: ${(error as Error).message}`));
    process.exit(1);
  }
}

async function interactiveExport(): Promise<void> {
  await initManager();
  
  const editors = listSupportedEditors();
  
  const answers = await inquirer.prompt([
    {
      type: 'input',
      name: 'name',
      message: '请输入备份名称:',
      validate: (input: string) => input.trim() !== '' || '名称不能为空'
    },
    {
      type: 'list',
      name: 'editor',
      message: '请选择编辑器:',
      choices: editors.map(e => ({ name: e.name, value: e.id }))
    },
    {
      type: 'input',
      name: 'description',
      message: '请输入描述 (可选):'
    }
  ]);
  
  await exportConfig(answers.name, answers.editor, answers.description);
}

async function interactiveRestore(): Promise<void> {
  await initManager();
  
  const backups = await manager.listBackups();
  
  if (backups.length === 0) {
    console.log(chalk.yellow('暂无备份记录'));
    return;
  }
  
  const choices = backups.map(backup => ({
    name: `${backup.name} (${backup.editor}) - ${formatDate(backup.timestamp)}`,
    value: backup.id
  }));
  
  const answers = await inquirer.prompt([
    {
      type: 'list',
      name: 'backupId',
      message: '请选择要恢复的备份:',
      choices
    },
    {
      type: 'confirm',
      name: 'confirm',
      message: '确认恢复配置? 这将覆盖当前配置:',
      default: false
    }
  ]);
  
  if (answers.confirm) {
    await restoreConfig(answers.backupId);
  } else {
    console.log(chalk.yellow('已取消操作'));
  }
}

program
  .name('ci')
  .description('代码编辑器配置管理工具')
  .version('1.0.0');

program
  .command('list')
  .description('列出所有备份')
  .option('-e, --editor <editor>', '按编辑器筛选')
  .action(async (options) => {
    await listBackups(options.editor);
  });

program
  .command('export')
  .description('导出编辑器配置')
  .argument('<name>', '备份名称')
  .argument('[editor]', '编辑器 (vscode/trae)')
  .option('-d, --description <description>', '描述')
  .action(async (name, editor, options) => {
    if (!editor) {
      const editors = listSupportedEditors();
      const answers = await inquirer.prompt([
        {
          type: 'list',
          name: 'editor',
          message: '请选择编辑器:',
          choices: editors.map(e => ({ name: e.name, value: e.id }))
        }
      ]);
      editor = answers.editor;
    }
    await exportConfig(name, editor, options.description);
  });

program
  .command('restore')
  .description('恢复编辑器配置')
  .argument('<backupId>', '备份 ID')
  .action(async (backupId) => {
    await restoreConfig(backupId);
  });

program
  .command('delete')
  .description('删除备份')
  .argument('<backupId>', '备份 ID')
  .action(async (backupId) => {
    await deleteBackup(backupId);
  });

program
  .command('interactive')
  .description('交互式模式')
  .action(async () => {
    const answers = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: '请选择操作:',
        choices: [
          { name: '导出配置', value: 'export' },
          { name: '恢复配置', value: 'restore' },
          { name: '查看备份列表', value: 'list' }
        ]
      }
    ]);
    
    if (answers.action === 'export') {
      await interactiveExport();
    } else if (answers.action === 'restore') {
      await interactiveRestore();
    } else {
      await listBackups();
    }
  });

program.parse();
