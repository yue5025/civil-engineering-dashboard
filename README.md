# 智慧土木 - 工程管理平台

[![React](https://img.shields.io/badge/React-19.2.0-blue)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.3-blue)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.4.1-646CFF)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4.19-38B2AC)](https://tailwindcss.com/)
[![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8)](https://web.dev/progressive-web-apps/)

土木工程可视化智慧管理平台，提供项目管理、设备监控、人员管理、安全管理等一站式解决方案。

## ✨ 功能特性

### 📊 仪表板
- 项目整体概览与关键指标
- 实时数据统计与可视化
- 快捷操作入口

### 🏗️ 项目管理
- **项目列表**：查看和管理所有工程项目
- **项目进度**：跟踪项目施工进度
- **成本控制**：项目预算与成本分析

### 🚛 设备监控
- **设备状态**：实时监控设备运行状态
- **维护保养**：设备维护计划与记录
- **使用记录**：设备使用历史记录

### 👷 人员管理
- **员工档案**：员工信息管理与查询
- **班组管理**：施工班组组织管理
- **考勤记录**：人员考勤统计与分析

### 🛡️ 安全管理
- **隐患上报**：安全隐患上报与处理
- **安全检查**：定期安全检查记录
- **事故记录**：安全事故记录与分析

### 📈 数据分析
- **进度分析**：项目进度趋势分析
- **成本分析**：项目成本结构分析
- **人员效率**：人员工作效率分析

### 📁 文档中心
- **项目文档**：项目相关文档管理
- **图纸资料**：施工图纸与技术资料
- **变更记录**：设计变更与签证记录

### ⚙️ 系统设置
- **账户设置**：个人信息与账户安全
- **通知设置**：消息通知偏好配置
- **外观设置**：主题与界面外观
- **权限管理**：用户角色与权限配置

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖
```bash
npm install
```

### 开发模式
```bash
npm run dev
```
访问 http://localhost:5173

### 构建生产版本
```bash
npm run build
```

### 预览生产版本
```bash
npm run preview
```

## 📱 PWA 支持

本应用支持渐进式 Web 应用 (PWA) 功能：

- ✅ 离线访问
- ✅ 添加到主屏幕
- ✅ 后台同步
- ✅ 推送通知（需配置）
- ✅ 自动更新

### 安装为桌面应用
1. 在浏览器中打开应用
2. 点击地址栏右侧的"安装"图标
3. 或在菜单中选择"安装智慧土木"

## 🛠️ 技术栈

- **框架**: React 19 + TypeScript
- **构建工具**: Vite 6
- **UI 组件**: shadcn/ui + Radix UI
- **样式**: Tailwind CSS
- **图表**: Recharts
- **图标**: Lucide React
- **表单**: React Hook Form + Zod
- **PWA**: Vite PWA Plugin

## 📁 项目结构

```
civil-engineering-dashboard/
├── public/                 # 静态资源
│   ├── manifest.json       # PWA 配置
│   ├── sw.js              # Service Worker
│   └── icons/             # 应用图标
├── src/
│   ├── components/        # 组件
│   │   ├── layout/        # 布局组件
│   │   └── ui/            # UI 组件
│   ├── sections/          # 页面区块
│   ├── hooks/             # 自定义 Hooks
│   ├── lib/               # 工具函数
│   ├── types/             # 类型定义
│   ├── App.tsx            # 主应用
│   └── main.tsx           # 入口文件
├── index.html
├── vite.config.ts
├── tailwind.config.js
└── package.json
```

## 🌐 浏览器支持

- Chrome >= 90
- Firefox >= 88
- Safari >= 14
- Edge >= 90

## 📝 更新日志

### v1.0.0 (2026-03-27)
- ✨ 初始版本发布
- ✨ 完整的二级菜单系统
- ✨ 7 大功能模块，24 个子功能
- ✨ PWA 支持
- ✨ 响应式设计

## 📄 许可证

MIT License

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

Made with ❤️ by 智慧土木团队
