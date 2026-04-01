const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true, // 用户名不能重复
        trim: true
    },
    password: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['user', 'admin'], // 只能是普通用户或管理员
        default: 'user'
    },
    lastCheckIn: {
        type: Date,
        default: null // 刚注册时还没签到，所以是 null
    },
    friends: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User' // 关联自己这个集合（好友也是用户）
    }]
}, {
    timestamps: true // 会自动帮你生成 createdAt 和 updatedAt 字段
});

module.exports = mongoose.model('User', userSchema);