# VSCode 配置介绍

## 配置文件位置

- **设置文件**: `settings.json`
- **快捷键文件**: `keybindings.json`
- **代码片段**: `snippets/` 目录

## 经典配置主题

### 1. Developer 配置 (developer.json)

**重点特性:**
- 现代化的暗色主题 (One Dark Pro)
- 启用括号配对着色和缩进参考线
- 开启代码格式化 (保存时自动格式化)
- 启用 Minimap 代码小地图
- 自动保存延迟 1 秒
- 字体启用连字 (Font Ligatures)
- 智能代码建议

**适用场景:**
- 日常开发
- 需要频繁切换文件的项目
- 追求美观和效率平衡

---

### 2. Minimalist 配置 (minimalist.json)

**重点特性:**
- 极简 Monokai 主题
- 更大的字号 (16px) 和行高
- 行内光标样式 (线形光标)
- 完整的行高亮显示
- 顶部显示代码片段建议
- 启用内联建议 (Inline Suggest)
- 文件末尾自动清理

**适用场景:**
- 专注于代码阅读
- 需要更大可视区域的场景
- 追求简洁界面

---

### 3. Web Dev 配置 (webdev.json)

**重点特性:**
- Prettier + ESLint 集成
- 保存时自动修复和格式化
- TypeScript/JavaScript 智能提示
- Vue 文件支持
- 自动导入优化

**适用场景:**
- 前端开发
- React/Vue/TypeScript 项目

---

### 4. Speed 配置 (speed.json)

**重点特性:**
- 极简界面，隐藏侧边栏
- 相对行号显示
- 块状光标
- 禁用所有建议提示
- 关闭 Minimap (可选开启)
- 终端回溯 5000 行

**适用场景:**
- 纯键盘操作
- 追求最高效率
- 专注代码编写

---

### 5. 快捷键配置 (keybindings.json)

**核心快捷键:**
- `Ctrl+Shift+P` / `F1`: 命令面板
- `Ctrl+P`: 快速打开文件
- `Ctrl+B`: 切换侧边栏
- `Ctrl+~`: 切换终端
- `Ctrl+/`: 注释代码
- `Alt+Up/Down`: 移动代码行
- `Ctrl+D`: 多选相同内容

---

## 安装预设

手动复制配置文件到 VSCode 配置目录:

```bash
# Windows
%APPDATA%\Code\User\

# macOS
~/Library/Application Support/Code/User/

# Linux
~/.config/Code/User/
```

或者使用本工具导入:

```bash
# 导出当前配置
ci export my-vscode-config vscode

# 手动复制 presets/vscode/ 下的配置文件
```
