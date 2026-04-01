import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:3000' // 你的后端地址
});

// 🌟 请求拦截器：每次发请求前，自动把本地存储的 Token 塞进请求头
api.interceptors.request.use(config => {
    const token = localStorage.getItem('user_token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
}, error => {
    return Promise.reject(error);
});

export default api;