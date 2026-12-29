<template>
  <view class="page-shell dm-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="定向匹配" />

    <view class="content">
      <view class="glass-card conf">
        <view class="conf__head">
          <text class="ai-badge">🤖 AI 匹配</text>
          <text class="conf__label">基于失主描述与拾取物品的智能比对</text>
        </view>
        <view class="conf__bar"><view class="conf__fill" :style="{ width: confPct }"></view></view>
        <view class="conf__vals">
          <text class="conf__pct">{{ confPct }}</text>
          <text class="conf__desc"><text class="strong">{{ confLevel }}</text> 匹配结果</text>
        </view>
      </view>

      <text class="compare-label">物品对比</text>
      <view class="compare">
        <view class="cmp-card cmp--mine">
          <text class="cmp__tag">我的失物</text>
          <view class="cmp__photo">{{ mineCard.emoji }}</view>
          <view class="cmp__tags">
            <text class="ct" :class="t.cls" v-for="(t, i) in mineCard.tags" :key="i">{{ t.text }}</text>
          </view>
          <text class="cmp__info">📍 {{ mineCard.place || '未填写' }}</text>
          <text class="cmp__info">🕐 {{ mineCard.time || '丢失时间未填写' }}</text>
        </view>
        <view class="vs"><text class="vs__circle">VS</text></view>
        <view class="cmp-card">
          <text class="cmp__tag cmp__tag--found">拾取物品</text>
          <view class="cmp__photo cmp__photo--blue">{{ foundCard.emoji }}</view>
          <view class="cmp__tags">
            <text class="ct" :class="t.cls" v-for="(t, i) in foundCard.tags" :key="i">{{ t.text }}</text>
          </view>
          <text class="cmp__info">📍 {{ foundCard.place || '未填写' }}</text>
          <text class="cmp__info">🕐 {{ foundCard.time || '拾取时间未填写' }}</text>
        </view>
      </view>

      <view class="glass-card mcard">
        <view class="mrow" v-for="r in matchRows" :key="r.k">
          <text class="mrow__k">{{ r.k }}</text>
          <text class="mrow__v">✓ {{ r.v }}</text>
        </view>
      </view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="btn-gradient abtn" @tap="confirmMine">确认是我的</button>
      <button class="ghost abtn" @tap="notMine">不是我的</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/match'
import { getDetail as getPoolDetail } from '../../api/publicPool'
import { requireMember } from '../../utils/memberGate'

const itemId = ref('')
const poolId = ref('')
const itemName = ref('物品')
const poolName = ref('物品')
const matchRows = ref([])
const confPct = ref('--')
const confLevel = ref('')
const mineCard = ref({ emoji: '📦', tags: [], place: '', time: '' })
const foundCard = ref({ emoji: '📦', tags: [], place: '', time: '' })

// 从物品字段构造标签胶囊（名称/品牌/颜色，最多 3 个）
function buildTags (d, prefix) {
  const tags = []
  const clsCycle = ['ct-teal', 'ct-blue', 'ct-amber']
  const vals = [d[prefix + 'Name'] || d.name, d[prefix + 'Brand'] || d.brand, d[prefix + 'Color'] || d.color]
  vals.forEach((v, i) => {
    if (v) tags.push({ text: v, cls: clsCycle[i % 3] })
  })
  return tags.slice(0, 3)
}

onLoad(async (q) => {
  if (!requireMember('/pages/home/home', 'replace')) return
  itemId.value = q?.itemId || ''
  poolId.value = q?.poolId || ''
  try {
    // getDetail 已同时返回失主侧（item*）与池内侧（pool*）字段
    const res = itemId.value ? await getDetail(itemId.value) : { data: null }
    const d = res?.data
    if (d) {
      itemName.value = d.itemName || '物品'
      poolName.value = d.poolName || '物品'
      // 置信度：语义引擎真实评分
      confPct.value = (d.score != null ? d.score + '%' : '--')
      confLevel.value = d.score >= 80 ? '高置信度' : (d.score >= 55 ? '中等置信度' : '低置信度')
      // 对比卡数据
      mineCard.value = {
        emoji: d.itemEmoji || '📦',
        tags: buildTags(d, 'item'),
        place: d.itemLostPlace || '',
        time: d.itemLostTime || ''
      }
      foundCard.value = {
        emoji: d.poolEmoji || '📦',
        tags: buildTags(d, 'pool'),
        place: d.poolPlace || '',
        time: d.poolFoundDate || ''
      }
      matchRows.value = [
        { k: '登记物品', v: itemName.value },
        { k: '匹配物品', v: poolName.value },
        { k: '匹配置信度', v: confPct.value }
      ]
    }
  } catch (_) { console.warn('[directed-match] op failed:', _) }
})
function confirmMine() {
  uni.navigateTo({ url: '/pages/handover-code-input/handover-code-input?item=' + encodeURIComponent(poolName.value || itemName.value) })
}
function notMine() {
  uni.showToast({ title: '已记录，继续为你寻找', icon: 'none' })
  setTimeout(() => uni.navigateBack(), 800)
}
</script>

