# MarkLens - 企业级Markdown编辑器

> 现代化的企业级Markdown编辑器，提供专业的文档编辑和管理解决方案

## 📋 项目概述

MarkLens 是一款专为企业和专业用户设计的现代化Markdown编辑器，提供所见即所得的编辑体验、强大的文件管理功能和企业级的可靠性。

### 🎯 产品定位
- **企业文档平台**：适用于技术文档、产品说明、内部知识库
- **专业写作工具**：支持学术论文、技术博客、项目文档
- **团队协作平台**：多人协作编辑，版本管理，权限控制

## ✨ 核心功能

### 📝 编辑器功能
- **所见即所得编辑**：实时Markdown渲染，无需模式切换
- **智能语法助手**：自动补全、语法检查、错误提示
- **多种编辑模式**：编辑模式、预览模式、分屏模式
- **快捷操作工具栏**：常用格式快速插入

### 📁 文件管理
- **树形文件浏览器**：层级目录结构，支持拖拽操作
- **高级搜索功能**：全文搜索、文件名搜索、标签筛选
- **智能标签系统**：文件分类标记，快速定位
- **文件状态管理**：修改状态、版本记录、备份恢复

### 🎨 界面与体验
- **现代化UI设计**：简洁美观，符合现代设计标准
- **深浅色主题**：支持主题切换，护眼模式
- **响应式布局**：适配各种屏幕尺寸
- **自定义配置**：个性化设置，工作空间定制

### 🛠️ 高级特性
- **数学公式支持**：KaTeX渲染，支持复杂数学表达式
- **代码语法高亮**：100+编程语言支持
- **表格可视化编辑**：拖拽编辑，实时预览
- **图片处理**：支持拖拽上传、粘贴插入、自动上传图床
- **图床集成**：集成Cloudflare R2存储桶，获取永久CDN链接
- **智能压缩**：自动压缩大图片，优化上传速度
- **导出功能**：支持PDF、HTML、Word等多种格式

## 🏗️ 技术架构

### 前端技术栈
```
React 18 + TypeScript     # 核心框架
Vite 5                    # 构建工具
Zustand                   # 状态管理
Tailwind CSS              # 样式系统
Monaco Editor             # 代码编辑器
```

### 核心依赖
```
markdown-it               # Markdown解析
KaTeX                     # 数学公式渲染
highlight.js              # 代码高亮
Lucide React              # 图标库
Electron                  # 桌面应用
```

## 📁 项目结构

```
MarkLens/
├── src/                          # 源代码目录
│   ├── components/               # React组件
│   │   ├── editor/              # 编辑器相关组件
│   │   │   ├── Editor.tsx       # 主编辑器
│   │   │   ├── Toolbar.tsx      # 工具栏
│   │   │   └── Preview.tsx      # 预览组件
│   │   ├── layout/              # 布局组件
│   │   │   ├── Header.tsx       # 头部导航
│   │   │   ├── Sidebar.tsx      # 侧边栏
│   │   │   └── StatusBar.tsx    # 状态栏
│   │   ├── SearchModal.tsx      # 搜索功能
│   │   ├── SettingsPanel.tsx    # 设置面板
│   │   ├── TagManager.tsx       # 标签管理
│   │   └── (已移除前端图床配置界面)
│   │   └── Toast.tsx            # 消息提示
│   ├── store/                   # 状态管理
│   │   └── index.ts             # Zustand store
│   ├── utils/                   # 工具函数
│   │   ├── markdown.ts          # Markdown处理
│   │   ├── file.ts              # 文件操作
│   │   ├── imageUpload.ts       # 图片上传服务
│   │   └── export.ts            # 导出功能
│   ├── types/                   # TypeScript类型定义
│   │   └── index.ts             # 全局类型
│   ├── styles/                  # 样式文件
│   │   └── index.css            # 主样式文件
│   ├── hooks/                   # 自定义Hooks
│   ├── App.tsx                  # 应用主组件
│   └── main.tsx                 # 应用入口
├── electron/                    # Electron主进程
├── public/                      # 静态资源
├── scripts/                     # 构建脚本
├── docs/                        # 项目文档
│   ├── IMAGE_UPLOAD.md          # 图片上传功能说明
│   └── CLOUDFLARE_R2_SETUP.md   # Cloudflare R2配置指南
└── dist/                        # 构建输出
```

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 8.0.0 或 pnpm >= 7.0.0

### 本地开发
```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问应用
# http://localhost:5173
```

### 构建部署
```bash
# 构建Web版本
npm run build

# 构建桌面应用
npm run build:electron

# 预览生产版本
npm run preview
```

## 🔧 配置说明

### 应用配置
```javascript
// vite.config.ts - 构建配置
// tailwind.config.js - 样式配置
// tsconfig.json - TypeScript配置
```

### 功能配置
- **主题设置**：支持自定义色彩方案
- **编辑器配置**：字体、行高、缩进等
- **快捷键绑定**：自定义操作快捷键
- **插件扩展**：支持功能插件扩展

## 📊 性能指标

- **启动时间**：< 2秒
- **文件加载**：< 100ms (中等文档)
- **实时渲染**：< 16ms (60fps)
- **内存占用**：< 200MB (基础功能)

## 🔒 安全特性

- **本地存储**：数据存储在本地，保护隐私
- **文件加密**：支持敏感文档加密存储
- **访问控制**：权限管理，用户认证
- **安全审计**：操作日志记录

## 📈 版本信息

当前版本：**v1.0.0**

### 版本历程
- **v1.0.0** - 初始版本，核心功能完整实现
- **v0.9.x** - Beta版本，功能测试和优化
- **v0.8.x** - Alpha版本，基础架构搭建

## 📞 技术支持

如需技术支持或定制开发，请联系开发团队：

- **项目负责人**：[项目经理姓名]
- **技术负责人**：[技术负责人姓名]
- **联系邮箱**：[support@company.com]

---

© 2024 MarkLens. All rights reserved. | 企业级Markdown编辑解决方案 