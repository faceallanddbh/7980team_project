const mongoose = require('mongoose');

// 如果没有配置环境变量，默认使用本地的 MongoDB，并连接到 stay_alive_db 数据库
// 注意：Node.js 17以上版本推荐使用 127.0.0.1 替代 localhost
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/stay_alive_db';

async function connectToDB() {
    try {
        // 使用 Mongoose 连接数据库
        await mongoose.connect(MONGODB_URI);
        console.log('✅ 成功连接到 MongoDB 数据库: stay_alive_db');
    } catch (error) {
        console.error('❌ MongoDB 连接失败:', error.message);
        process.exit(1); // 如果数据库连接失败，直接停止运行项目
    }
}

module.exports = { connectToDB };