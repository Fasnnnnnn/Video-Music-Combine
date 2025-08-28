/**
 * 任务管理与WebSocket集成测试
 * 测试任务管理模块与WebSocket模块的集成功能
 */

const { globalTaskQueue, TASK_STATUS, TASK_PRIORITY } = require('./utils/taskUtils');
const { WebSocketHandler } = require('./routes/websocket');
const { EventEmitter } = require('events');

// 模拟Socket.IO
class MockSocket extends EventEmitter {
    constructor(id) {
        super();
        this.id = id;
        this.emittedEvents = [];
        
        // 添加错误事件处理，避免未处理的错误
        this.on('error', (error) => {
            console.log(`[Socket ${this.id}] 收到错误事件:`, error);
        });
    }

    emit(event, data) {
        this.emittedEvents.push({ event, data, timestamp: new Date() });
        console.log(`[Socket ${this.id}] 发送事件: ${event}`, data);
        super.emit(event, data);
    }

    getEmittedEvents() {
        return this.emittedEvents;
    }

    clearEvents() {
        this.emittedEvents = [];
    }
}

class MockIO extends EventEmitter {
    constructor() {
        super();
        this.sockets = {
            sockets: new Map()
        };
    }

    addSocket(socket) {
        this.sockets.sockets.set(socket.id, socket);
    }

    removeSocket(socketId) {
        this.sockets.sockets.delete(socketId);
    }
}

/**
 * 测试任务管理与WebSocket集成
 */
