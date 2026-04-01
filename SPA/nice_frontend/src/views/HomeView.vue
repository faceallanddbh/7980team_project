<template>
  <div class="container py-4 ">
    <div class="row g-4">
      <!-- 左侧：核心互动区 -->
      <div class="col-12 col-lg-7">
        <div class="glass-card p-4 p-md-5 text-center mb-4">
          <h2 class="display-6 fw-bold mb-1">你好, <span class="text-primary">{{ username }}</span></h2>
          <p class="text-secondary small mb-4">记录下你存在的每一天</p>
          
          <div class="checkin-section my-5">
            <button @click="checkIn" class="checkin-btn mb-4">
              <div class="btn-inner">
                <i class="bi bi-suit-heart-fill"></i>
                <span>我还活着</span>
              </div>
            </button>

            <div class="d-flex justify-content-center align-items-center mb-2">
              <div class="form-check form-switch p-0 d-flex align-items-center gap-2">
                <input v-model="isFriendsOnly" @change="savePreference" class="form-check-input ms-0" type="checkbox" id="friendSwitch">
                <label class="form-check-label small text-muted cursor-pointer" for="friendSwitch">
                  {{ isFriendsOnly ? '🌟 仅接受好友的鼓励' : '🌍 接受全世界的鼓励' }}
                </label>
              </div>
            </div>
          </div>

          <!-- 留言显示区 -->
          <div class="inspiration-container" style="min-height: 200px;">
            <div v-if="inspiration" class="inspiration-card p-4 animate__animated animate__fadeIn">
              <div class="quote-icon"><i class="bi bi-quote"></i></div>
              <p class="message-text fs-5 mb-4 px-3">{{ inspiration.content }}</p>
              
              <div class="message-footer d-flex justify-content-between align-items-center border-top pt-3 mx-2">
                <div class="author-info d-flex align-items-center">
                  <div class="avatar-mini me-2">{{ inspiration.authorInfo?.username?.charAt(0) }}</div>
                  <span class="fw-bold small text-dark">{{ inspiration.authorInfo?.username || '神秘人' }}</span>
                </div>
                <div class="time-info text-muted x-small">
                  <i class="bi bi-clock-history me-1"></i>
                  {{ formatFullDate(inspiration.createdAt) }}
                </div>
              </div>
            </div>
            <div v-else class="text-muted py-5 mt-4 border rounded-4 border-dashed">
              正在为你寻找温暖的留言...
            </div>
          </div>
        </div>

        <!-- 🌟 升级版：带情绪分析的发布卡片 -->
        <div class="glass-card p-4 shadow-sm">
          <h5 class="mb-3 fw-bold"><i class="bi bi-pencil-square me-2"></i>留下一句温柔的话</h5>
          
          <!-- 实时分析提示 -->
          <div v-if="newMessage" class="mb-2 animate__animated animate__fadeIn">
            <span v-if="sentimentScore > 0" class="badge bg-success-subtle text-success border">
              <i class="bi bi-emoji-smile-fill me-1"></i> 这句话很温柔 (能量值: +{{ sentimentScore }})
            </span>
            <span v-else-if="sentimentScore < 0" class="badge bg-danger-subtle text-danger border">
              <i class="bi bi-emoji-frown-fill me-1"></i> 似乎有点忧伤 (能量值: {{ sentimentScore }})
            </span>
            <span v-else class="badge bg-light text-muted border">
              平静的陈述
            </span>
          </div>

          <textarea 
            v-model="newMessage" 
            @input="analyzeSentiment"
            class="form-control border-light-subtle bg-light mb-3" 
            rows="3" 
            placeholder="写点什么，这句话会随机出现在别人的签到页面...">
          </textarea>
          
          <div class="d-flex justify-content-between align-items-center">
            <small class="text-muted">
              {{ sentimentScore < 0 ? '建议换个更积极的词汇哦 ❤️' : '点击发布，传递温暖' }}
            </small>
            <button 
              @click="sendMessage" 
              :disabled="!newMessage.trim()"
              class="btn btn-primary rounded-pill px-5 shadow-sm">
              发布漂流瓶
            </button>
          </div>
        </div>
      </div>

      <!-- 右侧：好友列表区 -->
      <div class="col-12 col-lg-5">
        <!-- 此处保持你之前的代码不变... -->
        <div class="glass-card p-4 h-100">
          <h5 class="mb-4 fw-bold d-flex align-items-center">
            <i class="bi bi-people-fill me-2 text-primary"></i>好友生命体征
          </h5>
          <div class="input-group mb-4 shadow-sm rounded-pill overflow-hidden border">
            <input v-model="friendName" class="form-control border-0 px-3" placeholder="寻找好友用户名..." />
            <button @click="addFriend" class="btn btn-white border-0 text-primary fw-bold">添加</button>
          </div>
          <div class="friend-list">
            <div v-for="friend in friends" :key="friend.username" class="friend-item p-3 mb-3 d-flex justify-content-between align-items-center transition-all" :class="{'warning-card': friend.warning}">
              <div class="d-flex align-items-center">
                <div class="status-indicator me-3" :class="friend.warning ? 'status-danger' : 'status-safe'"></div>
                <div>
                  <div class="fw-bold">{{ friend.username }}</div>
                  <small class="text-muted">最后签到: {{ formatDate(friend.lastCheckIn) }}</small>
                </div>
              </div>
              <div class="d-flex align-items-center gap-2">
                <span v-if="friend.warning" class="badge rounded-pill bg-danger shadow-sm px-3">失去联系</span>
                <span v-else class="badge rounded-pill bg-success-subtle text-success border px-3">一切安好</span>
                <button @click="removeFriend(friend._id, friend.username)" class="btn btn-link text-danger p-0 ms-2"><i class="bi bi-x-circle-fill"></i></button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 此处保持之前的 CSS 样式不变... */
