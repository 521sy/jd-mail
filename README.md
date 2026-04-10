# JD Mall - 京东风格商城

一个基于 React 的商城管理后台，包含产品管理、仓库地图、数据增删改查等功能。

## 功能特性

- [x] 产品增删改查 (CRUD)
- [x] 页面水印效果
- [x] 虚拟列表（大数据优化）
- [x] 腾讯地图仓库标记
- [x] 响应式设计
- [x] 京东红主题配色

## 技术栈

- **框架**: React 18
- **构建工具**: Vite 5
- **虚拟列表**: @tanstack/react-virtual
- **图标**: react-icons
- **地图**: 腾讯地图 JavaScript API

## 快速开始

```bash
# 安装依赖
pnpm install

# 启动开发服务器
pnpm dev

# 构建生产版本
pnpm build
```

## 项目结构

```
jd-mall/
├── public/                 # 静态资源（直接复制到dist）
│   ├── vite.svg
│   └── robots.txt
├── src/
│   ├── assets/            # 资源文件（经过打包处理）
│   ├── components/         # React组件
│   │   ├── common/        # 通用组件
│   │   │   ├── Button     # 按钮
│   │   │   ├── Input      # 输入框/文本域/选择框
│   │   │   ├── Modal      # 模态框
│   │   │   ├── Watermark  # 水印
│   │   │   └── VirtualList # 虚拟列表
│   │   ├── product/       # 产品模块
│   │   │   ├── ProductCard
│   │   │   ├── ProductForm
│   │   │   └── ProductList
│   │   ├── map/            # 地图模块
│   │   │   └── StoreMap
│   │   └── layout/         # 布局组件
│   │       └── Header
│   ├── context/            # React Context
│   │   └── ProductContext   # 产品数据管理
│   ├── hooks/              # 自定义Hooks
│   │   └── useWatermark
│   ├── pages/              # 页面组件（预留）
│   ├── utils/              # 工具函数
│   │   └── format
│   ├── App.jsx             # 应用根组件
│   ├── App.css
│   ├── main.jsx            # 入口文件
│   └── index.css           # 全局样式
├── index.html              # HTML模板
├── vite.config.js          # Vite配置
└── package.json
```

## 地图配置

如需使用高德地图标记功能，请：

1. 访问 [高德开放平台](https://lbs.amap.com/) 注册账号
2. 申请 Web JavaScript API 密钥
3. 在 `src/components/map/StoreMap.jsx` 中替换 `VITE_AMAP_KEY`

## 许可证

MIT
