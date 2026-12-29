<template>
  <view class="page-shell hc-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>
    <app-header title="交接码" />

    <view class="content">
      <view class="countdown">
        <text class="countdown__icon">⏳</text>
        <text class="countdown__text">有效期剩余 47:59:59</text>
      </view>

      <view class="code-row">
        <view class="code-box" v-for="(d, i) in digits" :key="i">{{ d }}</view>
      </view>

      <view class="soft-card info">
        <view class="info__top">
          <view class="info__thumb">👛</view>
          <view class="info__id">
            <text class="info__name">{{ itemName }}</text>
            <text class="info__meta">{{ metaText }}</text>
          </view>
        </view>
        <view class="hairline info__divider"></view>
        <view class="info__grid">
          <view class="info__cell"><text class="info__k">交接地点</text><text class="info__v">{{ place }}</text></view>
          <view class="info__cell"><text class="info__k">失主</text><text class="info__v">{{ fromName }}</text></view>
          <view class="info__cell"><text class="info__k">有效期至</text><text class="info__v danger">48 小时后</text></view>
        </view>
      </view>

      <view class="glass-card qr">
        <view class="qr__box">
          <svg viewBox="0 0 100 100" class="qr__svg">
            <rect x="6" y="6" width="22" height="22" rx="3" fill="#1A202C"/>
            <rect x="10" y="10" width="14" height="14" rx="2" fill="#FFF"/>
            <rect x="13" y="13" width="8" height="8" rx="1" fill="#1A202C"/>
            <rect x="72" y="6" width="22" height="22" rx="3" fill="#1A202C"/>
            <rect x="76" y="10" width="14" height="14" rx="2" fill="#FFF"/>
            <rect x="79" y="13" width="8" height="8" rx="1" fill="#1A202C"/>
            <rect x="6" y="72" width="22" height="22" rx="3" fill="#1A202C"/>
            <rect x="10" y="76" width="14" height="14" rx="2" fill="#FFF"/>
            <rect x="13" y="79" width="8" height="8" rx="1" fill="#1A202C"/>
            <rect x="38" y="6" width="6" height="6" fill="#1A202C"/>
            <rect x="50" y="6" width="6" height="6" fill="#1A202C"/>
            <rect x="38" y="18" width="6" height="6" fill="#1A202C"/>
            <rect x="50" y="18" width="6" height="6" fill="#1A202C"/>
            <rect x="38" y="38" width="6" height="6" fill="#1A202C"/>
            <rect x="50" y="38" width="6" height="6" fill="#1A202C"/>
            <rect x="62" y="38" width="6" height="6" fill="#1A202C"/>
            <rect x="6" y="38" width="6" height="6" fill="#1A202C"/>
            <rect x="18" y="38" width="6" height="6" fill="#1A202C"/>
            <rect x="62" y="50" width="6" height="6" fill="#1A202C"/>
            <rect x="74" y="38" width="6" height="6" fill="#1A202C"/>
            <rect x="62" y="62" width="6" height="6" fill="#1A202C"/>
            <rect x="74" y="74" width="6" height="6" fill="#1A202C"/>
            <rect x="38" y="74" width="6" height="6" fill="#1A202C"/>
            <rect x="50" y="86" width="6" height="6" fill="#1A202C"/>
          </svg>
        </view>
        <text class="qr__code">交接码：{{ codeStr }}</text>
      </view>

      <view class="actions">
        <button class="btn-gradient act" @tap="copyCode">📋 复制交接码</button>
        <button class="ghost act" @tap="share">📤 分享给失主</button>
      </view>

      <view class="glass-card warn">
        <text class="warn__title">⚠️ 请注意</text>
        <text class="warn__desc">请勿将交接码泄露给无关人员。失主需凭此码前往招领中心完成领取，逾期将自动失效。</text>
      </view>

      <view class="link-btn" @tap="toTrack">查看交接追踪 →</view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail, getList } from '../../api/handover'

const itemName = ref('')
const metaText = ref('')
const place = ref('')
const fromName = ref('')
const codeStr = ref('')
const digits = ref(['-', '-', '-', '-'])
const currentId = ref('')

function apply(h) {
  if (!h) return
  currentId.value = h.id
  itemName.value = h.itemName
  place.value = h.place || '学生服务中心'
  fromName.value = h.from || '—'
  codeStr.value = h.code || ''
  const nums = (h.code || '').split('-').pop() || ''
  const rawDigits = nums.split('').slice(0, 4)
  while (rawDigits.length < 4) rawDigits.push('-')
  digits.value = rawDigits
  metaText.value = '交接码已生成 · 请尽快完成交接'
}

