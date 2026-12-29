<template>
  <view class="page-shell lc-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="等级中心" />

    <view class="content">
      <view class="level-card">
        <view class="level-card__badge">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="1.5" stroke-linecap="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
        </view>
        <view class="level-card__name">{{ levelName }}</view>
        <view class="level-card__hint">{{ levelHint }}</view>
        <view class="xp-bar">
          <view class="xp-bar__fill" :style="{ width: progressPct + '%' }"></view>
        </view>
        <view class="xp-bar__labels">
          <text>{{ balance }} / {{ nextLevelXp }} XP</text>
          <text>{{ nextLevelName }}</text>
        </view>
      </view>

      <view class="section-title">等级体系</view>
      <view class="soft-card tier-card">
        <view class="tier-row" v-for="(t, i) in tiersWithStatus" :key="i" :class="{ 'tier-row--current': t.current, 'tier-row--locked': t.locked }">
          <view class="tier-row__badge" :style="{ background: t.current ? 'linear-gradient(135deg,#3B82F6,#2563EB)' : t.locked ? '#F0F3F5' : '#CDD3D9' }">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" :stroke="t.current || !t.locked ? '#FFF' : '#CDD3D9'" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </view>
          <view class="tier-row__body">
            <view class="tier-row__name">{{ t.name }}</view>
            <view class="tier-row__range" :class="{ 'tier-row__range--on': t.current }">{{ t.range }}</view>
          </view>
          <view v-if="t.current" class="tier-row__tag">当前</view>
          <svg v-else-if="t.done" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
      </view>

      <view class="section-title">当前等级权益</view>
      <view class="soft-card benefit-card">
        <view class="benefit-row" v-for="(b, i) in curBenefits" :key="i">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3B82F6" stroke-width="2" style="margin-right:10px;flex-shrink:0;"><polyline points="20 6 9 17 4 12"/></svg>
          <text class="benefit-row__text">{{ b }}</text>
        </view>
      </view>

      <view class="section-title">如何升级</view>
      <view class="soft-card upgrade-card">
        <view class="upgrade-row" v-for="(u, i) in upgrades" :key="i">
          <view class="upgrade-row__chip" :style="{ background: u.bg, color: u.color }">+{{ u.xp }}</view>
          <text class="upgrade-row__name">{{ u.name }}</text>
          <text class="upgrade-row__hint">{{ u.hint }}</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed, onMounted } from 'vue'
import { getBalance } from '../../api/points'

const balance = ref(0)
const LEVEL_NAMES = ['见习', '初级', '中级', '高级', '资深']
const MAX_LEVEL = 5
const XP_PER_LEVEL = 200

onMounted(async () => {
  try {
    const res = await getBalance()
    balance.value = res?.data?.balance || 0
  } catch (_) { console.warn('[level-center] op failed:', _) }
})

const level = computed(() => Math.min(MAX_LEVEL, Math.floor(balance.value / XP_PER_LEVEL) + 1))
const levelName = computed(() => LEVEL_NAMES[level.value - 1] || '见习')
const progressPct = computed(() => level.value >= MAX_LEVEL ? 100 : Math.round((balance.value % XP_PER_LEVEL) / XP_PER_LEVEL * 100))
const nextLevelXp = computed(() => level.value >= MAX_LEVEL ? balance.value : level.value * XP_PER_LEVEL)
const nextLevelName = computed(() => level.value >= MAX_LEVEL ? '已满级' : (LEVEL_NAMES[level.value] || ''))
const levelHint = computed(() => {
  if (level.value >= MAX_LEVEL) return '已达到最高等级'
  return '距离' + nextLevelName.value + '还需 ' + (XP_PER_LEVEL - balance.value % XP_PER_LEVEL) + ' 经验值'
})

const tiers = [
  { name: '见习', range: '0 - 199 XP' },
  { name: '初级', range: '200 - 399 XP' },
  { name: '中级', range: '400 - 599 XP' },
  { name: '高级', range: '600 - 799 XP' },
  { name: '资深', range: '800+ XP' }
]

