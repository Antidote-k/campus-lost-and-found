<template>
  <view class="page-shell mn-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="匹配通知">
      <template #right>
        <view class="more" @tap="onMore">⋯</view>
      </template>
    </app-header>

    <view class="content">
      <view class="seg">
        <view class="seg__item" :class="{ active: role === 'owner' }" @tap="role = 'owner'">作为失主</view>
        <view class="seg__item" :class="{ active: role === 'finder' }" @tap="role = 'finder'">作为拾取人</view>
      </view>

      <view class="glass-card banner">
        <text class="banner__icon">🔔</text>
        <text class="banner__t">匹配成功通知 · 双方视角</text>
      </view>

      <view class="match-card" v-if="role === 'owner'">
        <view class="match-card__inner">
          <view class="ok-icon">✅</view>
          <text class="notif-title">AI监控命中！您的物品可能已被拾取</text>
          <text class="notif-sub">系统已为您的遗失物品找到高度匹配的拾取记录</text>
          <view class="score">
            <view class="score__head">
              <text class="score__k">🤖 AI匹配度</text>
              <text class="score__v">{{ score }}</text>
            </view>
            <view class="score__bar"><view class="score__fill" :style="{ width: score }"></view></view>
          </view>
          <view class="item-match">
            <view class="item-match__icon">{{ itemEmoji }}</view>
            <view class="item-match__txt">
              <text class="item-match__name">{{ itemName }}</text>
              <text class="item-match__desc">已与拾取物品「{{ matchName || '相似物品' }}」匹配</text>
            </view>
            <text class="item-match__arrow">›</text>
          </view>
          <view class="notif-desc">
            <text class="notif-desc__i">💡</text>
            <text>AI已自动生成验证问卷，等待拾取人回答后通知您验证结果</text>
          </view>
          <button class="btn-gradient full" @tap="viewDetail">查看匹配详情</button>
          <view class="hint">请耐心等待，AI正在替您确认</view>
        </view>
      </view>

      <view class="match-card" v-else>
        <view class="match-card__inner">
          <view class="ok-icon">✅</view>
          <text class="notif-title">AI监控命中！您拾取的物品可能有人认领</text>
          <text class="notif-sub">系统已为您的拾取记录找到高度匹配的遗失物品</text>
          <view class="score">
            <view class="score__head">
              <text class="score__k">🤖 AI匹配度</text>
              <text class="score__v">{{ score }}</text>
            </view>
            <view class="score__bar"><view class="score__fill" :style="{ width: score }"></view></view>
          </view>
          <view class="item-match">
            <view class="item-match__icon">{{ itemEmoji }}</view>
            <view class="item-match__txt">
              <text class="item-match__name">{{ matchName || itemName }}</text>
              <text class="item-match__desc">您拾取的物品与失主「{{ itemName }}」匹配</text>
            </view>
            <text class="item-match__arrow">›</text>
          </view>
          <view class="notif-desc">
            <text class="notif-desc__i">💡</text>
            <text>AI已向失主发送验证问卷，请及时查看并回答以完成物品归还</text>
          </view>
          <button class="btn-gradient full" @tap="fillQuestionnaire">填写验证问卷</button>
          <view class="hint">回答问卷后，系统将自动通知失主验证结果</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail, getMonitoredItems } from '../../api/match'
import { requireMember } from '../../utils/memberGate'

const role = ref('owner')
const score = ref('--')
const itemName = ref('物品')
const matchName = ref('')
const matchId = ref('')
const itemEmoji = ref('📦')