onLoad((options) => {
  const id = (options && options.id) || ''
  if (id) {
    getDetail(id).then(({ data }) => apply(data))
  } else {
    // 无 id 时回退最近一张交接单，都没有则显示空态
    getList().then(({ data }) => {
      const latest = (data || [])[0]
      if (latest) apply(latest)
    })
  }
})

function copyCode() {
  uni.setClipboardData({
    data: codeStr.value,
    success: () => uni.showToast({ title: '交接码已复制', icon: 'success' })
  })
}
function share() {
  // 尝试调用系统分享
  if (uni.share) {
    uni.share({
      provider: 'weixin',
      type: 0,
      title: '交接码 - ' + codeStr.value,
      summary: '请使用此交接码完成物品领取：' + codeStr.value,
      success: () => {
        uni.showToast({ title: '分享成功', icon: 'success' })
      },
      fail: () => {
        uni.setClipboardData({
          data: codeStr.value,
          success: () => uni.showToast({ title: '已复制交接码到剪贴板', icon: 'success' })
        })
      }
    })
  } else {
    uni.setClipboardData({
      data: codeStr.value,
      success: () => uni.showToast({ title: '已复制交接码到剪贴板', icon: 'success' }),
      fail: () => uni.showToast({ title: '复制失败，请重试', icon: 'none' })
    })
  }
}
function toTrack() {
  uni.redirectTo({ url: '/pages/handover-tracking/handover-tracking?id=' + currentId.value })
}
</script>

<style scoped>
.hc-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; display: flex; flex-direction: column; align-items: center; }

.countdown { display: flex; align-items: center; gap: 8px; margin: 18px 0 4px; }
.countdown__icon { font-size: 15px; }
.countdown__text { font-size: 14px; color: #F56565; font-weight: 600; }

.code-row { display: flex; justify-content: center; gap: 14px; margin: 20px 0 26px; }
.code-box {
  width: 64px; height: 78px; border-radius: 16px;
  background: #fff; border: 2px solid var(--campus-primary);
  display: flex; align-items: center; justify-content: center;
  font-size: 36px; font-weight: 800; color: var(--campus-primary);
  box-shadow: var(--sh-soft);
}

.info { width: 100%; padding: 18px 20px; margin-bottom: 18px; }
.info__top { display: flex; align-items: center; gap: 14px; }
.info__thumb {
  width: 52px; height: 52px; border-radius: 12px;
  background: rgba(10,186,181,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 26px; flex-shrink: 0;
}
.info__id { display: flex; flex-direction: column; }
.info__name { font-size: 17px; font-weight: 700; color: var(--campus-foreground); }
.info__meta { font-size: 13px; color: #6B7685; margin-top: 4px; }
.info__divider { margin: 14px 0; }
.info__grid { display: flex; justify-content: space-between; }
.info__cell { flex: 1; display: flex; flex-direction: column; align-items: center; }
.info__cell:first-child { align-items: flex-start; }
.info__cell:last-child { align-items: flex-end; }
.info__k { font-size: 12px; color: #6B7685; margin-bottom: 4px; }
.info__v { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.info__v.danger { color: #F56565; }

.qr { width: 100%; display: flex; flex-direction: column; align-items: center; padding: 18px; margin-bottom: 18px; }
.qr__box { width: 150px; height: 150px; background: #fff; border-radius: 14px; display: flex; align-items: center; justify-content: center; }
.qr__svg { width: 120px; height: 120px; }
.qr__code { font-size: 13px; color: #6B7685; margin-top: 10px; }

.actions { width: 100%; display: flex; gap: 12px; margin-bottom: 18px; }
.act { flex: 1; height: 48px; font-size: 15px; border-radius: 12px; }
.ghost {
  background: #fff; color: var(--campus-primary);
  border: 1.5px solid var(--campus-primary);
}

.warn { width: 100%; padding: 14px 16px; }
.warn__title { display: block; font-size: 13px; font-weight: 700; color: #B7791F; margin-bottom: 6px; }
.warn__desc { display: block; font-size: 12px; color: #977B0B; line-height: 1.6; }

.link-btn { margin-top: 20px; font-size: 14px; color: var(--campus-primary); font-weight: 600; }
</style>