<style scoped>
.dm-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px calc(96px + env(safe-area-inset-bottom)); }

.conf { padding: 16px; margin-bottom: 22px; }
.conf__head { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; }
.ai-badge {
  display: inline-flex; align-items: center; gap: 4px;
  padding: 4px 10px; border-radius: 8px;
  background: rgba(10,186,181,0.10);
  font-size: 12px; font-weight: 600; color: var(--campus-primary);
}
.conf__label { font-size: 13px; color: #9AA3AE; }
.conf__bar { width: 100%; height: 8px; background: #F0F3F5; border-radius: 9999px; overflow: hidden; margin-bottom: 8px; }
.conf__fill { height: 100%; width: 87%; background: var(--grad-primary); border-radius: 9999px; }
.conf__vals { display: flex; justify-content: space-between; align-items: baseline; }
.conf__pct { font-size: 28px; font-weight: 800; color: var(--campus-primary); letter-spacing: -0.02em; }
.conf__desc { font-size: 12px; color: #9AA3AE; text-align: right; }
.strong { color: var(--campus-primary); font-weight: 600; }

.compare-label { display: block; text-align: center; font-size: 12px; font-weight: 600; color: #9AA3AE; margin-bottom: 10px; }
.compare { display: flex; gap: 10px; align-items: stretch; margin-bottom: 18px; }
.cmp-card { flex: 1; background: #fff; border: 1px solid var(--hairline); border-radius: 12px; padding: 12px; overflow: hidden; }
.cmp--mine { border-color: rgba(10,186,181,0.30); }
.cmp__tag { display: block; text-align: center; font-size: 11px; font-weight: 600; padding: 6px 0; border-radius: 8px; margin-bottom: 10px; }
.cmp--mine .cmp__tag { color: var(--campus-primary); background: rgba(10,186,181,0.06); }
.cmp__tag--found { color: #6B7685; background: #F7F9FA; }
.cmp__photo {
  width: 100%; height: 110px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center; font-size: 42px;
  background: linear-gradient(135deg, rgba(10,186,181,0.12), rgba(10,186,181,0.04));
  margin-bottom: 10px;
}
.cmp__photo--blue { background: linear-gradient(135deg, rgba(59,130,246,0.12), rgba(59,130,246,0.04)); }
.cmp__tags { display: flex; gap: 4px; flex-wrap: wrap; margin-bottom: 8px; }
.ct { font-size: 10px; font-weight: 500; padding: 2px 6px; border-radius: 5px; }
.ct-teal { background: rgba(10,186,181,0.08); color: var(--campus-primary); }
.ct-blue { background: rgba(59,130,246,0.08); color: #3B82F6; }
.ct-amber { background: rgba(245,158,11,0.10); color: #F59E0B; }
.cmp__info { display: flex; align-items: center; gap: 4px; font-size: 11px; color: #9AA3AE; }
.cmp__info + .cmp__info { margin-top: 3px; }
.vs { display: flex; align-items: center; justify-content: center; flex-shrink: 0; width: 30px; }
.vs__circle {
  width: 28px; height: 28px; border-radius: 9999px;
  background: #F0F3F5; border: 1px solid var(--hairline);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700; color: #9AA3AE;
}

.mcard { padding: 6px 16px; }
.mrow { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; }
.mrow + .mrow { border-top: 1px solid #F0F3F5; }
.mrow__k { font-size: 13px; color: #9AA3AE; }
.mrow__v { font-size: 13px; font-weight: 600; color: #22C55E; }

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
