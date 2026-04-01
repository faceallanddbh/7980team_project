<template>
  <div class="admin-container container-fluid p-0">
    <div class="row g-0">
      <!-- 1. 左侧侧边栏 (Sidebar) -->
      <div class="col-12 col-md-3 col-lg-2 bg-dark text-white min-vh-100 p-3 shadow-lg admin-sidebar">
        <div class="text-center mb-5 mt-3">
          <h5 class="fw-bold text-info"><i class="bi bi-shield-lock-fill me-2"></i>管理后台</h5>
          <hr class="opacity-25">
        </div>
        <div class="list-group list-group-flush">
          <button @click="activeTab = 'users'" class="menu-item" :class="{ 'active': activeTab === 'users' }">
            <i class="bi bi-people-fill me-3"></i>用户管理
          </button>
          <button @click="activeTab = 'messages'" class="menu-item" :class="{ 'active': activeTab === 'messages' }">
            <i class="bi bi-chat-quote-fill me-3"></i>留言监管
          </button>
        </div>
      </div>

      <!-- 2. 右侧主操作区 -->
      <div class="col-12 col-md-9 col-lg-10 p-4 bg-light shadow-inner">
        <div class="content-card p-4 shadow-sm bg-white">
          
          <!-- 顶部工具栏：搜索 + 新增 -->
          <div class="row mb-4 align-items-center g-3">
            <div class="col-12 col-md-6">
              <div class="input-group shadow-sm border rounded-pill overflow-hidden">
                <span class="input-group-text bg-white border-0"><i class="bi bi-search text-muted"></i></span>
                <input v-model="searchQuery" type="text" class="form-control border-0 ps-0" 
                       :placeholder="'搜索' + (activeTab === 'users' ? '用户名...' : '留言关键字...')">
              </div>
            </div>
            <div class="col-12 col-md-6 text-md-end">
              <button @click="openAddModal" class="btn btn-primary rounded-pill px-4 py-2 shadow-sm">
                <i class="bi bi-plus-circle me-2"></i>新增{{ activeTab === 'users' ? '用户' : '留言' }}
              </button>
            </div>
          </div>

          <!-- 用户管理表格 -->
          <div v-if="activeTab === 'users'" class="table-responsive animate__animated animate__fadeIn">
            <table class="table table-hover align-middle custom-table">
              <thead class="table-light text-secondary small text-uppercase">
                <tr>
                  <th style="width: 35%">账户信息</th>
                  <th style="width: 20%">角色权限</th>
                  <th style="width: 20%">最后活跃</th>
                  <th style="width: 25%">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in filteredUsers" :key="user._id">
                  <td>
                    <!-- 编辑模式：修改用户名和密码 -->
                    <div v-if="editingId === user._id" class="edit-inputs p-2 bg-light rounded border">
                      <div class="mb-2">
                        <small class="text-primary fw-bold">修改用户名:</small>
                        <input v-model="editForm.username" class="form-control form-control-sm mt-1" />
                      </div>
                      <div>
                        <small class="text-danger fw-bold">重置密码 (不改请留空):</small>
                        <input v-model="editForm.password" type="password" class="form-control form-control-sm mt-1" placeholder="输入新密码" />
                      </div>
                    </div>
                    <!-- 展示模式 -->
                    <div v-else class="d-flex align-items-center">
                      <div class="avatar-sm me-3">{{ user.username.charAt(0).toUpperCase() }}</div>
                      <span class="fw-bold">{{ user.username }}</span>
                    </div>
                  </td>
                  <td>
                    <select v-if="editingId === user._id" v-model="editForm.role" class="form-select form-select-sm">
                      <option value="user">普通用户</option>
                      <option value="admin">系统管理</option>
                    </select>
                    <span v-else class="badge rounded-pill" :class="user.role === 'admin' ? 'bg-dark' : 'bg-light text-dark border'">
                      {{ user.role }}
                    </span>
                  </td>
                  <td class="small text-muted">{{ formatDate(user.lastCheckIn) }}</td>
                  <td>
                    <div v-if="editingId === user._id">
                      <button @click="saveUser(user._id)" class="btn btn-success btn-sm me-2 px-3">保存</button>
                      <button @click="editingId = null" class="btn btn-light btn-sm border px-3">取消</button>
                    </div>
                    <div v-else>
                      <button @click="startEditUser(user)" class="btn btn-outline-primary btn-sm me-2"><i class="bi bi-pencil-square"></i></button>
                      <button @click="deleteUser(user._id)" class="btn btn-outline-danger btn-sm"><i class="bi bi-trash3"></i></button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- 留言管理区域 -->
          <div v-if="activeTab === 'messages'" class="animate__animated animate__fadeIn">
            <div class="row g-3">
              <div v-for="msg in filteredMessages" :key="msg._id" class="col-12 col-lg-6">
                <div class="card border-0 bg-light p-3 h-100 position-relative">
                  <div class="d-flex justify-content-between mb-3 align-items-center">
                    <span class="badge bg-white text-primary border px-3 py-2 shadow-sm">
                      作者: {{ msg.authorId?.username || '已注销' }}
                    </span>
                    <button @click="deleteMessage(msg._id)" class="btn-close shadow-none" style="font-size: 0.8rem;"></button>
                  </div>
                  
                  <textarea v-if="editingMsgId === msg._id" v-model="editMsgContent" class="form-control border-primary mb-2 shadow-sm" rows="3"></textarea>
                  <p v-else class="text-dark mb-3 px-2 fst-italic">"{{ msg.content }}"</p>
                  
                  <div class="text-end border-top pt-2">
                    <button v-if="editingMsgId === msg._id" @click="saveMessage(msg._id)" class="btn btn-sm btn-success px-4">更新内容</button>
                    <button v-else @click="startEditMsg(msg)" class="btn btn-sm btn-link text-decoration-none fw-bold">修正留言</button>
                  </div>
                </div>
              </div>
            </div>
            <div v-if="filteredMessages.length === 0" class="text-center py-5">
              <i class="bi bi-inbox display-4 text-light"></i>
              <p class="text-muted mt-3">没有找到相关数据</p>
            </div>
          </div>

        </div>
      </div>
    </div>

    <!-- 🌟 全局新增表单遮罩层 (Add Modal) -->
    <div v-if="showAddModal" class="modal-overlay d-flex align-items-center justify-content-center">
      <div class="modal-card card shadow-lg animate__animated animate__zoomIn">
        <div class="card-header bg-primary text-white p-3 border-0">
          <h5 class="mb-0 fw-bold">新增{{ activeTab === 'users' ? '幸存者账号' : '鼓励留言' }}</h5>
        </div>
        <div class="card-body p-4">
          <div v-if="activeTab === 'users'">
            <div class="mb-3">
              <label class="form-label small fw-bold">用户名</label>
              <input v-model="addForm.username" class="form-control bg-light" placeholder="请输入用户名" />
            </div>
            <div class="mb-3">
              <label class="form-label small fw-bold">初始密码</label>
              <input v-model="addForm.password" type="password" class="form-control bg-light" placeholder="请输入密码" />
            </div>
            <div class="mb-3">
              <label class="form-label small fw-bold">设置权限</label>
              <select v-model="addForm.role" class="form-select bg-light">
                <option value="user">普通用户</option>
                <option value="admin">系统管理</option>
              </select>
            </div>
          </div>
          <div v-else>
            <label class="form-label small fw-bold">留言内容</label>
            <textarea v-model="addForm.content" class="form-control bg-light" rows="5" placeholder="写一句鼓励的话..."></textarea>
          </div>
        </div>
        <div class="card-footer bg-white border-0 p-3 d-flex gap-2">
          <button @click="confirmAdd" class="btn btn-primary flex-grow-1 py-2 fw-bold">确认提交</button>
          <button @click="showAddModal = false" class="btn btn-light flex-grow-1 border py-2">取消</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 侧边栏菜单样式 */