onLoad(async (q) => {
  if (!requireMember('/pages/home/home', 'replace')) return
  const id = q?.id || q?.name
  if (id) {
    matchId.value = id
    try {
      const res = await getDetail(id)
      if (res?.data) {
        score.value = (res.data.score || '--') + '%'
        itemName.value = res.data.itemName || res.data.name || '物品'
        matchName.value = res.data.poolName || ''
        itemEmoji.value = res.data.itemEmoji || res.data.poolEmoji || '📦'
      }
    } catch (_) { console.warn('[match-notification] op failed:', _) }
  }
})
function onMore() {
  uni.showActionSheet({
    itemList: ['分享匹配结果', '忽略此通知'],
    success: (res) => {
      if (res.tapIndex === 0) {
        // #ifdef MP-WEIXIN
        // 微信小程序分享
        #endif
        uni.showToast({ title: '分享功能开发中', icon: 'none' })
      } else if (res.tapIndex === 1) {
        uni.navigateBack()
      }
    }
  })
}
function viewDetail() {
  uni.navigateTo({ url: '/pages/match-detail/match-detail?id=' + matchId.value })
}
function fillQuestionnaire() {
  uni.navigateTo({ url: '/pages/questionnaire-picker/questionnaire-picker?role=picker' })
}
</script>

<style scoped>
.mn-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; }
.more { width: 36px; height: 36px; border-radius: 50%; background: rgba(10,186,181,0.10); color: var(--campus-primary); font-size: 20px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

.seg { display: flex; background: var(--campus-card); border-radius: 12px; padding: 4px; margin: 16px 0; box-shadow: var(--sh-soft); }
.seg__item { flex: 1; text-align: center; padding: 10px; font-size: 14px; font-weight: 600; color: #6B7685; border-radius: 8px; }
.seg__item.active { background: var(--grad-primary); color: #fff; }

.banner { display: flex; align-items: center; gap: 8px; padding: 12px 16px; margin-bottom: 16px; }
.banner__icon { font-size: 16px; }
.banner__t { font-size: 13px; font-weight: 600; color: var(--campus-primary); }

.match-card { background: var(--grad-primary); border-radius: 18px; padding: 3px; }
.match-card__inner { background: #fff; border-radius: 16px; padding: 22px 20px; display: flex; flex-direction: column; align-items: center; }
.ok-icon { width: 56px; height: 56px; border-radius: 50%; background: rgba(34,197,94,0.10); display: flex; align-items: center; justify-content: center; font-size: 28px; margin-bottom: 16px; }
.notif-title { font-size: 17px; font-weight: 700; color: var(--campus-foreground); text-align: center; line-height: 1.4; }
.notif-sub { font-size: 13px; color: #6B7685; text-align: center; margin: 6px 0 18px; line-height: 1.5; }

.score { width: 100%; background: rgba(34,197,94,0.06); border: 1px solid rgba(34,197,94,0.18); border-radius: 12px; padding: 14px; margin-bottom: 16px; }
.score__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }
.score__k { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.score__v { font-size: 22px; font-weight: 800; color: #22C55E; }
.score__bar { width: 100%; height: 8px; background: #D1FAE5; border-radius: 4px; overflow: hidden; }
.score__fill { width: 96%; height: 100%; border-radius: 4px; background: linear-gradient(90deg, #22C55E, var(--campus-primary)); }

.item-match { width: 100%; background: #F7F9FA; border-radius: 12px; padding: 12px 14px; margin-bottom: 16px; display: flex; align-items: center; gap: 12px; }
.item-match__icon { width: 40px; height: 40px; border-radius: 10px; background: #fff; display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0; }
.item-match__txt { flex: 1; display: flex; flex-direction: column; }
.item-match__name { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.item-match__desc { font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.item-match__arrow { font-size: 20px; color: #CDD3D9; }

.notif-desc { width: 100%; display: flex; align-items: flex-start; gap: 8px; font-size: 13px; color: #6B7685; line-height: 1.6; background: #F7F9FA; border-radius: 10px; padding: 12px 14px; margin-bottom: 18px; }
.notif-desc__i { font-size: 15px; flex-shrink: 0; }
.full { width: 100%; height: 50px; font-size: 15px; border-radius: 12px; }
.hint { text-align: center; font-size: 12px; color: #9AA3AE; margin-top: 12px; }
</style>