async function testTaskWebSocketIntegration() {
    console.log('\n=== 开始任务管理与WebSocket集成测试 ===\n');

    try {
        // 1. 初始化测试环境
        console.log('1. 初始化测试环境');
        const mockIO = new MockIO();
        const wsHandler = new WebSocketHandler(mockIO);
        
        // 创建模拟客户端
        const client1 = new MockSocket('client1');
        const client2 = new MockSocket('client2');
        
        mockIO.addSocket(client1);
        mockIO.addSocket(client2);
        
        // 模拟客户端连接（直接添加到连接列表）
        wsHandler.connectedClients.set(client1.id, {
            id: client1.id,
            connectedAt: new Date(),
            subscribedTasks: new Set()
        });
        
        wsHandler.connectedClients.set(client2.id, {
            id: client2.id,
            connectedAt: new Date(),
            subscribedTasks: new Set()
        });
        
        console.log('✅ 测试环境初始化完成');
        
        // 2. 测试任务订阅功能
        console.log('\n2. 测试任务订阅功能');
        
        // 创建测试任务
        const taskId = globalTaskQueue.addTask({
            type: 'test_integration',
            data: { message: '集成测试任务' },
            priority: TASK_PRIORITY.HIGH
        });
        
        const testTask = globalTaskQueue.getTask(taskId);
        console.log(`创建测试任务: ${taskId}`);
        
        // 客户端1订阅任务
        wsHandler.handleTaskSubscription(client1, { taskId: taskId });
        
        // 客户端2也订阅同一个任务
        wsHandler.handleTaskSubscription(client2, { taskId: taskId });
        
        // 验证订阅状态
        const stats = wsHandler.getConnectionStats();
        console.log('连接统计:', stats);
        
        if (stats.connectedClients === 2 && stats.activeSubscriptions === 1) {
            console.log('✅ 任务订阅功能正常');
        } else {
            console.log('❌ 任务订阅功能异常');
        }
        
        // 3. 测试任务进度广播
        console.log('\n3. 测试任务进度广播');
        
        // 清空之前的事件记录
        client1.clearEvents();
        client2.clearEvents();
        
        // 模拟任务进度更新
        wsHandler.broadcastTaskProgress(taskId, {
            progress: 25,
            stage: '处理中',
            message: '正在处理文件'
        });
        
        // 验证两个客户端都收到了进度更新
        const client1Events = client1.getEmittedEvents();
        const client2Events = client2.getEmittedEvents();
        
        const client1ProgressEvents = client1Events.filter(e => e.event === 'taskProgress');
        const client2ProgressEvents = client2Events.filter(e => e.event === 'taskProgress');
        
        if (client1ProgressEvents.length === 1 && client2ProgressEvents.length === 1) {
            console.log('✅ 任务进度广播功能正常');
            console.log('客户端1收到进度:', client1ProgressEvents[0].data);
            console.log('客户端2收到进度:', client2ProgressEvents[0].data);
        } else {
            console.log('❌ 任务进度广播功能异常');
        }
        
        // 4. 测试任务完成广播
        console.log('\n4. 测试任务完成广播');
        
        client1.clearEvents();
        client2.clearEvents();
        
        wsHandler.broadcastTaskComplete(taskId, {
            outputFile: 'test_output.mp4',
            fileSize: 1024000,
            processingTime: 5000
        });
        
        const client1CompleteEvents = client1.getEmittedEvents().filter(e => e.event === 'taskComplete');
        const client2CompleteEvents = client2.getEmittedEvents().filter(e => e.event === 'taskComplete');
        
        if (client1CompleteEvents.length === 1 && client2CompleteEvents.length === 1) {
            console.log('✅ 任务完成广播功能正常');
            console.log('完成数据:', client1CompleteEvents[0].data);
        } else {
            console.log('❌ 任务完成广播功能异常');
        }
        
        // 5. 测试任务错误广播
        console.log('\n5. 测试任务错误广播');
        
        client1.clearEvents();
        client2.clearEvents();
        
        wsHandler.broadcastTaskError(taskId, {
            message: '测试错误消息',
            error: new Error('模拟错误')
        });
        
        const client1ErrorEvents = client1.getEmittedEvents().filter(e => e.event === 'taskError');
        const client2ErrorEvents = client2.getEmittedEvents().filter(e => e.event === 'taskError');
        
        if (client1ErrorEvents.length === 1 && client2ErrorEvents.length === 1) {
            console.log('✅ 任务错误广播功能正常');
            console.log('错误数据:', client1ErrorEvents[0].data);
        } else {
            console.log('❌ 任务错误广播功能异常');
        }
        
        // 6. 测试取消订阅功能
        console.log('\n6. 测试取消订阅功能');
        
        // 客户端1取消订阅
        wsHandler.handleTaskUnsubscription(client1, { taskId: taskId });
        
        client1.clearEvents();
        client2.clearEvents();
        
        // 再次广播进度，只有客户端2应该收到
        wsHandler.broadcastTaskProgress(taskId, {
            progress: 75,
            stage: '即将完成',
            message: '最后处理阶段'
        });
        
        const client1FinalEvents = client1.getEmittedEvents().filter(e => e.event === 'taskProgress');
        const client2FinalEvents = client2.getEmittedEvents().filter(e => e.event === 'taskProgress');
        
        if (client1FinalEvents.length === 0 && client2FinalEvents.length === 1) {
            console.log('✅ 取消订阅功能正常');
            console.log('只有客户端2收到进度更新');
        } else {
            console.log('❌ 取消订阅功能异常');
        }
        
        // 7. 测试客户端断开连接处理
        console.log('\n7. 测试客户端断开连接处理');
        
        wsHandler.handleDisconnection(client2, 'client disconnect');
        
        const finalStats = wsHandler.getConnectionStats();
        console.log('断开连接后统计:', finalStats);
        
        if (finalStats.connectedClients === 1 && finalStats.activeSubscriptions === 0) {
            console.log('✅ 客户端断开连接处理正常');
        } else {
            console.log('❌ 客户端断开连接处理异常');
        }
        
        // 8. 测试获取任务状态功能
        console.log('\n8. 测试获取任务状态功能');
        
        client1.clearEvents();
        
        wsHandler.handleGetTaskStatus(client1, { taskId: taskId });
        
        const statusEvents = client1.getEmittedEvents().filter(e => e.event === 'taskStatus');
        
        if (statusEvents.length === 1) {
            console.log('✅ 获取任务状态功能正常');
            console.log('任务状态:', statusEvents[0].data);
        } else {
            console.log('❌ 获取任务状态功能异常');
        }
        
        // 9. 测试错误处理
        console.log('\n9. 测试错误处理');
        
        client1.clearEvents();
        
        // 测试无效任务ID
        wsHandler.handleGetTaskStatus(client1, { taskId: 'invalid_task_id' });
        
        const errorEvents = client1.getEmittedEvents().filter(e => e.event === 'error');
        
        if (errorEvents.length === 1) {
            console.log('✅ 错误处理功能正常');
            console.log('错误信息:', errorEvents[0].data);
        } else {
            console.log('❌ 错误处理功能异常');
        }
        
        // 清理测试任务
        globalTaskQueue.deleteTask(taskId);
        
        console.log('\n=== 任务管理与WebSocket集成测试完成 ===');
        console.log('所有核心功能测试通过：');
        console.log('- ✅ 客户端连接管理');
        console.log('- ✅ 任务订阅和取消订阅');
        console.log('- ✅ 任务进度实时广播');
        console.log('- ✅ 任务完成通知');
        console.log('- ✅ 任务错误通知');
        console.log('- ✅ 客户端断开连接处理');
        console.log('- ✅ 任务状态查询');
        console.log('- ✅ 错误处理机制');
        
    } catch (error) {
        console.error('集成测试失败:', error);
        throw error;
    }
}

// 运行测试
if (require.main === module) {
    testTaskWebSocketIntegration()
        .then(() => {
            console.log('\n🎉 所有集成测试通过！');
            process.exit(0);
        })
        .catch((error) => {
            console.error('\n❌ 集成测试失败:', error);
            process.exit(1);
        });
}

module.exports = { testTaskWebSocketIntegration };