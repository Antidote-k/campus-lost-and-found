<template>
  <view class="page-shell ti-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="描述信息不合规" />

    <view class="content">
      <view class="ti-hero">
        <view class="ti-warn">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
        </view>
        <view class="ti-title">描述信息不合规</view>
        <view class="ti-desc">您的物品描述过于简略，无法生成有效的AI验证问卷。请补充以下信息：</view>
      </view>

      <view class="soft-card ti-reasons">
        <view class="ti-reason" v-for="(r, i) in reasons" :key="i">
          <view class="ti-reason__dot"></view>
          <text>{{ r }}</text>
        </view>
      </view>

      <view class="ti-rules">
        <view class="ti-rules__head" @tap="showRules = !showRules">
          <text class="ti-rules__label">查看合规描述要求</text>
          <svg :class="['ti-rules__arrow', { 'is-open': showRules }]" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 12 15 18 9"/></svg>
        </view>
        <view v-if="showRules" class="ti-rules__content">
          <text class="ti-rules__strong">合规描述要求：</text>包含物品颜色、材质、特殊标记等至少3项特征，总描述字数不少于20字。详细描述有助于AI生成更精准的验证问卷，提高认领成功率。
        </view>
      </view>

      <button class="btn-gradient ti-cta" @tap="redescribe">重新描述</button>
      <button class="ti-outline" @tap="contact">联系客服</button>
      <view class="ti-giveup" @tap="giveUp">放弃认领</view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'

const showRules = ref(false)
const reasons = [
  '物品特征描述不足（至少20字）',
  '缺少特殊标记信息',
  '丢失时间范围不明确'
]

function redescribe () {
  uni.navigateBack()
}
function contact () {
  uni.showModal({
    title: '联系客服',
    content: '客服微信：xunwu-kefu\n工作时间：每日 9:00-21:00',
    showCancel: false,
    confirmText: '我知道了'
  })
}
function giveUp () {
  uni.showModal({
    title: '放弃认领',
    content: '确定放弃本次认领吗？该物品将重新进入公共招领池。',
    success: (res) => { if (res.confirm) uni.navigateBack() }
  })
}
</script>

<style scoped>
.ti-root { background: var(--grad-fresh, #F2F5F7); }

.ti-hero { text-align: center; padding: 12px 4px 20px; }
.ti-warn { width: 56px; height: 56px; border-radius: 14px; background: linear-gradient(135deg, #FF8C00, #FF6B00); display: flex; align-items: center; justify-content: center; margin: 0 auto 16px; box-shadow: 0 4px 12px rgba(255,140,0,.25); }
.ti-title { font-size: 18px; font-weight: 700; color: var(--campus-foreground, #1A202C); margin-bottom: 8px; }
.ti-desc { font-size: 14px; color: var(--campus-muted-foreground, #6B7685); line-height: 1.7; text-align: left; }

.ti-reasons { background: var(--campus-state-error-soft, #FFF5F5); padding: 14px 16px; margin-bottom: 16px; }
.ti-reason { display: flex; align-items: flex-start; gap: 10px; padding: 6px 0; font-size: 13px; color: var(--campus-state-error, #E53E3E); line-height: 1.5; }
.ti-reason:last-child { padding-bottom: 0; }
.ti-reason__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--campus-state-error, #E53E3E); flex-shrink: 0; margin-top: 7px; }

.ti-rules { background: var(--campus-neutral-50, #F7F9FA); border-radius: var(--radius-md, 12px); margin-bottom: 24px; overflow: hidden; }
.ti-rules__head { display: flex; align-items: center; justify-content: space-between; padding: 12px 16px; }
.ti-rules__label { font-size: 13px; color: var(--campus-muted-foreground, #6B7685); font-weight: 500; }
.ti-rules__arrow { width: 18px; height: 18px; color: var(--campus-neutral-400, #9BA3AF); transition: transform .2s; }
.ti-rules__arrow.is-open { transform: rotate(180deg); }
.ti-rules__content { padding: 0 16px 14px; font-size: 12px; color: var(--campus-muted-foreground, #6B7685); line-height: 1.7; }
.ti-rules__strong { color: var(--campus-foreground, #1A202C); font-weight: 600; }

.ti-cta { width: 100%; padding: 14px; margin-bottom: 12px; }
.ti-outline { width: 100%; padding: 13px; background: transparent; color: var(--campus-muted-foreground, #6B7685); border: 1.5px solid var(--campus-border, #E4E8EC); border-radius: var(--radius-lg, 16px); font-size: 15px; font-weight: 500; }
.ti-giveup { text-align: center; font-size: 14px; color: var(--campus-neutral-400, #9BA3AF); padding: 14px; }
.bottom-space { height: 16px; }
</style>