.menu-item {
  width: 100%;
  padding: 15px 20px;
  background: none;
  border: none;
  color: #a0a0a0;
  text-align: left;
  border-radius: 12px;
  margin-bottom: 8px;
  transition: all 0.3s;
}
.menu-item:hover {
  background: rgba(255,255,255,0.05);
  color: white;
}
.menu-item.active {
  background: #0d6efd;
  color: white;
  box-shadow: 0 4px 15px rgba(13, 110, 253, 0.3);
}

/* 后台卡片样式 */
.content-card {
  border-radius: 20px;
  border: none;
}

/* 自定义表格 */
.custom-table { border-collapse: separate; border-spacing: 0 10px; }
.custom-table tr { border-radius: 10px; overflow: hidden; }
.avatar-sm {
  width: 32px; height: 32px; background: #e9ecef; border-radius: 8px;
  display: flex; align-items: center; justify-content: center; font-weight: bold; color: #495057;
}

/* 遮罩层 */
.modal-overlay {
  position: fixed; top: 0; left: 0; width: 100%; height: 100%;
  background: rgba(0,0,0,0.6); backdrop-filter: blur(4px); z-index: 9999;
}
.modal-card { width: 400px; border-radius: 20px; overflow: hidden; border: none; }

.shadow-inner { box-shadow: inset 0 0 20px rgba(0,0,0,0.02); }
</style>

