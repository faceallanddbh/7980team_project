const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
    try {
        // 1. 从请求头中获取 Token (通常格式是: Bearer <token>)
        const token = req.headers.authorization.split(' ')[1];

        if (!token) {
            return res.status(401).json({ message: '未授权，请先登录' });
        }

        // 2. 验证 Token 是否有效
        const secretKey = 'MY_SUPER_SECRET_KEY_2026'; // 必须和登录时的一致
        const decodedToken = jwt.verify(token, secretKey);

        // 3. 将解析出来的用户信息挂载到 req 对象上，方便后面的接口使用
        req.userData = { userId: decodedToken.userId, role: decodedToken.role };

        // 4. 通过验证，继续执行下一个任务
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Token 无效或已过期，请重新登录' });
    }
};