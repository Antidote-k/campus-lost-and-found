<template>
  <view class="page-shell ue-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="拾取上传" />

    <view class="content">
      <!-- 插图区 -->
      <view class="illustration">
        <view class="illus-icon">📷</view>
        <text class="illus-title">发现遗失物品？</text>
        <text class="illus-desc">拍一张照片，AI 将自动识别物品信息并帮助寻找失主</text>
      </view>

      <!-- 服务说明卡 -->
      <view class="info-card soft-card">
        <text class="info-title">上传后系统将自动完成以下操作</text>
        <view class="info-features">
          <view class="feature-item">
            <text class="feature-icon">🔍</text>
            <text class="feature-text">AI 自动识别物品类型与特征</text>
          </view>
          <view class="feature-item">
            <text class="feature-icon">📋</text>
            <text class="feature-text">发布到失物招领公共池</text>
          </view>
          <view class="feature-item">
            <text class="feature-icon">🤝</text>
            <text class="feature-text">匹配成功后协助联系交接</text>
          </view>
        </view>
      </view>

      <!-- 相机按钮 -->
      <view class="camera-btn" @tap="onCamera">
        <view class="camera-circle">📸</view>
        <text class="camera-label">拍一张照片</text>
      </view>
      <view class="camera-hint">💡 点击开始拍照识别物品</view>

      <!-- 隐私保护 -->
      <view class="privacy glass-card">
        <view class="privacy-head">
          <text class="privacy-icon">🔒</text>
          <text class="privacy-title">隐私保护说明</text>
        </view>
        <text class="privacy-text">您的拍摄照片将仅用于物品识别与失主匹配，不会被公开展示。照片将在匹配完成 30 天后自动删除。</text>
      </view>

      <!-- 确认勾选 -->
      <view class="checkbox-row" @tap="confirmed = !confirmed">
        <view class="checkbox" :class="{ checked: confirmed }">
          <svg v-if="confirmed" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
        <text class="checkbox-text">我确认<text class="hl">此物品非本人所有</text>，并愿意协助归还给失主</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import AppHeader from '../../components/app-header.vue'

const confirmed = ref(true)

const onCamera = () => {
  if (!confirmed.value) {
    return uni.showToast({ title: '请先确认此物品非本人所有', icon: 'none' })
  }
  uni.navigateTo({ url: '/pages/upload-camera/upload-camera' })
}
</script>

<style scoped>
.ue-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 14px 40px; display: flex; flex-direction: column; align-items: center; }

/* 插图 */
.illustration { width: 100%; display: flex; flex-direction: column; align-items: center; margin-bottom: 22px; }
.illus-icon { width: 88px; height: 88px; border-radius: 50%; background: rgba(10,186,181,.10); display: flex; align-items: center; justify-content: center; font-size: 42px; margin-bottom: 16px; }
.illus-title { font-size: 20px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); letter-spacing: -0.02em; margin-bottom: 8px; }
.illus-desc { font-size: 14px; color: #6B7685; text-align: center; line-height: 1.55; max-width: 280px; }

/* 服务说明卡 */
.info-card { width: 100%; padding: 18px; margin-bottom: 22px; }
.info-title { font-size: 14px; font-weight: 600; color: #2D3748; display: block; margin-bottom: 14px; }
.info-features { display: flex; flex-direction: column; gap: 10px; }
.feature-item { display: flex; align-items: center; gap: 10px; }
.feature-icon { font-size: 16px; flex-shrink: 0; }
.feature-text { font-size: 13px; color: #4A5565; }

/* 相机按钮 */
.camera-btn {
  width: 130px; height: 130px; border-radius: 50%;
  background: var(--grad-primary); border: 5px solid rgba(10,186,181,.20);
  display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
  box-shadow: 0 8px 32px rgba(10,186,181,.30); margin-bottom: 12px;
}
.camera-circle { font-size: 38px; }
.camera-label { font-size: 14px; font-weight: 600; color: #FFF; }
.camera-hint { font-size: 13px; color: #6B7685; display: flex; align-items: center; gap: 4px; margin-bottom: 24px; }

/* 隐私 */
.privacy { width: 100%; padding: 16px 18px; margin-bottom: 20px; }
.privacy-head { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
.privacy-icon { font-size: 17px; }
.privacy-title { font-size: 15px; font-weight: 600; color: #2D3748; }
.privacy-text { font-size: 13px; color: #6B7685; line-height: 1.55; }

/* 勾选 */
.checkbox-row { width: 100%; display: flex; align-items: flex-start; gap: 12px; padding: 0 4px; }
.checkbox { width: 22px; height: 22px; border: 2px solid var(--campus-primary); border-radius: 6px; background: var(--campus-primary); display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; }
.checkbox svg { width: 14px; height: 14px; }
.checkbox-row .checkbox:not(.checked) { background: #FFF; }
.checkbox-text { font-size: 14px; color: #2D3748; line-height: 1.55; }
.hl { color: var(--campus-primary); font-weight: 600; }
</style>