.glass-card { background: white; border-radius: 28px; border: 1px solid #f0f0f0; box-shadow: 0 15px 35px rgba(0,0,0,0.03); }
.checkin-btn { width: 180px; height: 180px; border-radius: 50%; border: 8px solid #f8f9fa; background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); color: white; transition: all 0.4s; box-shadow: 0 15px 30px rgba(79, 172, 254, 0.3); }
.btn-inner { display: flex; flex-direction: column; align-items: center; }
.inspiration-card { background: #fdfdfd; border: 1px solid #eee; border-radius: 20px; position: relative; }
.quote-icon { position: absolute; top: 10px; left: 15px; font-size: 2rem; color: #00f2fe; opacity: 0.2; }
.avatar-mini { width: 24px; height: 24px; border-radius: 50%; background: #00f2fe; color: white; display: flex; align-items: center; justify-content: center; font-size: 0.7rem; }
.friend-item { background: #fafafa; border-radius: 18px; }
.warning-card { background: #fff5f5; border-color: #feb2b2; animation: pulse 2s infinite; }
.status-safe { background: #48bb78; }
.status-danger { background: #f56565; }
.status-indicator { width: 12px; height: 12px; border-radius: 50%; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.7; } }
</style>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
// 🌟 引入情绪分析库
import sentiment from 'wink-sentiment';

const username = JSON.parse(localStorage.getItem('user_info'))?.username || '幸存者';
const isFriendsOnly = ref(localStorage.getItem('isFriendsOnly') === 'true');
const inspiration = ref(null);
const newMessage = ref('');
const sentimentScore = ref(0); // 🌟 存储当前输入的情绪分数
const friendName = ref('');
const friends = ref([]);

// 🌟 情绪分析逻辑
const analyzeSentiment = () => {
  if (!newMessage.value.trim()) {
    sentimentScore.value = 0;
    return;
  }
  const result = sentiment(newMessage.value);
  sentimentScore.value = result.score;
};

const savePreference = () => {
  localStorage.setItem('isFriendsOnly', isFriendsOnly.value);
  loadInspiration();
};

const loadInspiration = async () => {
  try {
    const res = await api.get(`/actions/random-inspiration?friendsOnly=${isFriendsOnly.value}`);
    inspiration.value = res.data;
  } catch (e) { console.error(e); }
};

const fetchData = async () => {
  try {
    const res = await api.get('/actions/friends-status');
    friends.value = res.data;
  } catch (e) { console.error(e) }
};

const checkIn = async () => {
  try {
    const res = await api.post('/actions/checkin', { friendsOnly: isFriendsOnly.value });
    inspiration.value = res.data.dailyInspiration;
    alert("签到成功！很高兴今天还能见到你。");
    fetchData();
  } catch (e) { alert("签到失败"); }
};

// 🌟 增强版发送逻辑
const sendMessage = async () => {
  if(!newMessage.value.trim()) return;

  // 如果负能量太重，拦截一下（可选逻辑）
  if (sentimentScore.value < -2) {
    const goOn = confirm("系统检测到这句话可能带有一点负面情绪。这个平台旨在互相鼓励，你确定要发布吗？");
    if (!goOn) return;
  }

  await api.post('/actions/message', { content: newMessage.value });
  alert("留言已随着波浪飘向远方...");
  newMessage.value = '';
  sentimentScore.value = 0;
};

const addFriend = async () => {
  try {
    await api.post('/actions/add-friend', { friendName: friendName.value });
    friendName.value = '';
    fetchData();
  } catch (e) { alert("添加失败"); }
};

const removeFriend = async (id, name) => {
  if (confirm(`确定要取消关注 ${name} 吗？`)) {
    await api.delete(`/actions/remove-friend/${id}`);
    fetchData();
  }
};

const formatDate = (date) => {
  if (!date) return '从未签到';
  const d = new Date(date);
  return `${d.getMonth()+1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const formatFullDate = (date) => {
  if (!date) return '';
  return new Date(date).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
};

onMounted(() => {
  fetchData();
  loadInspiration();
});
</script>