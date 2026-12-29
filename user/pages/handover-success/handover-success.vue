<template>
  <view class="page-shell hs-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>
    <app-header title="交接成功" />

    <view class="content">
      <view class="hero">
        <view class="hero__ring">
          <view class="confetti" v-for="(c, i) in confetti" :key="i" :style="{ background: c.bg, left: c.left, top: c.top, animationDelay: c.delay }"></view>
          <svg viewBox="0 0 120 120" class="hero__svg">
            <circle cx="60" cy="60" r="52" fill="rgba(10,186,181,0.10)" stroke="var(--campus-primary)" stroke-width="3"/>
            <path d="M38 62 L52 76 L82 44" fill="none" stroke="var(--campus-primary)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" class="hero__check"/>
          </svg>
        </view>
        <text class="hero__title">交接成功！</text>
        <text class="hero__sub">感谢你帮助同学找回物品</text>
      </view>

      <view class="soft-card reward">
        <text class="reward__k">获得奖励</text>
        <text class="reward__pts">+10<text class="reward__unit">积分</text></text>
        <view class="hairline reward__div"></view>
        <view class="reward__medal">
          <view class="reward__badge">🏅</view>
          <view class="reward__mtext">
            <text class="reward__mname">拾金不昧</text>
            <text class="reward__mdesc">荣誉勋章已点亮</text>
          </view>
        </view>
      </view>

      <view class="stats">
        <view class="soft-card stat" v-for="s in stats" :key="s.k">
          <text class="stat__v">{{ s.v }}</text>
          <text class="stat__k">{{ s.k }}</text>
        </view>
      </view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="ghost abtn" @tap="viewDetail">查看详情</button>
      <button class="btn-gradient abtn" @tap="goHome">返回首页</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
const confetti = ref([
  { bg: '#0ABAB5', left: '20px', top: '28px', delay: '0s' },
  { bg: '#F56565', left: '88px', top: '40px', delay: '0.1s' },
  { bg: '#ECC94B', left: '58px', top: '18px', delay: '0.2s' },
  { bg: '#9F7AEA', left: '30px', top: '52px', delay: '0.15s' },
  { bg: '#6EE7E1', left: '80px', top: '34px', delay: '0.25s' },
  { bg: '#3B82F6', left: '50px', top: '62px', delay: '0.05s' }
])
const stats = ref([
  { v: '3', k: '累计帮助' },
  { v: '30', k: '当前积分' },
  { v: '2', k: '获得勋章' }
])
import { onLoad } from '@dcloudio/uni-app'

const handoverId = ref('')
onLoad((q) => { handoverId.value = q?.id || '' })

function viewDetail() {
  uni.navigateTo({ url: '/pages/handover-tracking/handover-tracking' + (handoverId.value ? '?id=' + handoverId.value : '') })
}
function goHome() {
  uni.switchTab({ url: '/pages/home/home' })
}
</script>

<style scoped>
.hs-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px calc(96px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; align-items: center; }

.hero { display: flex; flex-direction: column; align-items: center; margin: 30px 0 24px; }
.hero__ring { position: relative; width: 120px; height: 120px; margin-bottom: 26px; }
.hero__svg { width: 120px; height: 120px; }
.hero__check { stroke-dasharray: 50; stroke-dashoffset: 50; animation: checkmark 0.6s ease-out 0.35s forwards; }
@keyframes checkmark { to { stroke-dashoffset: 0; } }
.confetti { position: absolute; width: 8px; height: 8px; border-radius: 2px; opacity: 0; animation: confetti-float 1.2s ease-out forwards; }
.confetti:nth-child(even) { border-radius: 50%; }
@keyframes confetti-float {
  0% { opacity: 1; transform: translate(0,0) rotate(0deg); }
  100% { opacity: 0; transform: translate(-10px,-70px) rotate(200deg); }
}
.hero__title { font-size: 26px; font-weight: 800; color: var(--campus-foreground); letter-spacing: -0.02em; }
.hero__sub { font-size: 15px; color: #6B7685; margin-top: 10px; }

.reward { width: 100%; padding: 26px 22px; margin-bottom: 20px; text-align: center; }
.reward__k { display: block; font-size: 14px; color: #6B7685; margin-bottom: 8px; }
.reward__pts { font-size: 34px; font-weight: 800; color: var(--campus-primary); }
.reward__unit { font-size: 15px; font-weight: 500; margin-left: 4px; }
.reward__div { margin: 18px 0; }
.reward__medal { display: flex; align-items: center; justify-content: center; gap: 12px; }
.reward__badge {
  width: 46px; height: 46px; border-radius: 50%;
  background: var(--grad-primary);
  display: flex; align-items: center; justify-content: center; font-size: 22px;
}
.reward__mtext { display: flex; flex-direction: column; text-align: left; }
.reward__mname { font-size: 16px; font-weight: 700; color: var(--campus-foreground); }
.reward__mdesc { font-size: 12px; color: #6B7685; margin-top: 2px; }

.stats { display: flex; gap: 12px; width: 100%; margin-bottom: 10px; }
.stat { flex: 1; padding: 16px 8px; text-align: center; }
.stat__v { display: block; font-size: 22px; font-weight: 800; color: var(--campus-primary); }
.stat__k { display: block; font-size: 12px; color: #6B7685; margin-top: 4px; }

.action-bar {
  position: fixed; left: 0; right: 0; bottom: 0;
  max-width: 480px; margin: 0 auto;
  display: flex; gap: 12px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid var(--hairline); z-index: 50;
}
.abtn { flex: 1; height: 50px; font-size: 16px; border-radius: 12px; }
.ghost { background: #fff; color: var(--campus-primary); border: 1.5px solid var(--campus-primary); }
</style>
