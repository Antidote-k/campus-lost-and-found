<template>
  <view class="page-shell cam-root">
    <app-header title="物品拍照">
      <template #right>
        <view class="cam-top-btn" :class="{ active: flash }" @tap="flash = !flash">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
        </view>
      </template>
    </app-header>

    <view class="content cam-content">
      <view class="viewfinder">
        <view class="vf-frame">
          <view class="vf-corner tl"></view>
          <view class="vf-corner tr"></view>
          <view class="vf-corner bl"></view>
          <view class="vf-corner br"></view>
          <view class="vf-hint">
            <text class="vf-hint-emoji">📷</text>
            <text>将物品对准框内</text>
          </view>
          <view class="vf-guide">
            <text>💡</text>
            <text>保持稳定，光线充足效果更好</text>
          </view>
        </view>
      </view>

      <view class="thumb-strip">
        <view
          v-for="(t, i) in thumbs"
          :key="i"
          class="thumb"
          :class="{ filled: t.filled, active: i === activeThumb }"
          @tap="activeThumb = i"
        >
          <text v-if="t.filled" class="thumb-emoji">📸</text>
        </view>
        <view class="thumb add" @tap="addThumb">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
        </view>
        <text class="thumb-count">{{ thumbs.filter(t => t.filled).length }}/{{ total }}</text>
      </view>

      <view class="capture-area safe-bottom">
        <view class="cap-side" @tap="pickFromAlbum">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
        </view>
        <view class="capture-btn" @tap="capture">
          <view class="cap-inner"></view>
          <text class="cap-label">拍摄</text>
        </view>
        <view class="cap-side" @tap="switchCam">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
        </view>
      </view>

      <view class="next-bar safe-bottom">
        <button class="next-btn" @tap="onNext">下一步</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../../components/app-header.vue'

const flash = ref(false)
const activeThumb = ref(0)
const total = 6
// 演示模式：从空态开始，拍摄后才出现缩略图
const thumbs = ref([
  { filled: false }, { filled: false }, { filled: false },
  { filled: false }, { filled: false }, { filled: false }
])

// 真实选图：拍照或从相册选择，填入缩略图槽位（path 供后续上传使用）
function chooseImage (sourceType) {
  const idx = thumbs.value.findIndex(t => !t.filled)
  if (idx < 0) {
    uni.showToast({ title: '已达上限 6 张', icon: 'none' })
    return
  }
  uni.chooseImage({
    count: 1,
    sourceType: sourceType,
    success: (res) => {
      const p = res.tempFilePaths && res.tempFilePaths[0]
      if (!p) return
      thumbs.value[idx] = { filled: true, path: p }
      activeThumb.value = idx
      uni.showToast({ title: '已添加照片', icon: 'none' })
    },
    fail: () => {
      if (sourceType[0] === 'camera') uni.showToast({ title: '相机不可用，请从相册选择', icon: 'none' })
    }
  })
}
const capture = () => chooseImage(['camera'])
const addThumb = () => chooseImage(['album'])
const pickFromAlbum = () => chooseImage(['album'])
const switchCam = () => uni.showToast({ title: '请在真机环境使用此功能', icon: 'none' })
const onNext = () => {
  const shotCount = thumbs.value.filter(t => t.filled).length
  if (shotCount === 0) {
    uni.showToast({ title: '请先拍摄至少 1 张照片', icon: 'none' })
    return
  }
  uni.navigateTo({ url: '/pages/register-photo-confirm/register-photo-confirm?count=' + shotCount })
}
</script>

