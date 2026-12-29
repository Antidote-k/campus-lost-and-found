<template>
  <view class="page-shell mrd-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="匹配记录详情" />

    <view class="content">
      <view class="soft-card head">
        <view class="head__top">
          <text class="head__no">匹配编号 #{{ record.id }}</text>
          <text class="head__badge">{{ record.status }}</text>
        </view>
        <view class="head__compare">
          <view class="hc">
            <view class="hc__thumb">{{ record.emoji }}</view>
            <text class="hc__name">{{ record.name }}</text>
            <text class="hc__tag lose">我丢的</text>
          </view>
          <view class="hc__mid">🔗</view>
          <view class="hc">
            <view class="hc__thumb">{{ record.poolEmoji }}</view>
            <text class="hc__name">{{ record.poolName }}</text>
            <text class="hc__tag find">我捡的</text>
          </view>
        </view>
        <view class="head__score">AI匹配度 <text class="head__pct">{{ record.pct }}</text></view>
      </view>

      <view class="glass-card timeline">
        <text class="timeline__title">匹配时间线</text>
        <view class="tl" v-for="(t, i) in timeline" :key="i">
          <view class="tl__dot" :class="t.c"></view>
          <view class="tl__line" v-if="i < timeline.length - 1"></view>
          <view class="tl__body">
            <text class="tl__t">{{ t.t }}</text>
            <text class="tl__time">{{ t.time }}</text>
            <text class="tl__d">{{ t.d }}</text>
          </view>
        </view>
      </view>

      <view class="glass-card qa">
        <view class="qa__head">
          <text class="qa__ok">{{ qaDone ? '✓' : '⋯' }}</text>
          <text class="qa__t">{{ qaDone ? qaAnswered + '/' + qa.length + ' 题已回答' : '问卷验证进行中' }}</text>
          <text class="qa__badge" :class="{ 'qa__badge--wait': !qaDone }">{{ qaDone ? (qaPassed ? '通过' : '待复核') : '待完成' }}</text>
        </view>
        <view class="qa__row" v-for="(q, i) in qa" :key="i">
          <text class="qa__q">{{ q.q }}</text>
          <text class="qa__a">{{ q.a }}</text>
        </view>
      </view>

      <view class="soft-card code">
        <view class="code__head">
          <text class="code__icon">🔑</text>
          <text class="code__t">交接码</text>
        </view>
        <view class="code__box">
          <text class="code__hint">{{ handoverCode ? '请向拾物者出示以下交接码' : '交接码尚未生成' }}</text>
          <text class="code__num">{{ handoverCode || '-- -- --' }}</text>
          <text class="code__exp">{{ handoverCode ? '交接时向对方出示此码完成核验' : '完成问卷验证与双方确认后，系统将自动生成交接码' }}</text>
        </view>
        <view class="code__link" @tap="onCodeDetail">查看交接详情 ›</view>
      </view>

      <button class="ghost detail-btn" @tap="viewItem">查看物品详情</button>
    </view>

    <view class="action-bar safe-bottom">
      <button class="ghost abtn" @tap="contact">联系对方</button>
      <button class="btn-gradient abtn" @tap="confirmHandover">确认交接</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail } from '../../api/match'
import { getList as getHandovers } from '../../api/handover'
import { getTemplate } from '../../api/questionnaire'

const record = ref({
  id: '', emoji: '❓', name: '', status: '匹配中', poolEmoji: '❓', poolName: '', poolPlace: '', pct: '0%'
})
const handoverCode = ref('')
const handoverId = ref('')
const qa = ref([])
const qaDone = ref(false)
const qaPassed = ref(false)
const qaAnswered = ref(0)

const timeline = ref([
  { t: 'AI智能匹配', time: '刚刚', d: '系统自动识别到高度相似的物品', c: 'teal' },
  { t: '问卷验证', time: '待完成', d: '双方回答一致后验证通过', c: 'orange' },
  { t: '双方确认', time: '待完成', d: '拾物者和失主均需确认', c: 'blue' },
  { t: '归还完成', time: '待完成', d: '物品成功归还失主', c: 'green' }
])
onLoad((options) => {
  const id = (options && options.id) || ''
  getDetail(id).then(({ data }) => {
    if (data) record.value = data
    loadHandover()
    loadQa()
  })
})

// 交接码：按物品名匹配已生成的交接单，取真实交接码
function loadHandover() {
  const name = record.value.name || record.value.poolName || ''
  if (!name) return
  getHandovers().then(({ data }) => {
    const h = (data || []).find((x) => x.itemName === name)
    if (h) {
      handoverCode.value = h.code || ''
      handoverId.value = h.id || ''
    }
  }).catch(err => console.warn('[match-record-detail] req failed:', err))
}

// QA：展示失主自证问卷的真实题目与填写状态
function loadQa() {
  getTemplate('owner').then(({ data }) => {
    if (!data) return
    const answers = data.answers || []
    const questions = data.questions || []
    qa.value = questions.map((q, i) => ({
      q: q.q,
      a: answers[i] ? answers[i] : '待填写'
    }))
    qaAnswered.value = answers.filter(Boolean).length
    qaDone.value = data.status === 'done' && qaAnswered.value > 0
    qaPassed.value = !!data.passed
  }).catch(err => console.warn('[match-record-detail] req failed:', err))
}
function onCodeDetail() {
  if (handoverId.value) {
    uni.navigateTo({ url: '/pages/handover-tracking/handover-tracking?id=' + handoverId.value })
    return
  }
  const name = record.value.poolName || record.value.name || ''
  uni.navigateTo({ url: '/pages/handover-tracking/handover-tracking' + (name ? '?name=' + encodeURIComponent(name) : '') })
}
function viewItem() {
  uni.navigateTo({ url: '/pages/item-detail/item-detail?id=' + record.value.id })
}
function contact() {
  uni.showModal({
    title: '联系对方',
    content: '为保护双方隐私，请通过平台消息与拾取人沟通。',
    confirmText: '去发消息',
    success: (r) => {
      if (r.confirm) uni.switchTab({ url: '/pages/message-center/message-center' })
    }
  })
}
function confirmHandover() {
  const pid = record.value.poolId || ''
  const pname = record.value.poolName || record.value.name || ''
  uni.navigateTo({ url: '/pages/item-claimed/item-claimed?id=' + pid + (pname ? '&name=' + encodeURIComponent(pname) : '') })
}
</script>

