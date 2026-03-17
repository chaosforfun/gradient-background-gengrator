# Gradient Background Generator

一个强大的 Next.js 应用程序，用于创建精美的 SVG 渐变背景，支持实时预览和智能色彩推荐。

## 功能特性

- **实时预览**: 修改颜色时即时看到渐变效果更新
- **智能色彩选择**: 
  - **自由选择模式**: 在色轮上同时选择两种颜色，支持拖拽调整
  - **推荐选择模式**: 基于色彩理论智能推荐最佳配色方案
- **配色算法**: 实现8种经典配色方案
  - 互补色 (Complementary)
  - 类似色 (Analogous)
  - 三角色 (Triadic)
  - 分裂互补色 (Split Complementary)
  - 四角色 (Tetradic)
  - 单色 (Monochromatic)
  - 方形色 (Square)
  - 双分裂互补色 (Double Split)
- **预设模板**: 选择专业设计的配色组合
- **API 集成**: 通过 REST API 程序化生成渐变
- **SVG 导出**: 下载高质量的 SVG 文件
- **响应式设计**: 完美适配桌面和移动设备

## 快速开始

### 开发环境

运行 Next.js 开发服务器：

```bash
npm run dev
```

在浏览器中打开 [http://localhost:3000](http://localhost:3000) 查看结果。

你可以通过修改 `app/page.tsx` 来编辑页面，页面会自动更新。

### 预览

在 Cloudflare 运行时本地预览应用：

```bash
npm run preview
```

### 部署

部署应用到 Cloudflare：

```bash
npm run deploy
```

## 色彩选择模块

### 自由选择模式

在色轮上直观地选择两种颜色：
- 支持鼠标拖拽调整颜色位置
- 支持触摸操作（移动设备）
- 实时显示颜色坐标和色值
- 可通过输入框精确设置颜色值

### 推荐选择模式

选择一个基础颜色，系统将基于色彩理论推荐最佳配色方案：

**智能推荐算法**
- 低饱和度色彩 → 推荐单色方案
- 高饱和度色彩 → 推荐类似色方案
- 中等明度色彩 → 推荐三角色方案
- 其他情况 → 推荐互补色方案

**配色方案说明**

| 方案 | 描述 | 适用场景 |
|------|------|----------|
| 互补色 | 色轮上相对的两个颜色 | 需要强烈对比 |
| 类似色 | 色轮上相邻的颜色 | 追求和谐统一 |
| 三角色 | 色轮上等距的三个颜色 | 平衡且丰富 |
| 分裂互补色 | 基础色加互补色两侧的颜色 | 对比但和谐 |
| 四角色 | 两组互补色 | 色彩丰富 |
| 单色 | 同一色相的不同明度 | 简洁优雅 |
| 方形色 | 色轮上等距的四个颜色 | 多样平衡 |
| 双分裂互补色 | 两组分裂互补色 | 层次丰富 |

## API 使用

通过 REST API 程序化生成渐变：

```
GET https://gbg.nuclearrockstone.xyz/api?colors=hex_FF0000&colors=hex_00FF00&width=800&height=600
```

### 参数说明

- `colors`: 十六进制颜色，带 `hex_` 前缀（例如 `hex_FF0000` 表示红色）
- `width`: 图片宽度（100-2000 像素）
- `height`: 图片高度（100-2000 像素）

## 项目结构

```
src/
├── app/
│   ├── api/
│   │   └── route.ts          # API 路由
│   ├── globals.css           # 全局样式
│   ├── layout.tsx            # 根布局
│   └── page.tsx              # 主页面
├── components/
│   ├── ui/                   # UI 组件
│   ├── ColorWheel.tsx        # 色轮组件
│   └── ColorPicker.tsx       # 色彩选择器组件
├── hooks/
│   └── useGradientGenerator.tsx  # 渐变生成 Hook
├── lib/
│   ├── services/
│   │   └── gradientGenerator.ts  # 渐变生成服务
│   ├── colorHarmony.ts       # 色彩和谐算法
│   ├── constants.ts          # 常量定义
│   └── utils.ts              # 工具函数
└── __tests__/
    └── colorHarmony.test.ts  # 色彩算法测试
```

## 测试

### 运行测试

项目包含完整的色彩算法测试套件：

```bash
# 运行所有测试
npm test

# 或者在浏览器控制台中运行
# 打开开发者工具，输入：
runColorTests()
```

### 测试覆盖

- **颜色转换**: HEX ↔ HSL 双向转换
- **配色算法**: 8种配色方案的准确性验证
- **智能推荐**: 根据色彩特性推荐合适的方案
- **对比度计算**: 颜色对比度计算
- **明度检测**: 深色/浅色判断

## 技术栈

- **框架**: Next.js 15 + React 19
- **语言**: TypeScript
- **样式**: Tailwind CSS 4
- **UI组件**: Radix UI + Lucide Icons
- **部署**: Cloudflare Pages

## 自定义域名

部署后的应用可通过以下地址访问：

**https://gbg.nuclearrockstone.xyz**

配置 DNS 和 Cloudflare 设置（添加适当的 CNAME/A 记录并将域名路由到 Cloudflare 部署）。

## 了解更多

要了解更多关于 Next.js 的信息，请查看以下资源：

- [Next.js 文档](https://nextjs.org/docs) - 了解 Next.js 的功能和 API
- [学习 Next.js](https://nextjs.org/learn) - 交互式 Next.js 教程

你可以查看 [Next.js GitHub 仓库](https://github.com/vercel/next.js) - 欢迎提供反馈和贡献！

## License

MIT License
