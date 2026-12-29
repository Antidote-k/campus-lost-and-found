<template>
  <view class="page-shell md-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="匹配详情" />

    <view class="content">
      <view class="compare">
        <view class="soft-card cmp">
          <text class="cmp__tag cmp__tag--mine">您的物品</text>
          <view class="cmp__thumb">{{ mine.emoji }}</view>
          <view class="cmp__info">
            <view class="cmp__row"><text class="cmp__k">名称</text><text class="cmp__v">{{ mine.name || '--' }}</text></view>
            <view class="cmp__row"><text class="cmp__k">颜色</text><text class="cmp__v">{{ mine.color || '--' }}</text></view>
            <view class="cmp__row"><text class="cmp__k">丢失地</text><text class="cmp__v">{{ mine.place || '--' }}</text></view>
          </view>
        </view>
        <view class="soft-card cmp">
          <text class="cmp__tag cmp__tag--found">发现物品</text>
          <view class="cmp__thumb">{{ found.emoji }}</view>
          <view class="cmp__info">
            <view class="cmp__row"><text class="cmp__k">名称</text><text class="cmp__v">{{ found.name || '--' }}</text></view>
            <view class="cmp__row"><text class="cmp__k">颜色</text><text class="cmp__v">{{ found.color || '--' }}</text></view>
            <view class="cmp__row"><text class="cmp__k">发现地</text><text class="cmp__v">{{ found.place || '--' }}</text></view>
          </view>
        </view>
      </view>

      <view class="glass-card analysis">
        <view class="analysis__head">
          <view class="analysis__icon">🤖</view>
          <text class="analysis__title">AI 智能分析</text>
        </view>
        <view class="analysis__item" v-for="a in analysis" :key="a.k">
          <text class="analysis__k">{{ a.k }}</text>
          <view class="bar"><view class="bar__fill" :class="a.c" :style="{ width: a.raw + '%' }"></view></view>
          <text class="analysis__v" :class="a.c">{{ a.v }}</text>
        </view>
      </view>

      <view class="soft-card qstatus" @tap="onQuestionnaire">
        <view class="qstatus__icon">📝</view>
        <view class="qstatus__txt">
          <text class="qstatus__t">问卷验证待完成</text>
          <text class="qstatus__s">对方尚未完成物品确认问卷</text>
        </view>
        <text class="qstatus__arrow">›</text>
      </view>

      <view class="glass-card timeline">
        <text class="timeline__title">匹配时间线</text>
        <view class="tl" v-for="(t, i) in timeline" :key="i">
          <view class="tl__dot" :class="t.c"></view>
          <view class="tl__line" v-if="i < timeline.length - 1"></view>
          <view class="tl__body">
            <text class="tl__t">{{ t.t }}</text>
            <text class="tl__d">{{ t.d }}</text>
            <text class="tl__time">{{ t.time }}</text>
          </view>
        </view>
      </view>
    </view>

    <view class="action-bar safe-bottom">
      <button class="btn-gradient confirm" @tap="confirm">确认匹配并联系拾取者</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/match'
import { requireMember } from '../../utils/memberGate'

const itemId = ref('')
const poolId = ref('')
const score = ref('--')
const analysis = ref([{ k: '综合', v: '--', c: 'teal' }])
const timeline = ref([])
const mine = ref({ emoji: '📦', name: '', color: '', place: '' })
const found = ref({ emoji: '📦', name: '', color: '', place: '' })

onLoad(async (q) => {
  if (!requireMember('/pages/home/home', 'replace')) return
  const id = q?.id || q?.name
  if (id) {
    itemId.value = id
    try {
      const res = await getDetail(id)
      if (res?.data) {
        const d = res.data
        score.value = (d.score || '--') + '%'
        poolId.value = d.poolId || ''
        // 对比卡动态数据：左栏失主物品 / 右栏池内发现物品
        mine.value = {
          emoji: d.itemEmoji || '📦',
          name: d.itemName || '',
          color: d.itemColor || '',
          place: d.itemLostPlace || ''
        }
        found.value = {
          emoji: d.poolEmoji || '📦',
          name: d.poolName || '',
          color: d.poolColor || '',
          place: d.poolPlace || ''
        }
        analysis.value = [
          { k: '综合匹配', v: (d.score != null ? d.score : '--') + '%', c: 'teal', raw: d.score || 0 }
        ]
        timeline.value = [{ t: 'AI匹配结果', d: d.meta || '匹配中', time: '最近', c: 'orange' }]
      }
    } catch (e) {
      console.error('[match-detail] getDetail failed:', e)
    }
  }
})
function onQuestionnaire() {
  uni.navigateTo({ url: '/pages/questionnaire-picker/questionnaire-picker?role=picker&itemId=' + itemId.value })
}
function confirm() {
  uni.navigateTo({ url: '/pages/directed-match/directed-match?itemId=' + itemId.value + '&poolId=' + poolId.value })
}
</script>

