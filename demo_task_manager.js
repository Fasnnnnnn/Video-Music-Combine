/**
 * 任务管理模块完整演示
 * 展示任务创建、处理、WebSocket通信等完整流程
 */

const { globalTaskQueue, TASK_STATUS, TASK_PRIORITY } = require('./utils/taskUtils');
const { initializeWebSocket } = require('./routes/websocket');
const http = require('http');
const socketIo = require('socket.io');
const ioClient = require('socket.io-client');

// 演示任务处理器
async function demoProcessor(task, progressCallback) {
    console.log(`\n🚀 开始处理任务: ${task.id}`);
    console.log(`   类型: ${task.type}`);
    console.log(`   数据: ${JSON.stringify(task.data)}`);
    
    // 模拟处理过程
    const stages = [
        { progress: 10, stage: '初始化', message: '准备处理环境' },
        { progress: 30, stage: '数据处理', message: '处理输入数据' },
        { progress: 60, stage: '核心处理', message: '执行主要逻辑' },
        { progress: 80, stage: '后处理', message: '清理和优化' },
        { progress: 100, stage: '完成', message: '处理完成' }
    ];
    
    for (const stage of stages) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        progressCallback(stage.progress);
    }
    
    return {
        success: true,
        outputFile: `output_${task.id}.mp4`,
        fileSize: Math.floor(Math.random() * 10000000) + 1000000,
        processingTime: Date.now() - task.createdAt
    };
}

// 错误处理器（模拟失败情况）
async function errorProcessor(task, progressCallback) {
    console.log(`\n💥 开始处理错误任务: ${task.id}`);
    
    progressCallback(20);
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    progressCallback(50);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    throw new Error('模拟处理失败');
}

