/**
 * 视频音频合并网站 - 主服务器文件
 * 提供文件上传、处理和下载功能
 */

require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const fs = require('fs-extra');

// 导入中间件
const {
    errorHandler,
    notFoundHandler,
    apiLimiter,
    uploadLimiter,
    slowDown
} = require('./middleware');

// 导入工具
const { ensureDir } = require('./utils');

// 创建Express应用
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 配置中间件
app.use(helmet());
app.use(cors());
app.use(morgan('combined'));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// 静态文件服务
app.use(express.static(path.join(__dirname, 'public')));

// 确保必要目录存在
const ensureDirectories = async () => {
  const dirs = [
    path.join(__dirname, 'uploads'),
    path.join(__dirname, 'outputs'),
    path.join(__dirname, 'temp')
  ];
  
  for (const dir of dirs) {
    await fs.ensureDir(dir);
  }
};

// 路由配置
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API路由
app.use('/api', require('./routes'));

// 将io实例传递给app，供路由使用
app.set('io', io);

// WebSocket连接处理
const { initializeWebSocket } = require('./routes/websocket');
initializeWebSocket(io);

// 错误处理中间件
app.use(errorHandler);

// 404处理
app.use(notFoundHandler);

// 启动服务器
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  try {
    await ensureDirectories();
    
    // 确保必要目录存在
    await ensureDir('./uploads');
    await ensureDir('./output');
    await ensureDir('./temp');
    
    server.listen(PORT, () => {
      console.log(`\n🚀 视频音频合并服务启动成功!`);
      console.log(`📍 服务地址: http://localhost:${PORT}`);
      console.log(`🔧 环境模式: ${process.env.NODE_ENV || 'development'}`);
      console.log(`⏰ 启动时间: ${new Date().toLocaleString()}`);
      console.log('必要目录已创建完成\n');
    });
  } catch (error) {
    console.error('服务器启动失败:', error);
    process.exit(1);
  }
};

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('\n收到SIGTERM信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  console.log('\n收到SIGINT信号，正在关闭服务器...');
  server.close(() => {
    console.log('服务器已关闭');
    process.exit(0);
  });
});

// 启动服务器
startServer();

// 导出app和io供其他模块使用
module.exports = { app, io, server };