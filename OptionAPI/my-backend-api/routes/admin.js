const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Message = require('../models/Message');
const auth = require('../Middleware/auth');
const bcrypt = require('bcrypt');

// 管理员权限中间件
const adminOnly = (req, res, next) => {
    if (req.userData.role !== 'admin') return res.status(403).json({ message: '拒绝访问' });
    next();
};

// --- 用户管理 (User CRUD) ---

// 1. 查 (获取所有)
router.get('/users', auth, adminOnly, async (req, res) => {
    const users = await User.find().select('-password');
    res.json(users);
});

// 2. 增 (后台手动创建用户)
router.post('/users', auth, adminOnly, async (req, res) => {
    try {
        const { username, password, role } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        const newUser = new User({ username, password: hashedPassword, role });
        await newUser.save();
        res.status(201).json({ message: '用户创建成功' });
    } catch (e) { res.status(400).json({ message: '创建失败，可能用户名重复' }); }
});

// 3. 改 (更新用户，包括密码)
router.put('/users/:id', auth, adminOnly, async (req, res) => {
    try {
        const { username, role, lastCheckIn, password } = req.body;

        // 构建更新对象
        let updateData = { username, role, lastCheckIn };

        // 🌟 核心逻辑：如果管理员输入了新密码，则加密后加入更新列表
        if (password && password.trim() !== "") {
            const hashedPassword = await bcrypt.hash(password, 10);
            updateData.password = hashedPassword;
        }

        await User.findByIdAndUpdate(req.params.id, updateData);
        res.json({ message: '用户信息及密码更新成功' });
    } catch (e) {
        res.status(400).json({ message: '更新失败' });
    }
});

// 4. 删
router.delete('/users/:id', auth, adminOnly, async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: '删除成功' });
});

// --- 留言管理 (Message CRUD) ---

// 1. 查 (带作者名)
router.get('/messages', auth, adminOnly, async (req, res) => {
    const messages = await Message.find().populate('authorId', 'username');
    res.json(messages);
});

// 2. 增 (管理员发布公告)
router.post('/messages', auth, adminOnly, async (req, res) => {
    try {
        const newMessage = new Message({
            content: req.body.content,
            authorId: req.userData.userId // 以管理员身份发布
        });
        await newMessage.save();
        res.json({ message: '留言发布成功' });
    } catch (e) { res.status(400).json({ message: '发布失败' }); }
});

// 3. 改
router.put('/messages/:id', auth, adminOnly, async (req, res) => {
    await Message.findByIdAndUpdate(req.params.id, { content: req.body.content });
    res.json({ message: '修改成功' });
});

// 4. 删
router.delete('/messages/:id', auth, adminOnly, async (req, res) => {
    await Message.findByIdAndDelete(req.params.id);
    res.json({ message: '删除成功' });
});

module.exports = router;