const tiersWithStatus = computed(() => {
  return tiers.map((t, i) => {
    const tierLevel = i + 1
    return {
      ...t,
      current: tierLevel === level.value,
      done: tierLevel < level.value,
      locked: tierLevel > level.value
    }
  })
})

const curBenefits = computed(() => {
  if (level.value >= 3) {
    return ['同时登记物品上限 10 件', '每日签到积分 x3', '高级专属徽章', '优先匹配通知']
  }
  return ['同时登记物品上限 5 件', '每日签到积分 x2', '基础徽章']
})

const upgrades = [
  { name: '每日签到', hint: '+20 XP/天', xp: 20, color: '#0ABAB5', bg: 'rgba(10,186,181,.1)' },
  { name: '登记物品', hint: '+50 XP/次', xp: 50, color: '#F59E0B', bg: 'rgba(245,158,11,.1)' },
  { name: '捡到并归还物品', hint: '+30 XP/次', xp: 30, color: '#22C55E', bg: 'rgba(34,197,94,.1)' },
  { name: '成功匹配归还', hint: '+100 XP/次', xp: 100, color: '#3B82F6', bg: 'rgba(59,130,246,.1)' }
]
</script>

<style scoped>
.lc-root { background: var(--campus-bg, #F2F5F7); }

.level-card {
  margin: 16px;
  background: #FFF; border-radius: 14px; padding: 24px;
  text-align: center; box-shadow: 0 1px 3px rgba(0, 0, 0, .04);
}
.level-card__badge {
  width: 64px; height: 64px; border-radius: 50%;
  background: linear-gradient(135deg, #3B82F6, #2563EB);
  display: flex; align-items: center; justify-content: center; margin: 0 auto 12px;
  box-shadow: 0 4px 12px rgba(59, 130, 246, .3);
}
.level-card__name { font-size: 20px; font-weight: 800; color: var(--campus-text-1, #1A202C); }
.level-card__hint { font-size: 13px; color: var(--campus-text-3, #6B7685); margin: 4px 0 16px; }
.xp-bar { background: #F0F3F5; border-radius: 8px; height: 12px; overflow: hidden; margin-bottom: 6px; }
.xp-bar__fill { height: 100%; background: linear-gradient(90deg, #3B82F6, #2563EB); border-radius: 8px; }
.xp-bar__labels { display: flex; justify-content: space-between; font-size: 12px; color: var(--campus-text-3, #9AA3AE); }

.section-title { margin: 20px 16px 12px; font-size: 15px; font-weight: 700; color: var(--campus-text-1, #1A202C); }

.tier-card { margin: 0 16px; padding: 4px 16px; }
.tier-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.tier-row:last-child { border-bottom: none; }
.tier-row--locked { opacity: .6; }
.tier-row__badge { width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.tier-row__body { flex: 1; }
.tier-row__name { font-size: 14px; font-weight: 600; color: var(--campus-text-1, #1A202C); }
.tier-row__range { font-size: 11px; color: var(--campus-text-3, #9AA3AE); margin-top: 2px; }
.tier-row__range--on { color: #3B82F6; }
.tier-row__tag { font-size: 11px; color: #3B82F6; background: rgba(59, 130, 246, .1); padding: 2px 8px; border-radius: 6px; }

.benefit-card { margin: 0 16px; padding: 8px 16px; }
.benefit-row { display: flex; align-items: center; padding: 12px 0; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.benefit-row:last-child { border-bottom: none; }
.benefit-row__text { font-size: 14px; color: var(--campus-text-1, #1A202C); flex: 1; }

.upgrade-card { margin: 0 16px; padding: 4px 16px; }
.upgrade-row { display: flex; align-items: center; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.upgrade-row:last-child { border-bottom: none; }
.upgrade-row__chip { width: 44px; height: 28px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; flex-shrink: 0; }
.upgrade-row__name { flex: 1; font-size: 13px; color: var(--campus-text-1, #1A202C); }
.upgrade-row__hint { font-size: 12px; color: var(--campus-text-3, #6B7685); }

.bottom-space { height: 24px; }
</style>
