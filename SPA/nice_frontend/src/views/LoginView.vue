<template>
  <div class="login-page d-flex align-items-center">
    <div class="container">
      <div class="row justify-content-center">
        <div class="col-11 col-sm-8 col-md-6 col-lg-4">
          <div class="auth-card shadow-lg p-4 p-md-5 animate__animated animate__fadeIn">
            <div class="text-center mb-4">
              <h2 class="fw-bold text-primary">I'M ALIVE</h2>
              <p class="text-secondary small">无论如何，请先登录</p>
            </div>
            
            <div class="form-floating mb-3">
              <input v-model="form.username" type="text" class="form-control" id="userIn" placeholder="Username">
              <label for="userIn">用户名</label>
            </div>
            <div class="form-floating mb-4">
              <input v-model="form.password" type="password" class="form-control" id="passIn" placeholder="Password">
              <label for="passIn">密码</label>
            </div>

            <button @click="handleAuth" class="btn btn-primary btn-lg w-100 shadow-sm mb-3 py-2">
              {{ isLogin ? '开启新的一天' : '加入这个世界' }}
            </button>
            
            <div class="text-center">
              <span class="text-muted small">{{ isLogin ? '还没有账号?' : '已经有账号?' }}</span>
              <a href="javascript:void(0)" @click="isLogin = !isLogin" class="ms-2 text-decoration-none fw-bold">
                {{ isLogin ? '现在注册' : '立即登录' }}
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 90vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
}
.auth-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  border: none;
}
.form-control {
  border-radius: 10px;
  background-color: #f8f9fa;
}
.btn-primary {
  border-radius: 10px;
  background: linear-gradient(45deg, #4facfe 0%, #00f2fe 100%);
  border: none;
  transition: transform 0.2s;
}
.btn-primary:hover {
  transform: translateY(-2px);
}
</style>

<script setup>
import { ref } from 'vue';
import api from '../api';
import { useRouter } from 'vue-router';

const isLogin = ref(true);
const form = ref({ username: '', password: '' });
const router = useRouter();

const handleAuth = async () => {
  const url = isLogin.value ? '/users/login' : '/users/register';
  try {
    const res = await api.post(url, form.value);
    if (isLogin.value) {
      localStorage.setItem('user_token', res.data.token);
      localStorage.setItem('user_info', JSON.stringify(res.data.user));
      router.push('/');
    } else {
      alert("欢迎加入，请登录开始你的记录");
      isLogin.value = true;
    }
  } catch (err) {
    alert(err.response?.data?.message || "出错了，请重试");
  }
};
</script>

