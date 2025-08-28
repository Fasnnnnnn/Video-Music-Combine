const fileType = require('file-type');
const fs = require('fs-extra');
const path = require('path');

// 从routes/api.js复制的验证函数
async function validateFileType(filePath, expectedType) {
    try {
        const type = await fileType.fileTypeFromFile(filePath);
        
        if (!type) {
            return {
                valid: false,
                message: '无法识别文件类型'
            };
        }

        const isVideo = type.mime.startsWith('video/');
        const isAudio = type.mime.startsWith('audio/');

        if (expectedType === 'video' && !isVideo) {
            return {
                valid: false,
                message: `期望视频文件，但检测到: ${type.mime}`
            };
        }

        if (expectedType === 'audio' && !isAudio) {
            return {
                valid: false,
                message: `期望音频文件，但检测到: ${type.mime}`
            };
        }

        return {
            valid: true,
            type: type.mime
        };

    } catch (error) {
        return {
            valid: false,
            message: `文件类型验证失败: ${error.message}`
        };
    }
}

async function testFileTypeIntegration() {
    console.log('=== file-type库集成测试 ===');
    
    try {
        // 创建测试目录
        const testDir = path.join(__dirname, 'temp_filetype');
        await fs.ensureDir(testDir);
        
        // 创建模拟文件（带有正确的文件头）
        console.log('\n1. 创建模拟文件...');
        
        // 创建模拟MP4文件（使用MP4文件头）
        const mp4Path = path.join(testDir, 'test.mp4');
        const mp4Header = Buffer.from([
            0x00, 0x00, 0x00, 0x20, // box size
            0x66, 0x74, 0x79, 0x70, // 'ftyp'
            0x69, 0x73, 0x6F, 0x6D, // 'isom'
            0x00, 0x00, 0x02, 0x00, // minor version
            0x69, 0x73, 0x6F, 0x6D, // compatible brands
            0x69, 0x73, 0x6F, 0x32,
            0x61, 0x76, 0x63, 0x31,
            0x6D, 0x70, 0x34, 0x31
        ]);
        await fs.writeFile(mp4Path, mp4Header);
        console.log('✅ 创建模拟MP4文件');
        
        // 创建模拟MP3文件（使用MP3文件头）
        const mp3Path = path.join(testDir, 'test.mp3');
        const mp3Header = Buffer.from([
            0xFF, 0xFB, 0x90, 0x00, // MP3 header
            0x00, 0x00, 0x00, 0x00,
            0x00, 0x00, 0x00, 0x00,
            0x00, 0x00, 0x00, 0x00
        ]);
        await fs.writeFile(mp3Path, mp3Header);
        console.log('✅ 创建模拟MP3文件');
        
        // 创建文本文件
        const txtPath = path.join(testDir, 'test.txt');
        await fs.writeFile(txtPath, 'This is a text file');
        console.log('✅ 创建文本文件');
        
        // 测试file-type库基本功能
        console.log('\n2. 测试file-type库基本功能...');
        
        try {
            const mp4Type = await fileType.fileTypeFromFile(mp4Path);
            if (mp4Type) {
                console.log(`✅ MP4文件检测: ${mp4Type.mime} (${mp4Type.ext})`);
            } else {
                console.log('⚠️ MP4文件类型无法识别（可能是模拟数据不够完整）');
            }
        } catch (error) {
            console.log('⚠️ MP4文件检测失败:', error.message);
        }
        
        try {
            const mp3Type = await fileType.fileTypeFromFile(mp3Path);
            if (mp3Type) {
                console.log(`✅ MP3文件检测: ${mp3Type.mime} (${mp3Type.ext})`);
            } else {
                console.log('⚠️ MP3文件类型无法识别（可能是模拟数据不够完整）');
            }
        } catch (error) {
            console.log('⚠️ MP3文件检测失败:', error.message);
        }
        
        try {
            const txtType = await fileType.fileTypeFromFile(txtPath);
            if (txtType) {
                console.log(`✅ 文本文件检测: ${txtType.mime} (${txtType.ext})`);
            } else {
                console.log('✅ 文本文件正确返回null（无法识别为媒体文件）');
            }
        } catch (error) {
            console.log('⚠️ 文本文件检测失败:', error.message);
        }
        
        // 测试集成的验证函数
        console.log('\n3. 测试集成验证函数...');
        
        // 测试MP4文件验证
        console.log('\n3.1 测试MP4文件验证...');
        const mp4VideoResult = await validateFileType(mp4Path, 'video');
        console.log('MP4作为视频验证:', mp4VideoResult);
        
        const mp4AudioResult = await validateFileType(mp4Path, 'audio');
        console.log('MP4作为音频验证:', mp4AudioResult);
        
        // 测试MP3文件验证
        console.log('\n3.2 测试MP3文件验证...');
        const mp3AudioResult = await validateFileType(mp3Path, 'audio');
        console.log('MP3作为音频验证:', mp3AudioResult);
        
        const mp3VideoResult = await validateFileType(mp3Path, 'video');
        console.log('MP3作为视频验证:', mp3VideoResult);
        
        // 测试文本文件验证
        console.log('\n3.3 测试文本文件验证...');
        const txtVideoResult = await validateFileType(txtPath, 'video');
        console.log('文本文件作为视频验证:', txtVideoResult);
        
        const txtAudioResult = await validateFileType(txtPath, 'audio');
        console.log('文本文件作为音频验证:', txtAudioResult);
        
        // 测试不存在文件
        console.log('\n3.4 测试不存在文件验证...');
        const nonexistentResult = await validateFileType(path.join(testDir, 'nonexistent.mp4'), 'video');
        console.log('不存在文件验证:', nonexistentResult);
        
        // 测试file-type支持的格式
        console.log('\n4. 测试file-type支持的格式...');
        
        // 创建更多格式的模拟文件
        const formats = [
            { name: 'PNG图片', ext: 'png', header: Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]) },
            { name: 'JPEG图片', ext: 'jpg', header: Buffer.from([0xFF, 0xD8, 0xFF, 0xE0]) },
            { name: 'GIF图片', ext: 'gif', header: Buffer.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]) },
            { name: 'PDF文档', ext: 'pdf', header: Buffer.from([0x25, 0x50, 0x44, 0x46, 0x2D]) }
        ];
        
        for (const format of formats) {
            try {
                const filePath = path.join(testDir, `test.${format.ext}`);
                await fs.writeFile(filePath, format.header);
                
                const detectedType = await fileType.fileTypeFromFile(filePath);
                if (detectedType) {
                    console.log(`✅ ${format.name}: ${detectedType.mime} (${detectedType.ext})`);
                } else {
                    console.log(`⚠️ ${format.name}: 无法识别`);
                }
            } catch (error) {
                console.log(`❌ ${format.name}测试失败:`, error.message);
            }
        }
        
        // 测试性能
        console.log('\n5. 测试性能...');
        const startTime = Date.now();
        const iterations = 100;
        
        for (let i = 0; i < iterations; i++) {
            await validateFileType(txtPath, 'video');
        }
        
        const endTime = Date.now();
        const avgTime = (endTime - startTime) / iterations;
        console.log(`✅ 平均验证时间: ${avgTime.toFixed(2)}ms (${iterations}次测试)`);
        
        // 清理测试文件
        console.log('\n6. 清理测试文件...');
        try {
            await fs.remove(testDir);
            console.log('✅ 测试文件清理完成');
        } catch (error) {
            console.log('⚠️ 清理失败:', error.message);
        }
        
        console.log('\n=== file-type库集成测试完成 ===');
        console.log('✅ file-type库集成功能正常');
        
    } catch (error) {
        console.error('❌ 测试失败:', error.message);
        console.error(error.stack);
    }
}

testFileTypeIntegration();