<style scoped>
.cam-root { background: #0F1419; }
.cam-root :deep(.app-header__title) { color: #FFFFFF; }
.content { position: relative; z-index: 1; }
.cam-content {
  display: flex; flex-direction: column;
  height: calc(100vh - 56px);
  padding: 8px 16px 0; box-sizing: border-box;
  overflow: hidden;
}

/* 取景框 —— 占据剩余空间，不依赖 aspect-ratio 避免被压扁 */
.viewfinder { flex: 1 1 0; display: flex; align-items: center; justify-content: center; padding: 12px 0; min-height: 0; }
.vf-frame {
  width: 100%; height: 100%; max-width: 380px;
  border: 2px solid rgba(255,255,255,.3); border-radius: 16px;
  position: relative; background: rgba(255,255,255,.03);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
}
.vf-corner { position: absolute; width: 24px; height: 24px; border-color: var(--campus-primary); }
.vf-corner.tl { top: -2px; left: -2px; border-top: 3px solid; border-left: 3px solid; border-radius: 4px 0 0 0; }
.vf-corner.tr { top: -2px; right: -2px; border-top: 3px solid; border-right: 3px solid; border-radius: 0 4px 0 0; }
.vf-corner.bl { bottom: -2px; left: -2px; border-bottom: 3px solid; border-left: 3px solid; border-radius: 0 0 0 4px; }
.vf-corner.br { bottom: -2px; right: -2px; border-bottom: 3px solid; border-right: 3px solid; border-radius: 0 0 4px 0; }
/* 居中提示 —— 在取景框上半区 */
.vf-hint { display: flex; flex-direction: column; align-items: center; gap: 8px; color: rgba(255,255,255,.55); font-size: 13px; padding-bottom: 40px; }
.vf-hint-emoji { font-size: 40px; }
/* 底部提示条 —— 绝对定位在底部，不与居中提示重叠 */
.vf-guide {
  position: absolute; bottom: 12px; left: 12px; right: 12px;
  background: rgba(0,0,0,.6); border-radius: 10px; padding: 8px 12px;
  display: flex; align-items: center; gap: 8px; font-size: 12px; color: rgba(255,255,255,.85);
}

/* 缩略图条 —— 纯 view 横排（不用 scroll-view 避免 uni-app 横滚兼容问题） */
.thumb-strip {
  flex-shrink: 0;
  display: flex; flex-direction: row; align-items: center; gap: 10px;
  padding: 10px 0; overflow-x: auto;
}
.thumb-strip::-webkit-scrollbar { display: none; }
.thumb {
  width: 48px; height: 48px; border-radius: 8px; flex-shrink: 0;
  border: 2px solid rgba(255,255,255,.3); background: rgba(255,255,255,.08);
  display: flex; align-items: center; justify-content: center;
}
.thumb.filled { border-color: var(--campus-primary); background: rgba(10,186,181,.18); }
.thumb.active { box-shadow: 0 0 0 2px var(--campus-primary); }
.thumb-emoji { font-size: 22px; }
.thumb.add { border-style: dashed; color: rgba(255,255,255,.4); }
.thumb.add svg { width: 20px; height: 20px; }
.thumb-count { color: rgba(255,255,255,.5); font-size: 12px; margin-left: 4px; flex-shrink: 0; }

/* 拍摄区 */
.capture-area { flex-shrink: 0; display: flex; align-items: center; justify-content: center; gap: 40px; padding: 6px 0 34px; }
.next-bar { flex-shrink: 0; padding: 2px 16px calc(14px + env(safe-area-inset-bottom)); }
.next-btn { width: 100%; padding: 14px; border-radius: 12px; background: var(--grad-primary); color: #FFF; font-size: 16px; font-weight: 600; border: none; box-shadow: 0 8px 20px rgba(10,186,181,.28); }
.next-btn:active { filter: brightness(.97); transform: translateY(1px); }
.cap-side { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,.7); }
.cap-side svg { width: 22px; height: 22px; }
.capture-btn {
  width: 72px; height: 72px; border-radius: 50%; border: 4px solid #FFFFFF;
  background: transparent; display: flex; align-items: center; justify-content: center; position: relative;
}
.cap-inner { width: 56px; height: 56px; border-radius: 50%; background: #FFFFFF; }
.cap-label { position: absolute; bottom: -22px; left: 50%; transform: translateX(-50%); color: rgba(255,255,255,.55); font-size: 11px; white-space: nowrap; }

.cam-top-btn { width: 38px; height: 38px; border-radius: 50%; display: flex; align-items: center; justify-content: center; color: rgba(255,255,255,.8); }
.cam-top-btn svg { width: 20px; height: 20px; }
.cam-top-btn.active { color: #FBBF24; }
</style>