<style scoped>
.md-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px calc(96px + env(safe-area-inset-bottom)); }

.compare { display: flex; gap: 12px; margin: 16px 0; }
.cmp { flex: 1; padding: 14px; }
.cmp__tag { display: block; text-align: center; font-size: 11px; font-weight: 600; padding: 5px 0; border-radius: 8px; margin-bottom: 10px; }
.cmp__tag--mine { color: var(--campus-primary); background: rgba(10,186,181,0.06); }
.cmp__tag--found { color: #F59E0B; background: rgba(245,158,11,0.06); }
.cmp__thumb {
  width: 56px; height: 56px; border-radius: 14px; margin: 0 auto 10px;
  background: rgba(10,186,181,0.08); display: flex; align-items: center; justify-content: center; font-size: 28px;
}
.cmp__info { display: flex; flex-direction: column; gap: 4px; }
.cmp__row { display: flex; justify-content: space-between; font-size: 12px; }
.cmp__k { color: #9AA3AE; }
.cmp__v { color: var(--campus-foreground); font-weight: 500; }

.analysis { padding: 16px 18px; margin-bottom: 16px; }
.analysis__head { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.analysis__icon {
  width: 32px; height: 32px; border-radius: 8px; background: rgba(10,186,181,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 16px;
}
.analysis__title { font-size: 15px; font-weight: 700; color: var(--campus-foreground); }
.analysis__item { display: flex; align-items: center; gap: 12px; padding: 6px 0; }
.analysis__k { font-size: 13px; color: #6B7685; width: 44px; flex-shrink: 0; }
.bar { flex: 1; height: 8px; background: #F0F3F5; border-radius: 4px; overflow: hidden; }
.bar__fill { height: 100%; border-radius: 4px; }
.bar__fill.teal { background: var(--campus-primary); }
.bar__fill.blue { background: #3B82F6; }
.bar__fill.green { background: #22C55E; }
.analysis__v { font-size: 14px; font-weight: 700; width: 42px; text-align: right; flex-shrink: 0; }
.analysis__v.teal { color: var(--campus-primary); }
.analysis__v.blue { color: #3B82F6; }
.analysis__v.green { color: #22C55E; }

.qstatus { display: flex; align-items: center; gap: 12px; padding: 14px 16px; margin-bottom: 16px; }
.qstatus__icon {
  width: 40px; height: 40px; border-radius: 10px; background: rgba(245,158,11,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;
}
.qstatus__txt { flex: 1; display: flex; flex-direction: column; }
.qstatus__t { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.qstatus__s { font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.qstatus__arrow { font-size: 22px; color: #C4CCD4; }

.timeline { padding: 16px 18px; }
.timeline__title { display: block; font-size: 16px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 14px; }
.tl { position: relative; padding-left: 22px; padding-bottom: 18px; }
.tl:last-child { padding-bottom: 0; }
.tl__dot { position: absolute; left: 0; top: 3px; width: 10px; height: 10px; border-radius: 50%; background: var(--campus-primary); }
.tl__dot.orange { background: #F59E0B; }
.tl__dot.gray { background: #CDD3D9; }
.tl__line { position: absolute; left: 4.5px; top: 14px; bottom: 0; width: 1.5px; background: var(--hairline); }
.tl__body { display: flex; flex-direction: column; }
.tl__t { font-size: 13px; font-weight: 600; color: var(--campus-foreground); }
.tl__d { font-size: 12px; color: #6B7685; margin-top: 2px; }
.tl__time { font-size: 11px; color: #9AA3AE; margin-top: 2px; }

.action-bar {
  position: fixed; left: 0; right: 0; bottom: 0;
  max-width: 480px; margin: 0 auto;
  display: flex; padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid var(--hairline); z-index: 50;
}
.confirm { width: 100%; height: 50px; font-size: 16px; }
</style>
