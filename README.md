yarn dev
iPhoto Book — 本地 iPhone / iCloud 照片浏览器（Next.js + React + TailwindCSS）

简介
--
这是一个用于本地浏览 iPhone / iCloud 下载照片和视频的轻量客户端应用。支持常见图片/视频格式并对 iPhone 专用格式（例如 HEIC/HEIF、Live Photo）做兼容处理，能显示拍摄元数据（Exif/GPS/镜头信息）和生成缩略图供网格预览。

快速开始
--
1. 安装依赖：

```bash
npm install
```

2. 开发模式：

```bash
npm run dev
# 访问 http://localhost:3000
```

3. 生产构建：

```bash
npm run build
npm start
```

主要目录
--
- `app/` — Next.js 应用（App Router）和页面
- `components/` — React 可复用组件（RootSelector、FolderTree、MediaGrid、MediaViewer）
- `lib/` — 后端/服务端工具：文件扫描、缩略图、Exif、视频元数据等
- `app/api/` — Server Actions / API 路由：`/api/folders`、`/api/media`、`/api/thumbnail`、`/api/file`、`/api/metadata`
- `agent_doc/` — 实现概要与说明（由开发者维护）

关键功能（已实现）
--
- 指定本地根文件夹，递归列出子文件夹
- 左侧显示文件夹树，右侧显示缩略图网格
- 支持常见图片/视频格式（jpg/png/webp/heic/heif/mov/mp4 等）
- HEIC/HEIF 转换为浏览器兼容 JPEG（使用 `sharp` 或 `heic-decode` 回退）
- 视频缩略图由 `ffmpeg` 生成（via `fluent-ffmpeg` + 本地 ffmpeg 可执行文件）
- 读取 Exif/GPS/镜头信息（使用 `exifr`）并在查看器侧栏展示
- 点击缩略图可查看大图或播放视频，支持左右键切换和 Esc 关闭

运行前注意事项
--
- 本项目在服务端使用本地二进制工具：`ffmpeg` / `ffprobe`（通过 `@ffmpeg-installer/ffmpeg` / `@ffprobe-installer/ffprobe` 自动提供），若在目标环境出现问题，请确保系统可执行这些二进制或正确安装对应包。
- 对 HEIC/HEIF 的支持依赖于 `sharp` 所使用的 libvips 是否包含 libheif；若没有，会回退到 `heic-decode` 解码再由 `sharp` 转换。
- 由于项目会读取本地文件系统，请在浏览器上输入正确的本机路径（示例：`C:\\Users\\YourName\\Pictures\\iPhone`），并确保 Next.js 服务器有权限读取该路径。

API 概览
--
- `GET /api/folders?rootPath=...` — 列出根目录及子文件夹结构
- `GET /api/media?rootPath=...&folderPath=...` — 列出指定文件夹中的媒体文件
- `GET /api/thumbnail?path=...&rootPath=...` — 生成并返回缩略图（JPEG）
- `GET /api/file?path=...&rootPath=...` — 直接返回原始文件或（HEIC）转换后的 JPEG
- `GET /api/metadata?path=...&rootPath=...` — 提取并返回图片/视频元数据

调试与常见问题
--
- 如果构建/运行时报错与 `@ffprobe-installer`、`.d.ts` 或 `README.md` 相关：Next.js 会尝试处理依赖的文件，已有配置将这些 server-only 包作为 server components 外部依赖处理；若仍有构建问题，请确保使用 Node 环境并重新安装依赖。
- 若遇到安全警告，运行 `npm audit fix` 或 `npm audit` 查看详情。

开发者提示
--
- 组件位于 `components/`，后端逻辑集中在 `lib/`，API 路由在 `app/api/` 中。要扩展格式支持或优化缩略图，优先修改 `lib/thumbnail.ts` 和 `lib/media.ts`。

许可
--
此仓库为开发原型，未附带特定开源许可，如需公开发布请添加相应 LICENSE 文件。
