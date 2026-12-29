<template>
  <view class="page-shell mr-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="开通成功" />

    <view class="content">
      <view class="success-head">
        <view class="success-head__ring">
          <view class="success-head__check">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
        </view>
        <view class="success-head__title">开通成功！</view>
        <view class="success-head__sub">恭喜你成为校园 AI 失物招领会员</view>
      </view>

      <view class="member-info">
        <view class="member-info__head">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#F59E0B"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>
          <text class="member-info__name">{{ planName }}</text>
          <text class="member-info__tag">已激活</text>
        </view>
        <view class="member-info__row"><text class="member-info__k">有效期</text><text class="member-info__v">{{ expire }}</text></view>
        <view class="member-info__row"><text class="member-info__k">支付金额</text><text class="member-info__v">¥{{ amount }}</text></view>
        <view class="member-info__row"><text class="member-info__k">订单编号</text><text class="member-info__v member-info__v--muted">{{ orderNo }}</text></view>
      </view>

      <view class="section-title">如何使用会员权益</view>
      <view class="soft-card guide-card">
        <view class="guide-step" v-for="(s, i) in steps" :key="i" :class="{ 'guide-step--last': i === steps.length - 1 }">
          <view class="guide-step__rail">
            <view class="guide-step__dot">{{ i + 1 }}</view>
            <view v-if="i !== steps.length - 1" class="guide-step__line"></view>
          </view>
          <view class="guide-step__body">
            <view class="guide-step__name">{{ s.name }}</view>
            <view class="guide-step__sub">{{ s.sub }}</view>
          </view>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="btn-gradient action-bar__cta" @tap="goRegister">立即登记物品</button>
      <view class="action-bar__ghost" @tap="goHome">返回首页</view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const planName = ref('会员')
const amount = ref('0')
const expire = ref('——')
const orderNo = ref('')
const steps = [
  { name: '登记丢失物品', sub: '上传物品照片和描述信息' },
  { name: '开启 AI 监控', sub: '系统自动帮你匹配相似物品' },
  { name: '确认匹配', sub: '通过问卷验证确认物品归属' },
  { name: '取回物品', sub: '通过交接码取回你的物品' }
]

onLoad((q) => {
  if (q && q.planName) planName.value = decodeURIComponent(q.planName)
  if (q && q.amount) amount.value = q.amount
  if (q && q.expire) expire.value = q.expire
  orderNo.value = 'NO' + Date.now()
})

function goRegister () {
  uni.reLaunch({ url: '/pages/register-photo-guide/register-photo-guide' })
}
function goHome () {
  uni.switchTab({ url: '/pages/home/home' })
}
</script>

<style scoped>
.mr-root { background: #FFF; }

.success-head { text-align: center; padding: 36px 20px 24px; }
.success-head__ring {
  width: 80px; height: 80px; border-radius: 50%;
  background: rgba(34, 197, 94, .12);
  display: flex; align-items: center; justify-content: center; margin: 0 auto 20px;
}
.success-head__check {
  width: 56px; height: 56px; border-radius: 50%;
  background: #22C55E;
  display: flex; align-items: center; justify-content: center;
  box-shadow: 0 4px 16px rgba(34, 197, 94, .3);
  animation: pop .4s ease;
}
@keyframes pop { 0% { transform: scale(0); } 60% { transform: scale(1.15); } 100% { transform: scale(1); } }
.success-head__title { font-size: 24px; font-weight: 800; color: var(--campus-text-1, #1A202C); }
.success-head__sub { font-size: 14px; color: var(--campus-text-3, #6B7685); margin-top: 8px; }

.member-info {
  margin: 0 16px 20px;
  background: #FFF; border-radius: 14px; padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .06);
  border: 1px solid var(--hairline, #E4E8EC);
}
.member-info__head { display: flex; align-items: center; gap: 8px; padding-bottom: 14px; border-bottom: 1px solid var(--hairline, #F0F3F5); margin-bottom: 4px; }
.member-info__name { font-weight: 700; color: var(--campus-text-1, #1A202C); }
.member-info__tag { margin-left: auto; font-size: 12px; color: #22C55E; background: rgba(34, 197, 94, .1); padding: 2px 8px; border-radius: 6px; }
.member-info__row { display: flex; justify-content: space-between; padding: 8px 0; font-size: 14px; }
.member-info__k { color: var(--campus-text-3, #6B7685); }
.member-info__v { color: var(--campus-text-1, #1A202C); font-weight: 500; }
.member-info__v--muted { color: var(--campus-text-3, #6B7685); }

.section-title { margin: 4px 16px 12px; font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C); }

.guide-card { margin: 0 16px; padding: 20px; }
.guide-step { display: flex; gap: 14px; }
.guide-step--last { margin-bottom: 0; }
.guide-step__rail { display: flex; flex-direction: column; align-items: center; width: 36px; flex-shrink: 0; }
.guide-step__dot {
  width: 36px; height: 36px; border-radius: 50%;
  background: var(--campus-primary); color: #FFF;
  display: flex; align-items: center; justify-content: center;
  font-size: 14px; font-weight: 700;
}
.guide-step__line { width: 2px; flex: 1; background: var(--hairline, #E4E8EC); margin: 6px 0; min-height: 24px; }
.guide-step__body { padding-bottom: 18px; }
.guide-step--last .guide-step__body { padding-bottom: 0; }
.guide-step__name { font-size: 14px; font-weight: 700; color: var(--campus-text-1, #1A202C); }
.guide-step__sub { font-size: 13px; color: var(--campus-text-3, #6B7685); margin-top: 4px; }

.bottom-space { height: 12px; }
</style>
