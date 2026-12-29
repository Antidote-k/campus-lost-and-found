<template>
  <view class="page-shell mc-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="会员中心" />

    <view class="content">
      <!-- 会员状态卡 -->
      <view class="member-card" :class="isMember ? 'member-card--gold' : 'member-card--grey'">
        <view class="member-card__glow" v-if="isMember"></view>
        <view class="member-card__head">
          <view class="member-card__badge">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#FFF"><path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm0 2h14v2H5v-2z"/></svg>
          </view>
          <view class="member-card__title">{{ isMember ? '学期会员' : '免费用户' }}</view>
          <view class="member-card__tag" v-if="isMember">已激活</view>
          <view class="member-card__tag member-card__tag--inactive" v-else>未开通</view>
        </view>
        <view class="member-card__expire" v-if="isMember">到期时间：{{ memberExpire }}</view>
        <view class="member-card__expire" v-else>开通会员解锁更多功能</view>
        <button class="member-card__btn" v-if="isMember" @tap="goRenew">立即续费</button>
        <button class="member-card__btn member-card__btn--open" v-else @tap="goOpenMembership">开通会员</button>
      </view>

      <!-- AI 监控概览 -->
      <view class="section-title">AI 监控概览</view>
      <view class="stat-row">
        <view class="stat-card">
          <view class="stat-card__icon stat-card__icon--teal">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
          </view>
          <view class="stat-card__num">{{ monitoredCount }}</view>
          <view class="stat-card__label">监控物品</view>
        </view>
        <view class="stat-card">
          <view class="stat-card__icon stat-card__icon--green">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2" stroke-linecap="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
          <view class="stat-card__num">{{ matchingCount }}</view>
          <view class="stat-card__label">匹配中</view>
        </view>
        <view class="stat-card">
          <view class="stat-card__icon stat-card__icon--gold">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" stroke-width="2" stroke-linecap="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
          </view>
          <view class="stat-card__num">{{ foundCount }}</view>
          <view class="stat-card__label">已找到</view>
        </view>
      </view>

      <!-- 功能对比 -->
      <view class="section-title">功能对比</view>
      <view class="soft-card compare-card">
        <view class="compare-row"><text class="compare-row__name">AI 主动匹配监控</text><text class="compare-row__val compare-row__val--on">会员</text></view>
        <view class="compare-row"><text class="compare-row__name">公共池浏览认领</text><text class="compare-row__val compare-row__val--free">免费</text></view>
        <view class="compare-row"><text class="compare-row__name">物品认领</text><text class="compare-row__val compare-row__val--free">免费 · 每日 3 次上限</text></view>
        <view class="compare-row"><text class="compare-row__name">优先匹配通知</text><text class="compare-row__val compare-row__val--on">会员</text></view>
        <view class="compare-row"><text class="compare-row__name">物品登记数量</text><text class="compare-row__val compare-row__val--muted">会员无限 / 免费 5 件</text></view>
      </view>

      <!-- 会员权益 -->
      <view class="section-title">会员权益</view>
      <view class="soft-card benefit-card">
        <view class="benefit-row" v-for="(b, i) in benefits" :key="i">
          <view class="benefit-row__check">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
          <text class="benefit-row__text">{{ b }}</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { userStore } from '../../store/user'
import { getMonitoredItems } from '../../api/match'

const isMember = computed(() => userStore.isMember.value)
// 使用可选链访问深层属性，防止 userInfo 为 null/undefined 时报错
const memberExpire = computed(() => userStore.state.userInfo?.memberExpire || '--')
const monitoredCount = ref(0)
const matchingCount = ref(0)
const foundCount = ref(0)

onLoad(async () => {
  try {
    const res = await getMonitoredItems()
    const list = res?.data || []
    monitoredCount.value = list.length
    foundCount.value = list.filter(it => it.status === 'found').length
    matchingCount.value = list.filter(it => it.status === 'matching' || it.status === 'monitoring').length
  } catch (_) { console.warn('[membership-center] op failed:', _) }
})

const benefits = ref([
  'AI 智能监控丢失物品',
  '无限物品同时监控',
  '查看捡物者匹配信息',
  '优先匹配推荐',
  '专属会员标识',
  '每日积分翻倍',
  '丢失物品优先展示',
  '专属客服通道'
])

