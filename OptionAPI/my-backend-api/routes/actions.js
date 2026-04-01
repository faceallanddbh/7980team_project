const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Message = require('../models/Message');
const auth = require('../Middleware/auth'); // 引入我们刚才写的安全检查中间件

// 🌟 功能 1：每日签到 (Check-in)
// 请求路径: POST http://localhost:3000/actions/checkin
// 注意：这个接口加了 auth 中间件，调用时必须在 Header 里带上 Token
// 🌟 增强版：每日签到 (支持“仅限好友”过滤)
router.post('/checkin', auth, async (req, res) => {
    try {
        const userId = req.userData.userId;
        const { friendsOnly } = req.body; // 从前端获取开关状态

        // 1. 更新签到时间
        const user = await User.findByIdAndUpdate(
            userId,
            { lastCheckIn: new Date() },
            { new: true }
        );

        // 2. 准备筛选条件
        let matchStage = {};

        // 🌟 核心逻辑：如果开启了“仅限好友”
        if (friendsOnly) {
            const currentUser = await User.findById(userId);
            // 只查询作者 ID 在我好友列表里的留言
            matchStage = { authorId: { $in: currentUser.friends } };
        }

        // 3. 随机抽取一条留言 (使用 Lookup 关联作者信息)
        const randomMessage = await Message.aggregate([
            { $match: matchStage }, // 第一步：过滤（所有人或仅好友）
            { $sample: { size: 1 } }, // 第二步：随机抽1条
            {
                $lookup: {
                    from: 'users',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'authorInfo'
                }
            },
            { $unwind: { path: '$authorInfo', preserveNullAndEmptyArrays: true } },
            {
                $project: { // 只返回需要的字段，保护隐私
                    content: 1,
                    createdAt: 1,
                    "authorInfo.username": 1
                }
            }
        ]);

        // 4. 处理没有留言的情况（比如还没好友发布过留言）
        const messageResult = randomMessage[0] || {
            content: friendsOnly ? "你的好友们还没留下过漂流瓶哦..." : "你是第一个签到的人，留下一句话鼓励别人吧！",
            authorInfo: { username: "系统提示" },
            createdAt: new Date()
        };

        res.json({
            message: '签到成功！',
            lastCheckIn: user.lastCheckIn,
            dailyInspiration: messageResult
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: '服务器错误' });
    }
});

// 🌟 功能 2：发布漂流瓶 (Leave a message)
// 请求路径: POST http://localhost:3000/actions/message
router.post('/message', auth, async (req, res) => {
    try {
        const { content } = req.body;
        const userId = req.userData.userId;

        if (!content) return res.status(400).json({ message: '留言不能为空' });

        const newMessage = new Message({
            content: content,
            authorId: userId
        });

        await newMessage.save();
        res.status(201).json({ message: '留言已放入漂流瓶，随机传送给其他幸存者。' });

    } catch (error) {
        res.status(500).json({ message: '服务器错误' });
    }
});
// 🌟 功能 3：添加好友 (简单实现：通过用户名添加)
// POST http://localhost:3000/actions/add-friend
router.post('/add-friend', auth, async (req, res) => {
    try {
        const { friendName } = req.body;
        const friend = await User.findOne({ username: friendName });

        if (!friend) return res.status(404).json({ message: '找不到该用户' });
        if (friend._id.toString() === req.userData.userId) return res.status(400).json({ message: '不能添加自己为好友' });

        // 将好友 ID 加入自己的 friends 数组 (使用 $addToSet 避免重复添加)
        await User.findByIdAndUpdate(req.userData.userId, {
            $addToSet: { friends: friend._id }
        });

        res.json({ message: `成功关注 ${friendName}！` });
    } catch (error) {
        res.status(500).json({ message: '添加失败' });
    }
});

// 🌟 功能 4：查看好友签到状态 (含 3天预警逻辑)
// GET http://localhost:3000/actions/friends-status
// 🌟 修复版：查看好友签到状态
router.get('/friends-status', auth, async (req, res) => {
    try {
        // 1. 确保 populate 包含 _id
        const user = await User.findById(req.userData.userId).populate('friends', 'username lastCheckIn _id');

        const now = new Date();
        const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;

        const friendsStatus = user.friends.map(friend => {
            const lastActive = friend.lastCheckIn ? new Date(friend.lastCheckIn) : null;
            let status = "正常";
            let warning = false;

            if (!lastActive) {
                status = "从未签到";
                warning = true;
            } else if (now - lastActive > threeDaysInMs) {
                status = "异常：超过3天未签到！";
                warning = true;
            }

            // 🌟 关键修复点：在这里必须把 friend._id 返回给前端
            return {
                _id: friend._id, // <--- 添加这一行
                username: friend.username,
                lastCheckIn: friend.lastCheckIn,
                status: status,
                warning: warning
            };
        });

        res.json(friendsStatus);
    } catch (error) {
        res.status(500).json({ message: '获取好友状态失败' });
    }
});

// 🌟 新增：仅获取随机留言（不触发签到）
// GET http://localhost:3000/actions/random-inspiration?friendsOnly=true
router.get('/random-inspiration', auth, async (req, res) => {
    try {
        const userId = req.userData.userId;
        const friendsOnly = req.query.friendsOnly === 'true'; // 注意：GET请求参数是字符串

        let matchStage = {};
        if (friendsOnly) {
            const currentUser = await User.findById(userId);
            matchStage = { authorId: { $in: currentUser.friends } };
        }

        const randomMessage = await Message.aggregate([
            { $match: matchStage },
            { $sample: { size: 1 } },
            {
                $lookup: {
                    from: 'users',
                    localField: 'authorId',
                    foreignField: '_id',
                    as: 'authorInfo'
                }
            },
            { $unwind: { path: '$authorInfo', preserveNullAndEmptyArrays: true } },
            { $project: { content: 1, createdAt: 1, "authorInfo.username": 1 } }
        ]);

        res.json(randomMessage[0] || { content: "暂无留言" });
    } catch (error) {
        res.status(500).json({ message: '获取失败' });
    }
});

// 🌟 新增：删除好友 (取消关注)
// DELETE http://localhost:3000/actions/remove-friend/:friendId
router.delete('/remove-friend/:friendId', auth, async (req, res) => {
    try {
        const userId = req.userData.userId;
        const friendId = req.params.friendId;

        // 从当前用户的 friends 数组中移除该好友的 ID
        await User.findByIdAndUpdate(userId, {
            $pull: { friends: friendId }
        });

        res.json({ message: '已取消关注该好友' });
    } catch (error) {
        res.status(500).json({ message: '删除失败' });
    }
});

module.exports = router;