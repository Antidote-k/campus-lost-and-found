<template>
  <view class="page-shell hg-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>
    <app-header title="交接引导" />

    <view class="content">
      <view class="intro">
        <text class="intro__title">如何完成物品交接</text>
        <text class="intro__sub">按以下 5 个步骤，安全高效地完成物品归还</text>
      </view>

      <view class="steps">
        <view class="step" v-for="(s, i) in steps" :key="i">
          <view class="step__rail">
            <view class="step__dot">{{ i + 1 }}</view>
            <view class="step__line" v-if="i < steps.length - 1"></view>
          </view>
          <view class="soft-card step__card">
            <view class="step__head">
              <view class="step__icon">{{ s.icon }}</view>
              <text class="step__name">{{ s.name }}</text>
            </view>
            <text class="step__desc">{{ s.desc }}</text>
          </view>
        </view>
      </view>

      <view class="glass-card tip">
        <view class="tip__head">
          <text class="tip__icon">💡</text>
          <text class="tip__title">温馨提示</text>
        </view>
        <text class="tip__line">· 交接码有效期 48 小时，请及时完成交接</text>
        <text class="tip__line">· 如有疑问可联系招领中心工作人员</text>
        <text class="tip__line">· 交接完成后请对服务进行评价</text>
      </view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="btn-gradient start-btn" @tap="start">我已了解，开始交接</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { createHandover } from '../../api/handover'

const steps = ref([
  { icon: '✅', name: '确认匹配', desc: '失主认领后，系统自动匹配并通知你，请确认身份与物品描述一致。' },
  { icon: '🔑', name: '生成交接码', desc: '确认匹配后系统自动生成 4 位交接码，有效期 48 小时。' },
  { icon: '📍', name: '前往招领中心', desc: '携带物品前往校园招领点，推荐学生服务中心（工作日 9:00-17:00）。' },
  { icon: '🤝', name: '出示交接码', desc: '向工作人员出示交接码，核实后进行物品移交。' },
  { icon: '🏅', name: '完成交接', desc: '交接完成！你将获得 10 积分与「拾金不昧」荣誉勋章。' }
])

const handoverId = ref('')

onLoad((options) => {
  if (options && options.handoverId) {
    handoverId.value = options.handoverId
  }
})

async function start() {
  let id = handoverId.value
  if (!id) {
    // 无传入交接单 ID，自动创建一个新交接单
    uni.showLoading({ title: '创建交接单', mask: true })
    try {
      const res = await createHandover({ itemName: '' })
      uni.hideLoading()
      if (res && res.code === 0 && res.data) {
        id = res.data.id
      } else {
        uni.showToast({ title: '创建交接单失败', icon: 'none' })
        return
      }
    } catch (e) {
      uni.hideLoading()
      uni.showToast({ title: '网络异常，请重试', icon: 'none' })
      return
    }
  }
  uni.navigateTo({ url: '/pages/handover-code/handover-code?id=' + id })
}
</script>

<style scoped>
.hg-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px calc(96px + env(safe-area-inset-bottom)); }

.intro { text-align: center; padding: 16px 8px 24px; }
.intro__title { display: block; font-size: 22px; font-weight: 800; color: var(--campus-foreground); letter-spacing: -0.02em; }
.intro__sub { display: block; font-size: 14px; color: #6B7685; margin-top: 8px; line-height: 1.6; }

.steps { padding: 0 4px; }
.step { display: flex; gap: 14px; }
.step__rail { display: flex; flex-direction: column; align-items: center; flex-shrink: 0; }
.step__dot {
  width: 40px; height: 40px; border-radius: 50%;
  background: var(--grad-primary); color: #fff;
  font-size: 16px; font-weight: 700;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 6px 14px rgba(10,186,181,0.30);
}
.step__line { flex: 1; width: 2px; background: var(--hairline); margin: 4px 0; min-height: 28px; }
.step__card { flex: 1; padding: 14px 16px; margin-bottom: 16px; }
.step__head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
.step__icon {
  width: 36px; height: 36px; border-radius: 10px;
  background: rgba(10,186,181,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 18px;
}
.step__name { font-size: 15px; font-weight: 700; color: var(--campus-foreground); }
.step__desc { display: block; font-size: 13px; color: #6B7685; line-height: 1.7; }

.tip { padding: 16px 18px; margin-top: 4px; }
.tip__head { display: flex; align-items: center; gap: 8px; margin-bottom: 10px; }
.tip__icon { font-size: 16px; }
.tip__title { font-size: 14px; font-weight: 700; color: var(--campus-primary); }
.tip__line { display: block; font-size: 13px; color: #4A7A78; line-height: 1.9; }

.action-bar {
  position: fixed; left: 0; right: 0; bottom: 0;
  max-width: 480px; margin: 0 auto;
  display: flex; padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid var(--hairline); z-index: 50;
}
.start-btn { width: 100%; height: 50px; font-size: 16px; }
</style>