function goRenew () {
  uni.navigateTo({ url: '/pages/membership-plan/membership-plan' })
}
function goOpenMembership () {
  uni.navigateTo({ url: '/pages/membership-plan/membership-plan' })
}
</script>

<style scoped>
.mc-root { background: var(--campus-bg, #F2F5F7); }

.member-card {
  position: relative;
  overflow: hidden;
  margin: 16px;
  padding: 24px;
  border-radius: var(--radius-xl, 20px);
  color: #FFF;
  box-shadow: 0 12px 32px rgba(245, 158, 11, .28);
}
.member-card--gold { background: linear-gradient(135deg, #F59E0B, #D97706); }
.member-card--grey { background: linear-gradient(135deg, #94A3B8, #64748B); box-shadow: 0 12px 32px rgba(100, 116, 139, .28); }
.member-card__glow {
  position: absolute;
  top: -30px; right: -20px;
  width: 120px; height: 120px;
  border-radius: 50%;
  background: rgba(255, 255, 255, .14);
}
.member-card__glow::after {
  content: '';
  position: absolute;
  bottom: -50px; right: 40px;
  width: 90px; height: 90px;
  border-radius: 50%;
  background: rgba(255, 255, 255, .08);
}
.member-card__head { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
.member-card__badge {
  width: 40px; height: 40px; border-radius: 12px;
  background: rgba(255, 255, 255, .2);
  display: flex; align-items: center; justify-content: center;
}
.member-card__title { font-size: 20px; font-weight: 700; }
.member-card__tag {
  margin-left: auto;
  font-size: 12px; font-weight: 600;
  padding: 3px 10px; border-radius: 20px;
  background: rgba(255, 255, 255, .25);
}
.member-card__tag--inactive {
  background: rgba(255, 255, 255, .20);
  color: rgba(255, 255, 255, .8);
}
.member-card__expire { font-size: 13px; opacity: .9; margin-bottom: 16px; }
.member-card__btn {
  border: none;
  padding: 10px 28px;
  border-radius: 22px;
  background: #FFF;
  color: #D97706;
  font-size: 14px; font-weight: 700;
  box-shadow: 0 4px 12px rgba(0, 0, 0, .15);
}
.member-card__btn--open {
  color: #475569;
}
.member-card__btn::after { border: none; }

.section-title {
  margin: 20px 16px 12px;
  font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C);
}

.stat-row { display: flex; gap: 10px; padding: 0 16px; }
.stat-card {
  flex: 1;
  background: #FFF;
  border-radius: 14px;
  padding: 16px 8px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, .04);
}
.stat-card__icon {
  width: 36px; height: 36px;
  border-radius: 50%;
  margin: 0 auto 8px;
  display: flex; align-items: center; justify-content: center;
}
.stat-card__icon--teal { background: rgba(10, 186, 181, .12); }
.stat-card__icon--green { background: rgba(34, 197, 94, .12); }
.stat-card__icon--gold { background: rgba(245, 158, 11, .12); }
.stat-card__num { font-size: 22px; font-weight: 800; color: var(--campus-text-1, #1A202C); }
.stat-card__label { font-size: 12px; color: var(--campus-text-3, #6B7685); margin-top: 2px; }

.compare-card { margin: 0 16px; padding: 4px 16px; }
.compare-row {
  display: flex; justify-content: space-between; align-items: center;
  padding: 13px 0;
  border-bottom: 1px solid var(--hairline, #F0F3F5);
  font-size: 13px;
}
.compare-row:last-child { border-bottom: none; }
.compare-row__name { color: var(--campus-text-2, #4A5565); }
.compare-row__val--on { color: #22C55E; font-weight: 600; }
.compare-row__val--free { color: #22C55E; font-weight: 600; }
.compare-row__val--muted { color: var(--campus-text-3, #6B7685); font-size: 12px; }

.benefit-card { margin: 0 16px; padding: 4px 16px; }
.benefit-row {
  display: flex; align-items: center;
  padding: 13px 0;
  border-bottom: 1px solid var(--hairline, #F0F3F5);
}
.benefit-row:last-child { border-bottom: none; }
.benefit-row__check {
  width: 22px; height: 22px; border-radius: 50%;
  background: rgba(34, 197, 94, .12);
  display: flex; align-items: center; justify-content: center;
  margin-right: 12px; flex-shrink: 0;
}
.benefit-row__text { font-size: 14px; color: var(--campus-text-1, #1A202C); flex: 1; }

.bottom-space { height: 24px; }
</style>
