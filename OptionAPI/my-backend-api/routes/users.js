const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt'); // 引入加密库
const User = require('../models/User'); // 引入我们写的 User 模型 (注意路径有 ../)
const jwt = require('jsonwebtoken'); // 确保在文件顶部引入了 jwt

/* 
  🌟 注册接口
  完整的请求路径将是: POST http://localhost:3000/users/register 
*/
router.post('/register', async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // 1. 检查有没有漏填信息
    if (!username || !password) {
      return res.status(400).json({ message: '用户名和密码是必填项！' });
    }

    // 2. 检查数据库里是否已经有这个用户名了
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(400).json({ message: '该用户名已被注册，请换一个！' });
    }

    // 3. 密码加密 (核心操作，保证安全)
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // 4. 创建新用户并保存到数据库
    const newUser = new User({
      username: username,
      password: hashedPassword,
      // role: role || 'user' // 默认是普通用户
      role: 'user' // 正常注册只能是普通用户
    });

    await newUser.save();

    // 5. 返回成功响应
    res.status(201).json({
      message: '注册成功！',
      user: {
        _id: newUser._id,
        username: newUser.username,
        role: newUser.role
      }
    });

  } catch (error) {
    console.error('注册接口报错:', error);
    res.status(500).json({ message: '服务器内部错误' });
  }
});



// 🌟 登录接口 (Login API)
// 请求路径: POST http://localhost:3000/users/login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // 1. 验证输入是否完整
    if (!username || !password) {
      return res.status(400).json({ message: '请提供用户名和密码' });
    }

    // 2. 在数据库中查找该用户
    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 3. 验证密码 (将输入的明文密码与数据库里的加密密码比对)
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: '用户名或密码错误' });
    }

    // 4. 生成 Token (这就是那10分的关键！)
    // 我们在 Token 里存入用户的 ID 和 角色 (role)
    const secretKey = 'MY_SUPER_SECRET_KEY_2026'; // 在实际生产中这应该放在 .env 文件里
    const token = jwt.sign(
      { userId: user._id, role: user.role },
      secretKey,
      { expiresIn: '24h' } // Token 有效期 24 小时
    );

    // 5. 返回 Token 和用户信息给前端
    res.status(200).json({
      message: '登录成功！',
      token: token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role
      }
    });

  } catch (error) {
    console.error('登录接口报错:', error);
    res.status(500).json({ message: '服务器内部错误' });
  }
});

module.exports = router;