<style scoped>
.mrd-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px calc(96px + env(safe-area-inset-bottom)); }

.head { padding: 16px 18px; margin: 16px 0; }
.head__top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; }
.head__no { font-size: 13px; color: #6B7685; }
.head__badge { font-size: 12px; color: #22C55E; background: rgba(34,197,94,0.10); padding: 3px 10px; border-radius: 8px; font-weight: 600; }
.head__compare { display: flex; align-items: center; gap: 10px; }
.hc { flex: 1; display: flex; flex-direction: column; align-items: center; }
.hc__thumb { width: 60px; height: 60px; border-radius: 12px; background: rgba(10,186,181,0.08); display: flex; align-items: center; justify-content: center; font-size: 28px; }
.hc__name { font-size: 13px; font-weight: 600; color: var(--campus-foreground); margin: 8px 0 2px; text-align: center; }
.hc__tag { font-size: 11px; padding: 1px 8px; border-radius: 6px; }
.hc__tag.lose { color: #EF4444; background: rgba(239,68,68,0.10); }
.hc__tag.find { color: #22C55E; background: rgba(34,197,94,0.10); }
.hc__mid { font-size: 20px; color: var(--campus-primary); flex-shrink: 0; }
.head__score { text-align: center; margin-top: 14px; padding: 10px; background: rgba(34,197,94,0.06); border-radius: 8px; font-size: 13px; color: #6B7685; }
.head__pct { font-size: 22px; font-weight: 700; color: #22C55E; margin-left: 4px; }

.timeline { padding: 16px 18px; margin-bottom: 16px; }
.timeline__title { display: block; font-size: 16px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 14px; }
.tl { position: relative; padding-left: 22px; padding-bottom: 18px; }
.tl:last-child { padding-bottom: 0; }
.tl__dot { position: absolute; left: 0; top: 3px; width: 10px; height: 10px; border-radius: 50%; background: var(--campus-primary); }
.tl__dot.teal { background: var(--campus-primary); }
.tl__dot.orange { background: #F59E0B; }
.tl__dot.blue { background: #3B82F6; }
.tl__dot.green { background: #22C55E; }
.tl__line { position: absolute; left: 4.5px; top: 14px; bottom: 0; width: 1.5px; background: var(--hairline); }
.tl__body { display: flex; flex-direction: column; }
.tl__t { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.tl__time { font-size: 11px; color: #9AA3AE; margin-top: 2px; }
.tl__d { font-size: 13px; color: #4A5565; margin-top: 2px; }

.qa { padding: 14px 18px; margin-bottom: 16px; }
.qa__head { display: flex; align-items: center; gap: 8px; padding-bottom: 12px; border-bottom: 1px solid var(--hairline); }
.qa__ok { width: 20px; height: 20px; border-radius: 50%; background: rgba(34,197,94,0.10); color: #22C55E; font-size: 12px; display: flex; align-items: center; justify-content: center; }
.qa__t { font-size: 13px; color: #6B7685; }
.qa__badge { margin-left: auto; font-size: 12px; color: #22C55E; font-weight: 600; }
.qa__badge--wait { color: #F59E0B; }
.qa__row { display: flex; align-items: center; gap: 8px; padding: 9px 0; }
.qa__q { font-size: 13px; color: var(--campus-foreground); }
.qa__a { margin-left: auto; font-size: 13px; color: #6B7685; }

.code { padding: 16px 18px; margin-bottom: 16px; }
.code__head { display: flex; align-items: center; gap: 8px; margin-bottom: 14px; }
.code__icon { font-size: 16px; }
.code__t { font-size: 15px; font-weight: 600; color: var(--campus-foreground); }
.code__box { text-align: center; padding: 16px 0; background: #F7F9FA; border-radius: 10px; margin-bottom: 12px; }
.code__hint { display: block; font-size: 11px; color: #6B7685; margin-bottom: 8px; }
.code__num { display: block; font-size: 36px; font-weight: 700; color: var(--campus-primary); letter-spacing: 10px; }
.code__exp { display: block; font-size: 11px; color: #9CA3AF; margin-top: 8px; }
.code__link { text-align: center; color: var(--campus-primary); font-size: 13px; font-weight: 500; }

.detail-btn { width: 100%; height: 46px; font-size: 14px; border-radius: 12px; margin-top: 4px; }
.ghost { background: #fff; color: var(--campus-primary); border: 1.5px solid var(--campus-primary); }

.action-bar {
  position: fixed; left: 0; right: 0; bottom: 0;
  max-width: 480px; margin: 0 auto;
  display: flex; gap: 12px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom));
  background: rgba(255,255,255,0.92);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-top: 1px solid var(--hairline); z-index: 50;
}
.abtn { flex: 1; height: 50px; font-size: 16px; border-radius: 12px; }
</style>
