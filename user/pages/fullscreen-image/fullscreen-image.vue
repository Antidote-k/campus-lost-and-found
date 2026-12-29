<template>
  <view class="page-shell fv-root">
    <view class="fv-top safe-top">
      <view class="fv-btn" @tap="back">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>
      </view>
      <text class="fv-counter">{{ index }}/{{ total }}</text>
      <view class="fv-btn" @tap="toast('更多')">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
      </view>
    </view>

    <view class="fv-stage" @tap="back">
      <image v-if="src" :src="src" class="fv-image" mode="aspectFit" />
      <view v-else class="fv-placeholder">
        <svg viewBox="0 0 24 24" fill="none" stroke="#888" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
        <text>物品图片预览</text>
      </view>
    </view>

    <view class="fv-bottom safe-bottom">
      <view class="fv-action" @tap="onSave">
        <view class="fv-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </view>
        <text>保存</text>
      </view>
      <view class="fv-action" @tap="toast('分享')">
        <view class="fv-circle">
          <svg viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
        </view>
        <text>分享</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const src = ref('')
const index = ref(1)
const total = ref(1)

function back () {
  uni.navigateBack()
}
function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}

onLoad((options) => {
  src.value = (options && options.src) || ''
  index.value = (options && options.index) || 1
  total.value = (options && options.total) || 1
})

function doSave (filePath) {
  uni.saveImageToPhotosAlbum({
    filePath,
    success: () => uni.showToast({ title: '已保存到相册', icon: 'success' }),
    fail: (err) => {
      const msg = (err && err.errMsg) || ''
      if (msg.includes('auth') || msg.includes('authorize')) {
        uni.showToast({ title: '请开启相册权限后重试', icon: 'none' })
      } else {
        uni.showToast({ title: '保存失败', icon: 'none' })
      }
    }
  })
}

function onSave () {
  if (!src.value) {
    uni.showToast({ title: '暂无可保存的图片', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中' })
  if (/^https?:\/\//.test(src.value)) {
    // 网络图片：先下载再保存
    uni.downloadFile({
      url: src.value,
      success: (res) => {
        uni.hideLoading()
        if (res.statusCode === 200 && res.tempFilePath) doSave(res.tempFilePath)
        else uni.showToast({ title: '保存失败', icon: 'none' })
      },
      fail: () => {
        uni.hideLoading()
        uni.showToast({ title: '下载失败', icon: 'none' })
      }
    })
  } else {
    uni.hideLoading()
    doSave(src.value)
  }
}
</script>

<style scoped>
.fv-root {
  min-height: 100vh;
  background: #0F0F0F;
  display: flex;
  flex-direction: column;
}
.fv-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: linear-gradient(180deg, rgba(0,0,0,.6), transparent);
  z-index: 10;
}
.fv-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255,255,255,.15);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
}
.fv-counter {
  font-size: 16px;
  font-weight: 500;
  color: rgba(255,255,255,.9);
}
.fv-stage {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px 16px;
}
.fv-image {
  width: 100%;
  height: 100%;
}
.fv-placeholder {
  width: 100%;
  height: 100%;
  background: #1A1A1A;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #888;
}
.fv-placeholder svg { width: 64px; height: 64px; }
.fv-placeholder text { font-size: 14px; }
.fv-bottom {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 32px;
  padding: 0 24px 24px;
  background: linear-gradient(0deg, rgba(0,0,0,.6), transparent);
  z-index: 10;
}
.fv-action {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}
.fv-circle {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: rgba(255,255,255,.15);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(8px);
}
.fv-circle svg { width: 22px; height: 22px; color: #FFF; }
.fv-action text { font-size: 11px; color: rgba(255,255,255,.8); }
</style>
