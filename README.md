# 视频音频合并工具

一个基于Web的视频音频合并工具，支持实时进度显示、任务队列管理和多种格式处理。

## 功能特性

- 🎥 **多格式支持**: 支持多种视频格式（MP4、AVI、MOV、MKV等）
- 🎵 **音频兼容**: 支持多种音频格式（MP3、WAV、AAC、FLAC等）
- 📊 **实时进度**: WebSocket实时进度显示和状态更新
- 🔄 **任务队列**: 智能任务队列管理，支持优先级和并发控制
- 📱 **响应式设计**: 完美支持桌面端和移动端
- ⚡ **高性能处理**: 基于FFmpeg的高效媒体处理
- 🛡️ **安全验证**: 完整的文件类型、大小和完整性验证
- 📈 **任务管理**: 任务历史、取消、重试和下载管理
- 🚦 **限流保护**: API限流和上传速度控制
- 🔧 **错误处理**: 完善的错误处理和恢复机制

## 技术栈

### 后端技术
- **框架**: Node.js + Express.js
- **实时通信**: Socket.IO
- **媒体处理**: FFmpeg + fluent-ffmpeg
- **文件处理**: Multer + fs-extra
- **任务队列**: 自定义任务队列系统
- **安全**: Helmet + CORS + 限流中间件

### 前端技术
- **UI框架**: Bootstrap 5
- **JavaScript**: 原生ES6+
- **实时通信**: Socket.IO Client
- **图标**: Bootstrap Icons

## 快速开始

### 环境要求

- **Node.js**: 16.0.0 或更高版本
- **FFmpeg**: 4.0 或更高版本（需要安装并配置到系统PATH）
- **操作系统**: Windows、macOS、Linux

### 安装步骤

1. **克隆项目**
```bash
git clone <repository-url>
cd Video_Music_Combine
```

2. **安装依赖**
```bash
npm install
```

3. **配置环境变量**
```bash
cp .env.example .env
```

编辑 `.env` 文件，配置以下参数：
```env
# 服务器配置
PORT=3000
NODE_ENV=development

# 文件配置
MAX_FILE_SIZE=500MB
UPLOAD_DIR=./uploads
OUTPUT_DIR=./output

# FFmpeg路径（如果不在系统PATH中）
FFMPEG_PATH=ffmpeg
FFPROBE_PATH=ffprobe

# 任务队列配置
MAX_CONCURRENT_TASKS=3
TASK_TIMEOUT=1800000
```

4. **启动服务**
```bash
npm start
```

5. **访问应用**
打开浏览器访问 `http://localhost:3000`

## 使用说明

### 基本操作

1. **上传文件**
   - 点击"选择视频文件"上传视频
   - 点击"选择音频文件"上传音频
   - 支持拖拽上传

2. **开始合并**
   - 选择合并质量（高质量/标准/快速/压缩）
   - 设置任务优先级（低/普通/高/紧急）
   - 点击"开始合并"按钮

3. **监控进度**
   - 实时查看处理进度
   - 查看当前处理阶段
   - 监控任务状态变化

4. **管理任务**
   - 查看任务历史
   - 取消正在处理的任务
   - 下载完成的文件
   - 删除不需要的任务

### 高级功能

- **批量处理**: 支持多个任务同时处理
- **优先级控制**: 重要任务可设置高优先级
- **断点续传**: 支持任务中断后恢复
- **自动清理**: 定期清理过期文件

## 支持格式

### 视频格式
- MP4, AVI, MOV, MKV, WMV, FLV

### 音频格式
- MP3, WAV, AAC, FLAC, OGG, M4A

## 配置说明

主要配置项在 `.env` 文件中：

```env
# 服务器端口
PORT=3000

# 文件大小限制 (默认100MB)
MAX_FILE_SIZE=100MB

# 并发任务数量
MAX_CONCURRENT_TASKS=3

# 任务超时时间 (毫秒)
TASK_TIMEOUT=300000
```

## 开发指南

### 开发模式
```bash
npm run dev
```

### 生产模式
```bash
npm run start
```

### 代码规范
- 使用 ESLint 进行代码检查
- 遵循 JavaScript Standard Style
- 使用 JSDoc 注释

### 测试
```bash
npm test
```

## 部署说明