async function runDemo() {
    console.log('=== 任务管理模块完整演示 ===\n');
    
    // 1. 创建HTTP服务器和Socket.IO
    const server = http.createServer();
    const io = socketIo(server, {
        cors: {
            origin: "*",
            methods: ["GET", "POST"]
        }
    });
    
    // 2. 初始化WebSocket处理器
    const wsHandler = initializeWebSocket(io);
    
    // 3. 启动服务器
    const PORT = 3001;
    server.listen(PORT, () => {
        console.log(`🌐 WebSocket服务器启动在端口 ${PORT}`);
    });
    
    // 4. 注册任务处理器
    globalTaskQueue.registerProcessor('demo_task', demoProcessor);
    globalTaskQueue.registerProcessor('error_task', errorProcessor);
    
    // 5. 启动任务队列
    globalTaskQueue.start();
    console.log('📋 任务队列已启动\n');
    
    // 6. 创建客户端连接
    const client = ioClient(`http://localhost:${PORT}`);
    
    client.on('connect', () => {
        console.log('🔗 客户端已连接到WebSocket服务器\n');
        startDemo();
    });
    
    client.on('taskProgress', (data) => {
        console.log(`📊 任务进度更新: ${data.taskId} - ${data.progress}% - ${data.stage}`);
        if (data.message) {
            console.log(`   消息: ${data.message}`);
        }
    });
    
    client.on('taskCompleted', (data) => {
        console.log(`✅ 任务完成: ${data.taskId}`);
        console.log(`   输出文件: ${data.outputFile}`);
        console.log(`   文件大小: ${(data.fileSize / 1024 / 1024).toFixed(2)} MB`);
        console.log(`   处理时间: ${(data.processingTime / 1000).toFixed(2)} 秒\n`);
    });
    
    client.on('taskFailed', (data) => {
        console.log(`❌ 任务失败: ${data.taskId}`);
        console.log(`   错误信息: ${data.error}\n`);
    });
    
    client.on('taskCancelled', (data) => {
        console.log(`🚫 任务已取消: ${data.taskId}\n`);
    });
    
    client.on('error', (error) => {
        console.log(`⚠️  WebSocket错误: ${error.message}\n`);
    });
    
    async function startDemo() {
        try {
            // 演示1: 创建和处理正常任务
            console.log('=== 演示1: 正常任务处理 ===');
            const task1Id = globalTaskQueue.addTask('demo_task', {
                videoFile: 'demo_video.mp4',
                audioFile: 'demo_audio.mp3',
                outputFormat: 'mp4'
            }, {
                priority: TASK_PRIORITY.HIGH
            });
            
            // 订阅任务
            client.emit('subscribeTask', { taskId: task1Id });
            
            // 等待任务完成
            await new Promise(resolve => {
                const checkComplete = () => {
                    const task = globalTaskQueue.getTask(task1Id);
                    if (task && (task.status === TASK_STATUS.COMPLETED || task.status === TASK_STATUS.FAILED)) {
                        resolve();
                    } else {
                        setTimeout(checkComplete, 500);
                    }
                };
                checkComplete();
            });
            
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            // 演示2: 创建多个任务测试优先级
            console.log('=== 演示2: 任务优先级和队列管理 ===');
            
            const lowPriorityTask = globalTaskQueue.addTask('demo_task', 
                { name: '低优先级任务' }, 
                { priority: TASK_PRIORITY.LOW }
            );
            
            const highPriorityTask = globalTaskQueue.addTask('demo_task', 
                { name: '高优先级任务' }, 
                { priority: TASK_PRIORITY.HIGH }
            );
            
            const mediumPriorityTask = globalTaskQueue.addTask('demo_task', 
                { name: '中优先级任务' }, 
                { priority: TASK_PRIORITY.NORMAL }
            );
            
            console.log(`\n📝 创建了3个不同优先级的任务:`);
            console.log(`   低优先级: ${lowPriorityTask}`);
            console.log(`   中优先级: ${mediumPriorityTask}`);
            console.log(`   高优先级: ${highPriorityTask}`);
            
            // 订阅所有任务
            client.emit('subscribeTask', { taskId: lowPriorityTask });
            client.emit('subscribeTask', { taskId: mediumPriorityTask });
            client.emit('subscribeTask', { taskId: highPriorityTask });
            
            await new Promise(resolve => setTimeout(resolve, 8000));
            
            // 演示3: 错误处理
            console.log('=== 演示3: 错误处理和重试机制 ===');
            const errorTaskId = globalTaskQueue.addTask('error_task', 
                { name: '错误任务' }, 
                { priority: TASK_PRIORITY.NORMAL, maxRetries: 2 }
            );
            
            client.emit('subscribeTask', { taskId: errorTaskId });
            
            await new Promise(resolve => setTimeout(resolve, 5000));
            
            // 演示4: 任务取消
            console.log('=== 演示4: 任务取消 ===');
            const cancelTaskId = globalTaskQueue.addTask('demo_task', 
                { name: '将被取消的任务' }, 
                { priority: TASK_PRIORITY.LOW }
            );
            
            client.emit('subscribeTask', { taskId: cancelTaskId });
            
            // 等待1秒后取消任务
            setTimeout(() => {
                console.log(`🚫 取消任务: ${cancelTaskId}`);
                globalTaskQueue.cancelTask(cancelTaskId);
            }, 1000);
            
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // 演示5: 队列统计
            console.log('=== 演示5: 队列统计信息 ===');
            const stats = globalTaskQueue.getStats();
            console.log('📊 队列统计:');
            console.log(`   总任务数: ${stats.total}`);
            console.log(`   待处理: ${stats.pending}`);
            console.log(`   处理中: ${stats.processing}`);
            console.log(`   已完成: ${stats.completed}`);
            console.log(`   已失败: ${stats.failed}`);
            console.log(`   已取消: ${stats.cancelled}`);
            console.log(`   队列运行状态: ${stats.isRunning ? '运行中' : '已停止'}`);
            
            // 演示6: 任务列表
            console.log('\n📋 当前任务列表:');
            const allTasks = globalTaskQueue.getTasks();
            allTasks.forEach(task => {
                console.log(`   ${task.id}: ${task.type} - ${task.status} (优先级: ${task.priority})`);
            });
            
        } catch (error) {
            console.error('演示过程中发生错误:', error);
        } finally {
            // 清理资源
            setTimeout(() => {
                console.log('\n🧹 清理资源...');
                client.disconnect();
                globalTaskQueue.stop();
                server.close();
                console.log('✅ 演示完成！');
                process.exit(0);
            }, 3000);
        }
    }
}

// 错误处理
process.on('uncaughtException', (error) => {
    console.error('未捕获的异常:', error);
    process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
    console.error('未处理的Promise拒绝:', reason);
    process.exit(1);
});

// 启动演示
if (require.main === module) {
    runDemo().catch(console.error);
}

module.exports = { runDemo };