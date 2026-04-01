import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import AdminView from '../views/AdminView.vue'
import AdminLoginView from '../views/AdminLoginView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/admin-login', name: 'admin-login', component: AdminLoginView },
  {
    path: '/admin',
    name: 'admin',
    component: AdminView,
    meta: { requiresAdmin: true }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// 🌟 全局路由守卫
router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('user_token');
  const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');

  // 定义不需要登录就能访问的白名单
  const publicPages = ['/login', '/admin-login'];
  const authRequired = !publicPages.includes(to.path);

  // 1. 核心逻辑：如果没有登录且访问受限页面 -> 重定向到登录页
  if (authRequired && !token) {
    return next('/login');
  }

  // 2. 权限逻辑：如果去管理页，检查是否为 admin
  if (to.meta.requiresAdmin) {
    if (userInfo.role === 'admin') {
      next();
    } else {
      alert("权限不足");
      next('/admin-login');
    }
  }
  // 3. 正常放行
  else {
    next();
  }
});

export default router