### Docker 部署
```bash
# 构建镜像
docker build -t video-audio-merger .

# 运行容器
docker run -p 3000:3000 -v $(pwd)/uploads:/app/uploads video-audio-merger
```

### PM2 部署
```bash
# 安装 PM2
npm install -g pm2

# 启动应用
pm2 start server.js --name video-audio-merger

# 查看状态
pm2 status
```

```
Video_Music_Combine/
├── public/                    # 前端静态文件
│   ├── css/
│   │   ├── style.css         # 主样式文件
│   │   └── components.css    # 组件样式
│   ├── js/
│   │   └── app.js           # 前端主逻辑
│   └── index.html           # 主页面
├── routes/                   # 路由模块
│   ├── api.js              # API路由
│   ├── index.js            # 主路由
│   └── websocket.js        # WebSocket处理
├── middleware/              # 中间件模块
│   ├── errorHandler.js     # 错误处理中间件
│   ├── fileValidator.js    # 文件验证中间件
│   ├── rateLimiter.js      # 限流中间件
│   └── index.js            # 中间件入口
├── utils/                   # 工具模块
│   ├── fileUtils.js        # 文件处理工具
│   ├── ffmpegUtils.js      # FFmpeg处理工具
│   ├── taskUtils.js        # 任务管理工具
│   └── index.js            # 工具入口
├── uploads/                 # 上传文件目录
├── output/                  # 输出文件目录
├── temp/                    # 临时文件目录
├── docs/                    # 项目文档
├── server.js               # 服务器入口文件
├── package.json            # 项目配置
├── .env.example            # 环境变量示例
└── README.md               # 项目说明
```

## API 文档

### 任务管理 API

#### 创建任务
```http
POST /api/tasks
Content-Type: multipart/form-data

videoFile: <file>
audioFile: <file>
quality: high|standard|fast|compressed
priority: low|normal|high|urgent
```

#### 获取任务列表
```http
GET /api/tasks?status=pending|processing|completed|failed
```

#### 获取任务详情
```http
GET /api/tasks/:taskId
```

#### 取消任务
```http
POST /api/tasks/:taskId/cancel
```

#### 下载结果
```http
GET /api/tasks/:taskId/download
```

#### 删除任务
```http
DELETE /api/tasks/:taskId
```

### WebSocket 事件

#### 客户端事件
- `subscribeTask`: 订阅任务更新
- `unsubscribeTask`: 取消订阅
- `getTaskStatus`: 获取任务状态
- `ping`: 心跳检测

#### 服务端事件
- `taskProgress`: 任务进度更新
- `taskCompleted`: 任务完成
- `taskFailed`: 任务失败
- `taskCancelled`: 任务取消
- `connected`: 连接确认
- `pong`: 心跳响应

## 故障排除

### 常见问题

1. **FFmpeg 未找到**
   - 确保 FFmpeg 已安装并在系统 PATH 中
   - 或在 .env 文件中指定 FFmpeg 路径

2. **文件上传失败**
   - 检查文件大小是否超过限制
   - 确认文件格式是否支持
   - 检查磁盘空间是否充足

3. **任务处理失败**
   - 查看服务器日志获取详细错误信息
   - 检查视频和音频文件是否损坏
   - 确认 FFmpeg 版本兼容性

4. **WebSocket 连接失败**
   - 检查防火墙设置
   - 确认端口是否被占用
   - 检查代理服务器配置

### 日志查看
```bash
# 查看应用日志
npm run logs

# 查看错误日志
tail -f logs/error.log
```

## 性能优化

### 服务器优化
- 调整并发任务数量
- 配置适当的内存限制
- 使用 SSD 存储提升 I/O 性能

### FFmpeg 优化
- 选择合适的编码器
- 调整编码参数
- 使用硬件加速（如可用）

## 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 创建 Pull Request

## 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 更新日志

### v1.0.0 (2024-01-XX)
- 初始版本发布
- 基础视频音频合并功能
- WebSocket 实时通信
- 任务队列管理
- 文件验证和安全检查
- 响应式 Web 界面

## 支持

如果您遇到问题或有建议，请：
- 提交 [Issue](issues)
- 发送邮件至 [support@example.com]
- 查看 [Wiki](wiki) 获取更多信息