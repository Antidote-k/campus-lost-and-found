<template>
  <view class="page-shell uc-root">
    <app-header title="拾取拍照">
      <template #right>
        <view class="uc-top-btn" :class="{ active: flash }" @tap="flash = !flash">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </view>
      </template>
    </app-header>

    <view class="content uc-content">
      <view class="status-pill">
        <view class="status-dot"></view>
        <text>AI 识别就绪</text>
      </view>

      <view class="viewfinder">
        <view class="vf-frame">
          <view class="vf-corner tl"></view>
          <view class="vf-corner tr"></view>
          <view class="vf-corner bl"></view>
          <view class="vf-corner br"></view>
          <view class="vf-cross-h"></view>
          <view class="vf-cross-v"></view>
          <view class="vf-center"></view>
          <view class="scan-overlay">
            <text class="scan-label">AI 将自动识别物品</text>
          </view>
        </view>
      </view>

      <view class="tip">
        <text>💡</text>
        <text>请将物品放置在取景框中央，确保光线充足</text>
      </view>

      <view class="capture-area safe-bottom">
        <view class="cap-side" @tap="pickAlbum">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
        </view>
        <view class="capture-btn" @tap="capture">
          <view class="cap-inner"></view>
        </view>
        <view class="cap-side" @tap="switchCam">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 16v4a2 2 0 01-2 2H6a2 2 0 01-2-2v-4"/><polyline points="12 12 8 16 16 16 12 12"/><line x1="12" y1="8" x2="12" y2="16"/></svg>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../../components/app-header.vue'

const flash = ref(false)

// 选中图片后带入确认页（photo 为临时路径，模拟 AI 识别入口）
function goConfirm (photoPath) {
  uni.showLoading({ title: 'AI 识别中' })
  setTimeout(() => {
    uni.hideLoading()
    const q = photoPath ? '?photo=' + encodeURIComponent(photoPath) : ''
    uni.navigateTo({ url: '/pages/upload-confirm/upload-confirm' + q })
  }, 600)
}

// 拍照：调用系统相机（本地/模拟器环境自动降级为选图）
const capture = () => {
  uni.chooseImage({
    count: 1,
    sourceType: ['camera'],
    success: (res) => goConfirm(res.tempFilePaths && res.tempFilePaths[0]),
    fail: () => {
      // 相机不可用时提示从相册选择
      uni.showToast({ title: '相机不可用，请从相册选择', icon: 'none' })
    }
  })
}

// 从相册选择
const pickAlbum = () => {
  uni.chooseImage({
    count: 1,
    sourceType: ['album'],
    success: (res) => goConfirm(res.tempFilePaths && res.tempFilePaths[0]),
    fail: () => uni.showToast({ title: '未选择图片', icon: 'none' })
  })
}

// 切换镜头：本地演示无真实相机，给出提示
const switchCam = () => uni.showToast({ title: '请在真机环境使用此功能', icon: 'none' })
</script>

<style scoped>
.uc-root { background: #0F1419; }
.uc-root :deep(.app-header__title) { color: #FFFFFF; }
.content { position: relative; z-index: 1; }
.uc-content {
  display: flex; flex-direction: column;
  height: calc(100vh - 56px);
  padding: 8px 32px 0; box-sizing: border-box;
  overflow: hidden;
}

.status-pill {
  align-self: center; display: inline-flex; align-items: center; gap: 6px;
  font-size: 13px; font-weight: 600; color: #FFF;
  background: rgba(10,186,181,.30); padding: 4px 14px; border-radius: 9999px; margin-bottom: 14px;
}
.status-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--campus-primary); }

.viewfinder { flex: 1 1 0; display: flex; align-items: center; justify-content: center; padding: 12px 0; min-height: 0; }
.vf-frame {
  width: 100%; height: 100%; max-width: 380px;
  border: 2px solid rgba(255,255,255,.25); border-radius: 20px;
  position: relative; overflow: hidden; background: #1A202C;
}
.vf-corner { position: absolute; width: 28px; height: 28px; border-color: var(--campus-primary); border-style: solid; border-width: 0; }
.corner-tl { top: 12px; left: 12px; border-top-width: 3px; border-left-width: 3px; border-top-left-radius: 8px; }
.corner-tr { top: 12px; right: 12px; border-top-width: 3px; border-right-width: 3px; border-top-right-radius: 8px; }
.corner-bl { bottom: 12px; left: 12px; border-bottom-width: 3px; border-left-width: 3px; border-bottom-left-radius: 8px; }
.corner-br { bottom: 12px; right: 12px; border-bottom-width: 3px; border-right-width: 3px; border-bottom-right-radius: 8px; }
.vf-center { position: absolute; top: 50%; left: 50%; transform: translate(-50%,-50%); width: 60px; height: 60px; border: 1.5px solid rgba(10,186,181,.5); border-radius: 4px; }
.vf-cross-h { position: absolute; top: 50%; left: 10%; right: 10%; height: 1px; background: rgba(10,186,181,.15); }
.vf-cross-v { position: absolute; left: 50%; top: 10%; bottom: 10%; width: 1px; background: rgba(10,186,181,.15); }
.scan-overlay { position: absolute; bottom: 0; left: 0; right: 0; height: 40%; background: linear-gradient(to top, rgba(10,186,181,.10), transparent); display: flex; align-items: flex-end; justify-content: center; padding-bottom: 16px; }
.scan-label { font-size: 11px; font-weight: 500; color: rgba(10,186,181,.9); background: rgba(0,0,0,.5); padding: 4px 12px; border-radius: 9999px; }

.tip { flex-shrink: 0; padding: 14px 0 8px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 13px; color: rgba(255,255,255,.6); }

.capture-area { flex-shrink: 0; display: flex; align-items: center; justify-content: center; gap: 40px; padding: 18px 0 28px; }
.cap-side { width: 48px; height: 48px; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,.7); }
.cap-side svg { width: 24px; height: 24px; }
.capture-btn { width: 76px; height: 76px; border-radius: 50%; border: 5px solid #FFF; background: rgba(255,255,255,.95); display: flex; align-items: center; justify-content: center; }
.cap-inner { width: 58px; height: 58px; border-radius: 50%; background: #FFF; }

.uc-top-btn { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,.8); }
.uc-top-btn svg { width: 20px; height: 20px; }
.uc-top-btn.active { color: #FBBF24; }
</style>
