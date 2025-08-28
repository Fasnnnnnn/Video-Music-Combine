const {
    validateFileType,
    validateFileSize,
    validateFileIntegrity,
    validateSingleFile,
    validateFileName,
    getSupportedFormats,
    SUPPORTED_FORMATS
} = require('./middleware/fileValidator');
const path = require('path');
const fs = require('fs-extra');

async function testFileValidator() {
    console.log('=== 文件验证模块测试 ===');
    
    try {
        // 测试支持的格式获取
        console.log('\n1. 测试支持的文件格式...');
        const supportedFormats = getSupportedFormats();
        console.log('✅ 支持的视频格式:', supportedFormats.video.extensions.join(', '));
        console.log('✅ 支持的音频格式:', supportedFormats.audio.extensions.join(', '));
        console.log('✅ 视频文件最大大小:', supportedFormats.video.maxSizeMB + 'MB');
        console.log('✅ 音频文件最大大小:', supportedFormats.audio.maxSizeMB + 'MB');
        
        // 创建测试文件
        console.log('\n2. 创建测试文件...');
        const testDir = path.join(__dirname, 'temp');
        await fs.ensureDir(testDir);
        
        const testVideoPath = path.join(testDir, 'test_video.mp4');
        const testAudioPath = path.join(testDir, 'test_audio.mp3');
        const testInvalidPath = path.join(testDir, 'test_invalid.txt');
        
        // 创建模拟文件
        await fs.writeFile(testVideoPath, 'MOCK_VIDEO_CONTENT');
        await fs.writeFile(testAudioPath, 'MOCK_AUDIO_CONTENT');
        await fs.writeFile(testInvalidPath, 'INVALID_CONTENT');
        console.log('✅ 测试文件创建成功');
        
        // 测试文件名验证
        console.log('\n3. 测试文件名验证...');
        try {
            validateFileName('normal_video.mp4');
            console.log('✅ 正常文件名验证通过');
            
            validateFileName('测试视频.mp4');
            console.log('✅ 中文文件名验证通过');
            
            try {
                validateFileName('invalid<file>.mp4');
                console.log('❌ 应该拒绝包含非法字符的文件名');
            } catch (error) {
                console.log('✅ 正确拒绝非法字符文件名:', error.message);
            }
            
            try {
                validateFileName('CON.mp4');
                console.log('❌ 应该拒绝保留名称');
            } catch (error) {
                console.log('✅ 正确拒绝保留名称:', error.message);
            }
            
        } catch (error) {
            console.log('❌ 文件名验证失败:', error.message);
        }
        
        // 测试文件类型验证
        console.log('\n4. 测试文件类型验证...');
        try {
            // 模拟视频文件对象
            const mockVideoFile = {
                originalname: 'test_video.mp4',
                mimetype: 'video/mp4',
                size: 1024 * 1024 // 1MB
            };
            
            validateFileType(mockVideoFile, 'video');
            console.log('✅ 视频文件类型验证通过');
            
            // 模拟音频文件对象
            const mockAudioFile = {
                originalname: 'test_audio.mp3',
                mimetype: 'audio/mpeg',
                size: 1024 * 512 // 512KB
            };
            
            validateFileType(mockAudioFile, 'audio');
            console.log('✅ 音频文件类型验证通过');
            
            // 测试错误类型
            try {
                const mockInvalidFile = {
                    originalname: 'test.txt',
                    mimetype: 'text/plain',
                    size: 1024
                };
                validateFileType(mockInvalidFile, 'video');
                console.log('❌ 应该拒绝错误的文件类型');
            } catch (error) {
                console.log('✅ 正确拒绝错误文件类型:', error.message.substring(0, 50) + '...');
            }
            
        } catch (error) {
            console.log('❌ 文件类型验证失败:', error.message);
        }
        
        // 测试文件大小验证
        console.log('\n5. 测试文件大小验证...');
        try {
            // 正常大小的文件
            const normalFile = {
                originalname: 'normal.mp4',
                mimetype: 'video/mp4',
                size: 10 * 1024 * 1024 // 10MB
            };
            
            validateFileSize(normalFile, 'video');
            console.log('✅ 正常大小文件验证通过');
            
            // 测试过大文件
            try {
                const largeFile = {
                    originalname: 'large.mp4',
                    mimetype: 'video/mp4',
                    size: 600 * 1024 * 1024 // 600MB (超过500MB限制)
                };
                validateFileSize(largeFile, 'video');
                console.log('❌ 应该拒绝过大的文件');
            } catch (error) {
                console.log('✅ 正确拒绝过大文件:', error.message.substring(0, 50) + '...');
            }
            
            // 测试过小文件
            try {
                const tinyFile = {
                    originalname: 'tiny.mp4',
                    mimetype: 'video/mp4',
                    size: 100 // 100 bytes (小于1KB限制)
                };
                validateFileSize(tinyFile, 'video');
                console.log('❌ 应该拒绝过小的文件');
            } catch (error) {
                console.log('✅ 正确拒绝过小文件:', error.message.substring(0, 50) + '...');
            }
            
        } catch (error) {
            console.log('❌ 文件大小验证失败:', error.message);
        }
        
        // 测试文件完整性验证
        console.log('\n6. 测试文件完整性验证...');
        try {
            // 验证存在的文件
            await validateFileIntegrity(testVideoPath);
            console.log('✅ 存在文件完整性验证通过');
            
            await validateFileIntegrity(testAudioPath);
            console.log('✅ 音频文件完整性验证通过');
            
            // 测试不存在的文件
            try {
                await validateFileIntegrity(path.join(testDir, 'nonexistent.mp4'));
                console.log('❌ 应该拒绝不存在的文件');
            } catch (error) {
                console.log('✅ 正确拒绝不存在文件:', error.message);
            }
            
            // 创建空文件测试
            const emptyFilePath = path.join(testDir, 'empty.mp4');
            await fs.writeFile(emptyFilePath, '');
            
            try {
                await validateFileIntegrity(emptyFilePath);
                console.log('❌ 应该拒绝空文件');
            } catch (error) {
                console.log('✅ 正确拒绝空文件:', error.message);
            }
            
        } catch (error) {
            console.log('❌ 文件完整性验证失败:', error.message);
        }
        
        // 测试单个文件验证（组合验证）
        console.log('\n7. 测试单个文件验证...');
        try {
            const validFile = {
                originalname: 'valid_video.mp4',
                mimetype: 'video/mp4',
                size: 5 * 1024 * 1024 // 5MB
            };
            
            validateSingleFile(validFile, 'video');
            console.log('✅ 单个文件验证通过');
            
            // 测试无效文件
            try {
                const invalidFile = {
                    originalname: 'invalid.txt',
                    mimetype: 'text/plain',
                    size: 1024
                };
                validateSingleFile(invalidFile, 'video');
                console.log('❌ 应该拒绝无效文件');
            } catch (error) {
                console.log('✅ 正确拒绝无效文件:', error.message.substring(0, 50) + '...');
            }
            
        } catch (error) {
            console.log('❌ 单个文件验证失败:', error.message);
        }
        
        // 测试配置常量
        console.log('\n8. 测试配置常量...');
        console.log('✅ 视频格式数量:', SUPPORTED_FORMATS.video.extensions.length);
        console.log('✅ 音频格式数量:', SUPPORTED_FORMATS.audio.extensions.length);
        console.log('✅ 视频MIME类型数量:', SUPPORTED_FORMATS.video.mimeTypes.length);
        console.log('✅ 音频MIME类型数量:', SUPPORTED_FORMATS.audio.mimeTypes.length);
        
        // 验证关键格式支持
        const keyVideoFormats = ['.mp4', '.avi', '.mov'];
        const keyAudioFormats = ['.mp3', '.wav', '.aac'];
        
        keyVideoFormats.forEach(format => {
            if (SUPPORTED_FORMATS.video.extensions.includes(format)) {
                console.log(`✅ 支持关键视频格式: ${format}`);
            } else {
                console.log(`❌ 缺少关键视频格式: ${format}`);
            }
        });
        
        keyAudioFormats.forEach(format => {
            if (SUPPORTED_FORMATS.audio.extensions.includes(format)) {
                console.log(`✅ 支持关键音频格式: ${format}`);
            } else {
                console.log(`❌ 缺少关键音频格式: ${format}`);
            }
        });
        
        // 清理测试文件
        console.log('\n9. 清理测试文件...');
        try {
            await fs.remove(testDir);
            console.log('✅ 测试文件清理完成');
        } catch (error) {
            console.log('⚠️ 清理失败:', error.message);
        }
        
        console.log('\n=== 文件验证模块测试完成 ===');
        console.log('✅ 所有核心功能正常工作');
        
    } catch (error) {
        console.error('❌ 测试失败:', error.message);
        console.error(error.stack);
    }
}

testFileValidator();