<script setup>
import { ref, computed, onMounted } from 'vue';
import api from '../api';

const activeTab = ref('users');
const searchQuery = ref('');
const users = ref([]);
const messages = ref([]);

// 编辑状态控制
const editingId = ref(null);
const editForm = ref({ username: '', role: '', password: '' });
const editingMsgId = ref(null);
const editMsgContent = ref('');

// 新增状态控制
const showAddModal = ref(false);
const addForm = ref({ username: '', password: '', role: 'user', content: '' });

// 🌟 核心：差 (Search) 功能逻辑
const filteredUsers = computed(() => {
  return users.value.filter(u => u.username.toLowerCase().includes(searchQuery.value.toLowerCase()));
});
const filteredMessages = computed(() => {
  return messages.value.filter(m => m.content.toLowerCase().includes(searchQuery.value.toLowerCase()));
});

// 加载初始数据
const loadData = async () => {
  try {
    const [uRes, mRes] = await Promise.all([
      api.get('/admin/users'),
      api.get('/admin/messages')
    ]);
    users.value = uRes.data;
    messages.value = mRes.data;
  } catch (err) {
    console.error("加载失败", err);
  }
};

// --- 用户操作逻辑 ---
const openAddModal = () => {
  addForm.value = { username: '', password: '', role: 'user', content: '' };
  showAddModal.value = true;
};

const confirmAdd = async () => {
  try {
    const url = activeTab.value === 'users' ? '/admin/users' : '/admin/messages';
    await api.post(url, addForm.value);
    showAddModal.value = false;
    alert("成功新增记录");
    loadData();
  } catch (e) { alert(e.response?.data?.message || "操作失败"); }
};

const startEditUser = (u) => {
  editingId.value = u._id;
  // 🌟 初始化编辑表单，密码置空
  editForm.value = { username: u.username, role: u.role, password: '' }; 
};

const saveUser = async (id) => {
  try {
    await api.put(`/admin/users/${id}`, editForm.value);
    editingId.value = null;
    alert("用户信息已更新");
    loadData();
  } catch (e) { alert("更新失败"); }
};

const deleteUser = async (id) => {
  if (confirm("删除该账号将永久移除所有关联数据，确认吗？")) {
    await api.delete(`/admin/users/${id}`);
    loadData();
  }
};

// --- 留言操作逻辑 ---
const startEditMsg = (m) => {
  editingMsgId.value = m._id;
  editMsgContent.value = m.content;
};

const saveMessage = async (id) => {
  try {
    await api.put(`/admin/messages/${id}`, { content: editMsgContent.value });
    editingMsgId.value = null;
    alert("留言已修正");
    loadData();
  } catch (e) { alert("更新失败"); }
};

const deleteMessage = async (id) => {
  if (confirm("确认删除这条留言内容？")) {
    await api.delete(`/admin/messages/${id}`);
    loadData();
  }
};

const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN', { hour12: false }) : '暂无记录';

onMounted(loadData);
</script>