<template>
  <div class="app">
    <h1>Electron + Vue3 自动更新 Demo</h1>
    <button @click="handleCheckUpdate">手动检查更新</button>
    <div class="status" v-if="status">{{ status }}</div>
    <div class="progress" v-if="progress > 0">
      下载进度：{{ progress.toFixed(2) }}%
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';

// 状态和进度
const status = ref('');
const progress = ref(0);

// 挂载时监听更新事件
onMounted(() => {
  // 监听更新可用
  window.electronAPI.onUpdateAvailable((info) => {
    status.value = `发现新版本：${info.version}`;
    progress.value = 0;
  });

  // 监听更新不可用
  window.electronAPI.onUpdateNotAvailable((info) => {
    status.value = '当前已是最新版本';
    progress.value = 0;
  });

  // 监听下载进度
  window.electronAPI.onUpdateDownloadProgress((p) => {
    progress.value = p.percent;
    status.value = '正在下载更新包...';
  });

  // 监听更新错误
  window.electronAPI.onUpdateError((message) => {
    status.value = `更新失败：${message}`;
    progress.value = 0;
  });

  // 监听下载开始
  window.electronAPI.onUpdateDownloadStart(() => {
    status.value = '开始下载更新包...';
    progress.value = 0;
  });
});

// 卸载时移除监听（防止内存泄漏）
onUnmounted(() => {
  window.electronAPI.removeAllListeners();
});

// 手动检查更新
const handleCheckUpdate = async () => {
  status.value = '正在检查更新...';
  progress.value = 0;
  try {
    await window.electronAPI.checkForUpdates();
  } catch (err) {
    status.value = `检查更新失败：${err.message}`;
  }
};
</script>

<style scoped>
.app {
  text-align: center;
  padding: 50px;
}

button {
  padding: 10px 20px;
  font-size: 16px;
  cursor: pointer;
  margin: 20px 0;
}

.status {
  color: #333;
  font-size: 16px;
  margin: 10px 0;
}

.progress {
  color: #007acc;
  font-size: 16px;
  margin: 10px 0;
}
</style>