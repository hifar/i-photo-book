# iPhoto Book — 实现概要

概述
--
这是为本地浏览 iPhone / iCloud 下载到磁盘的照片/视频而实现的一个 Next.js 原型应用。核心目标是：提供可指定根文件夹、浏览文件夹树、展示缩略图、查看大图/视频并显示相机/位置等元数据。

主要实现内容
--
- 前端
  - `components/RootSelector.tsx`：允许用户输入并保存本地照片根路径。
  - `components/FolderTree.tsx`：左侧文件夹树视图，支持展开/折叠与选择。
  - `components/MediaGrid.tsx`：缩略图网格，懒加载与无限滚动钩子（基础实现）。
  - `components/MediaViewer.tsx`：查看器，支持图片放大、视频播放、键盘导航与元数据侧栏。
  - 页面：`app/page.tsx` 将以上组件组合为主界面。

- 后端 / 辅助库（`lib/`）
  - `lib/media.ts`：文件扫描、媒体类型判断、Live Photo 识别（图片与同名视频配对）。
  - `lib/thumbnail.ts`：缩略图生成，支持图片与视频；对 HEIC 有 `sharp` 优先，`heic-decode` 回退的处理逻辑；视频缩略由 `ffmpeg` 生成。
  - `lib/exif.ts`：使用 `exifr` 提取图片（包括 HEIC）Exif/IPTC/GPS 等信息。
  - `lib/video.ts`：通过 `fluent-ffmpeg` / `ffprobe` 提取视频宽高、时长、编码、帧率、creation_time 等。
  - `lib/metadata.ts`：整合图片/视频元数据，作为统一返回格式。

- API 路由（Server components / app router）
  - `GET /api/folders?rootPath=` — 扫描并返回文件夹树。
  - `GET /api/media?rootPath=&folderPath=` — 列出文件夹内媒体文件（排除 live-photo 的独立 video 记录）。
  - `GET /api/thumbnail?path=&rootPath=` — 返回缩略图 JPEG（二进制）。
  - `GET /api/file?path=&rootPath=` — 返回原始文件；若为 HEIC/HEIF 会尝试转换为 JPEG 以便浏览器兼容。
  - `GET /api/metadata?path=&rootPath=` — 返回抽取后的元数据 JSON。

第三方依赖与关键实现说明
--
- `sharp`：主要用于图片解码、缩放与格式转换。若 libvips 未启用 libheif，HEIC 由 `heic-decode` 回退。
- `heic-decode`：提供 HEIC 解码到 raw RGBA 数据以供 `sharp` 使用。
- `exifr`：强大的 Exif/IPTC/GPS 解析库（支持 HEIC）。
- `fluent-ffmpeg` + `@ffmpeg-installer/ffmpeg` / `@ffprobe-installer/ffprobe`：用于生成视频缩略图与获取视频元数据。注意在构建/运行时将这些包视为 server-only 依赖。

已知限制与注意点
--
- 当前实现假定 Next.js 服务器运行在可以访问用户本地文件系统的位置（桌面 app 或本机开发机器）。浏览器端无法直接访问任意本地路径，需用户在 UI 中输入并由服务端读取。
- HEIC/HEIF 的处理在不同平台上可能表现不同，推荐在目标部署环境中验证 `sharp` 是否自带 libheif；若希望更稳定，需安装系统级 libheif 或在构建中使用支持 HEIC 的 sharp 二进制。
- live photo 的检测采用同名基名配对策略（例如 `IMG_0001.JPG` + `IMG_0001.MOV`），这可以覆盖大多数由 iPhone 导出的组合，但并非 100% 可靠。

后续改进建议
--
- 在 UI 中添加文件系统浏览对话（例如 Electron 的 `dialog.showOpenDialog`）以更好地选择根目录并避免手动粘贴路径。
- 增加缩略图与大图缓存（磁盘或内存）提高响应速度。
- 增强对 RAW 格式和更多厂商元数据的支持（可集成 libraw 或专门的解析器）。
- 添加批量操作（导出、删除、标记）与更丰富的筛选/分组（按日期/地点/相机）。

测试说明
--
1. 在项目根创建一个测试目录并放入若干图片/视频（该仓库已包含 `test-photos` 示例脚本用于生成测试图片）。
2. 启动开发服务器：

```bash
npm run dev
```

3. 在 UI 的“照片根文件夹”输入框中填入绝对路径（例如 `E:\\develop\\i-photo-book\\test-photos`），点击“加载”。

4. 在左侧选择文件夹，右侧将显示缩略图；点击查看大图并检查右侧元数据是否显示正确。

文件位置参考
--
- 组件：`components/`
- 后端工具：`lib/`
- API 路由：`app/api/`

如需我继续把 UI 美化、增加搜索或打包为 Electron 桌面应用，请告诉我想优先实现的功能。
