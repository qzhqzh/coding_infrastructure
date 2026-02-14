# Trae 配置介绍

## 配置文件位置

- **设置文件**: `settings.json`
- **快捷键文件**: `keybindings.json`
- **代码片段**: `snippets/` 目录

## 配置目录

Windows: `%APPDATA%\Trae CN\User\` 或 `%APPDATA%\Trae\User\`
macOS: `~/Library/Application Support/Trae/User/`
Linux: `~/.config/Trae/User/`

---

## 经典配置主题

### 1. Developer 配置 (developer.json)

**重点特性:**
- 默认暗色主题 (Default Dark+)
- 启用括号配对着色
- 开启代码格式化 (保存时自动格式化)
- 启用 Minimap 代码小地图
- 自动保存延迟 1 秒
- 字体启用连字 (Font Ligatures)

**适用场景:**
- 日常开发
- 需要频繁切换文件的项目

---

## 与 VSCode 的差异

Trae 与 VSCode 配置的主要差异:

1. **配置路径不同**: Trae 使用独立的配置目录
2. **主题系统**: Trae 有自己的内置主题
3. **AI 工具集成**: Trae 内置 AI 工具相关配置

---

## 安装预设

手动复制配置文件到 Trae 配置目录:

```bash
# Windows (中文版)
%APPDATA%\Trae CN\User\

# Windows (英文版)
%APPDATA%\Trae\User\
```

或者使用本工具导入:

```bash
# 导出当前配置
ci export my-trae-config trae
```
