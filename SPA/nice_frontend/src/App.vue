<template>
  <!-- 这里的 id="app-container" 是为了确保它是从上往下排列 -->
  <div id="app-container">
    <!-- 导航栏 -->
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm">
      <div class="container">
        <router-link class="navbar-brand fw-bold" to="/">我想活着 (Stay Alive)</router-link>
        <div class="navbar-nav ms-auto" v-if="isLoggedIn">
          <router-link class="nav-link" to="/">主页</router-link>
          <router-link v-if="isAdmin" class="nav-link" to="/admin">管理后台</router-link>
          <button @click="logout" class="btn btn-outline-light btn-sm ms-3">退出</button>
        </div>
      </div>
    </nav>
    
    <!-- 页面内容主体 -->
    <main>
      <router-view />
    </main>
  </div>
</template>

<style>
/* 全局重置，防止 Vue 默认样式干扰 */
body, html {
  margin: 0;
  padding: 0;
  width: 100%;
  height: 100%;
  /* background-color: #f5f7fa; 给全站一个浅灰背景，显高级 */
}

#app {
  max-width: 100% !important; /* 强制覆盖 Vue 默认的 1280px 限制 */
  margin: 0 !important;
  padding: 0 !important;
  display: block !important; /* 强制取消默认的 flex 居中 */
}

#app-container {
  width: 100vw;
  min-height: 100vh;
}


</style>

<script setup>
import { ref, watchEffect } from 'vue';
import { useRouter } from 'vue-router';

const isLoggedIn = ref(false);
const isAdmin = ref(false);
const router = useRouter();

watchEffect(() => {
  isLoggedIn.value = !!localStorage.getItem('user_token');
  const user = JSON.parse(localStorage.getItem('user_info') || '{}');
  isAdmin.value = user.role === 'admin';
});

const logout = () => {
  localStorage.clear();
  router.push('/login');
};
</script>