<template>
  <div class="admin-login-page d-flex align-items-center">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-11 col-md-4">
          <div class="card border-0 shadow-lg bg-dark text-white p-4">
            <div class="text-center mb-4">
              <h3 class="fw-bold">系统管理后台</h3>
              <p class="text-secondary small">请输入管理员凭证</p>
            </div>
            
            <div class="mb-3">
              <label class="form-label small">管理员账号</label>
              <input v-model="form.username" type="text" class="form-control bg-secondary text-white border-0" />
            </div>
            <div class="mb-4">
              <label class="form-label small">安全密码</label>
              <input v-model="form.password" type="password" class="form-control bg-secondary text-white border-0" />
            </div>

            <button @click="handleLogin" class="btn btn-outline-light w-100 py-2 fw-bold">
              授权并进入
            </button>
            <div class="mt-3 text-center">
              <router-link to="/" class="text-secondary text-decoration-none small">返回普通用户主页</router-link>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-login-page {
  min-height: 100vh;
  background-color: #1a1a1a; /* 管理员页面用深色背景，显得正式 */
}
.card { border-radius: 15px; }
</style>

<script setup>
import { ref } from 'vue';
import api from '../api';
import { useRouter } from 'vue-router';

const form = ref({ username: '', password: '' });
const router = useRouter();

const handleLogin = async () => {
  try {
    const res = await api.post('/users/login', form.value);
    
    // 关键逻辑：在前端也要判断返回的 role 是不是 admin
    if (res.data.user.role !== 'admin') {
      alert("错误：您不是管理员，无法进入此区域！");
      return;
    }

    localStorage.setItem('user_token', res.data.token);
    localStorage.setItem('user_info', JSON.stringify(res.data.user));
    router.push('/admin'); // 登录成功直接跳转到管理页
  } catch (err) {
    alert("登录失败：账号或密码不正确");
  }
};
</script>