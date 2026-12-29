<!--
  manual-review.vue — 中间地带验证页
  使用场景：问卷判分为中间档时，需要追加图像比对验证
  拾取人拍摄物品当前实物照 → 与物主注册照片做相似度比对
-->
<template>
  <view class="page-shell mr-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="图像核验" />

    <view class="content">
      <!-- 状态说明 -->
      <view class="mr-hero">
        <view class="mr-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </view>
        <text class="mr-title">需要进一步验证</text>
        <text class="mr-desc">问卷已验证部分信息，但为确保安全，请拍摄物品当前照片进行图像比对确认。</text>
      </view>

      <!-- 拍摄引导 -->
      <view class="soft-card mr-guide">
        <view class="mr-guide__title">拍摄要求</view>
        <view class="mr-guide__list">
          <view class="mr-guide__item" v-for="(g, i) in guides" :key="i">
            <view class="mr-guide__num">{{ i + 1 }}</view>
            <text class="mr-guide__text">{{ g }}</text>
          </view>
        </view>
      </view>

      <!-- 照片预览区 -->
      <view class="mr-photo-area">
        <view v-if="!photoPath" class="mr-photo-placeholder" @tap="takePhoto">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="1.5" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>
          <text class="mr-photo-hint">点击拍摄物品当前照片</text>
        </view>
        <view v-else class="mr-photo-preview">
          <image :src="photoPath" mode="aspectFit" class="mr-photo-img" />
          <view class="mr-photo-actions">
            <text class="mr-photo-retake" @tap="takePhoto">重新拍摄</text>
          </view>
        </view>
      </view>

      <!-- 判分信息 -->
      <view class="soft-card mr-score" v-if="score > 0">
        <view class="mr-score__row">
          <text class="mr-score__label">问卷得分</text>
          <text class="mr-score__value">{{ score }} 分</text>
        </view>
        <view class="mr-score__row" v-if="distinctiveTotal > 0">
          <text class="mr-score__label">独占特征</text>
          <text class="mr-score__value mr-score__value--ok">{{ distinctiveCorrect }}/{{ distinctiveTotal }}</text>
        </view>
      </view>

      <!-- 操作按钮 -->
      <view class="mr-actions">
        <button class="btn-gradient mr-btn" :disabled="!photoPath || submitting" @tap="submitVerify">
          {{ submitting ? '验证中...' : '提交图像核验' }}
        </button>
        <text class="mr-link" @tap="goBack">返回修改答案</text>
      </view>

      <view class="mr-footer">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
        <text>图像仅用于本次核验比对，不会公开显示</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'

const guides = [
  '确保光线充足，对焦清晰',
  '拍摄物品的正面全貌',
  '如物品有独特标记（划痕/贴纸），请拍特写',
  '避免拍摄到人脸或其他个人信息'
]

const photoPath = ref('')
const submitting = ref(false)
const score = ref(0)
const distinctiveCorrect = ref(0)
const distinctiveTotal = ref(0)
const itemId = ref('')
const role = ref('picker')

onLoad((q) => {
  q = q || {}
  itemId.value = q.itemId || ''
  role.value = q.role || 'picker'
  score.value = parseInt(q.score) || 0
  distinctiveCorrect.value = parseInt(q.distinctiveCorrect) || 0
  distinctiveTotal.value = parseInt(q.distinctiveTotal) || 0
})

function takePhoto() {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    sourceType: ['camera', 'album'],
    success(res) {
      photoPath.value = res.tempFilePaths[0]
    }
  })
}

async function submitVerify() {
  if (!photoPath.value) {
    uni.showToast({ title: '请先拍摄照片', icon: 'none' })
    return
  }
  submitting.value = true
  uni.showLoading({ title: '图像比对中' })

  // TODO: 真实后端 — 上传照片 + 请求图像比对 API
  // const uploadRes = await uni.uploadFile({ url: API_BASE + '/verification/image-compare', filePath: photoPath.value, name: 'image', formData: { itemId: itemId.value } })
  // 当前 Mock: 模拟 2 秒比对后通过
  setTimeout(() => {
    uni.hideLoading()
    submitting.value = false
    // Mock 结果：80% 概率通过
    const passed = Math.random() > 0.2
    if (passed) {
      uni.redirectTo({ url: `/pages/verify-pass/verify-pass?itemId=${itemId.value}&role=${role.value}` })
    } else {
      uni.redirectTo({ url: `/pages/verify-fail/verify-fail?itemId=${itemId.value}&role=${role.value}&remaining=0&frozen=false&score=${score.value}` })
    }
  }, 2000)
}

function goBack() {
  uni.navigateBack()
}
</script>

<style scoped>
.mr-root { background: var(--grad-fresh, #F2F5F7); min-height: 100vh; }
.content { padding: 0 16px 40px; position: relative; z-index: 1; }

.mr-hero {
  text-align: center;
  padding: 24px 0 20px;
}
.mr-icon {
  width: 64px; height: 64px; border-radius: 50%;
  background: rgba(245,158,11,.1);
  display: flex; align-items: center; justify-content: center;
  margin: 0 auto 16px;
}
.mr-title { font-size: 20px; font-weight: 700; color: var(--campus-foreground); display: block; margin-bottom: 8px; }
.mr-desc { font-size: 14px; color: var(--campus-muted-foreground); line-height: 1.6; }

.mr-guide { padding: 16px; margin-bottom: 16px; }
.mr-guide__title { font-size: 15px; font-weight: 600; color: var(--campus-foreground); margin-bottom: 12px; }
.mr-guide__item { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; }
.mr-guide__num {
  width: 22px; height: 22px; border-radius: 50%;
  background: var(--campus-primary); color: #FFF;
  font-size: 12px; font-weight: 600; text-align: center; line-height: 22px;
  flex-shrink: 0;
}
.mr-guide__text { font-size: 13px; color: #4A5568; line-height: 1.5; }

.mr-photo-area { margin-bottom: 16px; }
.mr-photo-placeholder {
  height: 200px; border: 2px dashed #D1D5DB; border-radius: 14px;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 12px; background: #FAFBFC;
}
.mr-photo-hint { font-size: 14px; color: #9AA3AE; }
.mr-photo-preview { position: relative; border-radius: 14px; overflow: hidden; }
.mr-photo-img { width: 100%; height: 240px; background: #F0F3F5; }
.mr-photo-actions { display: flex; justify-content: center; padding: 10px; background: rgba(0,0,0,.03); }
.mr-photo-retake { font-size: 13px; color: var(--campus-primary); }

.mr-score { padding: 14px 16px; margin-bottom: 24px; }
.mr-score__row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.mr-score__row:last-child { border-bottom: none; }
.mr-score__label { font-size: 14px; color: var(--campus-muted-foreground); }
.mr-score__value { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.mr-score__value--ok { color: #22C55E; }

.mr-actions { display: flex; flex-direction: column; align-items: center; gap: 12px; }
.mr-btn { width: 100%; padding: 16px; }
.mr-btn[disabled] { opacity: .5; }
.mr-link { font-size: 14px; color: var(--campus-muted-foreground); padding: 8px; }

.mr-footer { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 24px; }
.mr-footer text { font-size: 12px; color: #9AA3AE; }
</style>
