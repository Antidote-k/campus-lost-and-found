<template>
  <view class="page-shell ppd-root">
    <view class="ambient ambient--teal"></view>

    <app-header title="物品详情" />

    <view class="content">
      <view class="photo-section">
        <view class="photo-nav">
          <view class="photo-nav-btn" @tap="onMore">
            <svg viewBox="0 0 24 24" fill="none" stroke="#2D3748" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="5" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
          </view>
        </view>
        <text class="photo-emoji">{{ item.emoji || '📦' }}</text>
        <view class="photo-indicator">
          <text class="dot active"></text>
          <text class="dot"></text>
          <text class="dot"></text>
        </view>
      </view>

      <view class="detail-content">
        <view class="detail-tags">
          <text class="detail-tag" v-for="(t, i) in item.attrs" :key="i" :class="t.cls">{{ t.text }}</text>
        </view>

        <view class="info-card glass-card">
          <view class="info-row" v-for="(r, i) in infoRows" :key="i">
            <view class="info-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>
            </view>
            <text class="info-label">{{ r.label }}</text>
            <text class="info-value">{{ r.value }}</text>
          </view>
        </view>

        <view class="warning-banner">
          <text class="warning-icon">🔍</text>
          <text class="warning-text info-warning">认领前系统将与你已登记的丢失物品进行<text class="warning-count">种类+颜色比对</text>，匹配通过后方可发起</text>
        </view>

        <view class="similar-section">
          <text class="section-title">相似物品</text>
          <scroll-view class="similar-scroll" scroll-x="true">
            <view class="similar-card" v-for="(s, i) in similar" :key="i">
              <view class="similar-img" :style="{ background: s.bg }">{{ s.emoji }}</view>
              <view class="similar-body">
                <text class="similar-name">{{ s.name }}</text>
                <text class="similar-loc">{{ s.loc }}</text>
              </view>
            </view>
          </scroll-view>
        </view>
      </view>
    </view>

    <view class="bottom-cta safe-bottom">
      <view class="action-row">
        <view class="action-btn" @tap="onFav">⭐ 收藏</view>
        <view class="action-btn" @tap="onShare">🔗 分享</view>
        <view class="action-btn" @tap="onReport">🚩 举报</view>
      </view>
      <view class="btn-primary" @tap="onMine">
        这好像是我的
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getDetail } from '../../api/publicPool'
import { getClaimQuota, preCheckClaim } from '../../api/claim'

const item = ref({})
const infoRows = ref([])
const similar = ref([])
const quota = ref({ limit: 3, used: 0, remaining: 3 })

onLoad(async (query) => {
  const id = query?.id || query?.name  // 兼容 name 参数
  if (!id) return
  const res = await getDetail(id)
  const data = (res && res.data) || {}
  item.value = data
  infoRows.value = [
    { label: '拾取地点', value: data.place || '未知' },
    { label: '拾取时间', value: data.foundDate || data.time || '未知' },
    { label: '拾取人', value: data.finder || '匿名' },
    { label: '备注', value: data.desc || '暂无备注' }
  ]
  similar.value = data.similar || []
  const qRes = await getClaimQuota()
  if (qRes && qRes.data) quota.value = qRes.data
  loadFavState()
})

const favKey = 'fav_pool_items'
const isFav = ref(false)
function loadFavState () {
  try {
    const list = uni.getStorageSync(favKey) || []
    isFav.value = list.indexOf(item.value.id) >= 0
  } catch (e) { isFav.value = false }
}
const onMore = () => {
  uni.showActionSheet({
    itemList: [isFav.value ? '取消收藏' : '收藏物品', '举报该物品'],
    success: (e) => {
      if (e.tapIndex === 0) onFav()
      else if (e.tapIndex === 1) onReport()
    }
  })
}
const onFav = () => {
  const id = (item.value && item.value.id) || ''
  if (!id) return
  try {
    let list = uni.getStorageSync(favKey) || []
    if (isFav.value) {
      list = list.filter(x => x !== id)
      isFav.value = false
      uni.showToast({ title: '已取消收藏', icon: 'none' })
    } else {
      list.push(id)
      isFav.value = true
      uni.showToast({ title: '已收藏', icon: 'success' })
    }
    uni.setStorageSync(favKey, list)
  } catch (e) {
    uni.showToast({ title: '操作失败', icon: 'none' })
  }
}
const onShare = () => {
  const name = (item.value && item.value.name) || '物品'
  uni.setClipboardData({
    data: '【寻物AI】发现失物：' + name + '，快来确认是否是您的物品吧！',
    success: () => uni.showToast({ title: '物品信息已复制，可分享给好友', icon: 'success' }),
    fail: () => uni.showToast({ title: '复制失败', icon: 'none' })
  })
}
const onReport = () => {
  uni.showActionSheet({
    itemList: ['涉嫌冒领', '信息虚假', '其他问题'],
    success: () => uni.showToast({ title: '举报已提交，感谢反馈', icon: 'success' })
  })
}
const onMine = async () => {
  const id = (item.value && item.value.id) || ''
  if (!id) return uni.showToast({ title: '物品信息缺失', icon: 'none' })

  // ① 认领频次检查
  if (quota.value.remaining <= 0) {
    uni.showModal({
      title: '今日认领已达上限',
      content: '为保证公平，每位用户每日最多认领 ' + quota.value.limit + ' 件物品。每日 0 点自动重置。',
      confirmText: '知道了',
      showCancel: false
    })
    return
  }

  // ② 登记物匹配校验（防冒领核心：必须先登记过同类物品才能认领）
  uni.showLoading({ title: '核对登记信息' })
  try {
    const checkRes = await preCheckClaim(id)
    uni.hideLoading()
    const data = (checkRes && checkRes.data) || {}
    if (!data.matched) {
      // 无匹配登记物 → 驳回并引导去登记
      uni.showModal({
        title: '无法发起认领',
        content: data.hint || '未在你的登记物品中找到匹配项，请先登记该类丢失物品。',
        confirmText: '去登记',
        cancelText: '取消',
        success: (r) => {
          if (r.confirm) {
            uni.navigateTo({ url: '/pages/register-photo-guide/register-photo-guide' })
          }
        }
      })
      return
    }
    // ③ 匹配通过 → 进入认领验证流程
    uni.navigateTo({ url: '/pages/claim-verify/claim-verify?id=' + id })
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '校验失败，请重试', icon: 'none' })
  }
}
</script>

<style scoped>
.ppd-root { background: transparent; }
.content { position: relative; z-index: 1; padding-bottom: calc(130px + env(safe-area-inset-bottom)); }

.photo-section {
  width: 100%; height: 260px;
  background: linear-gradient(135deg, #E8F5F4 0%, #D1EBEA 100%);
  display: flex; align-items: center; justify-content: center; position: relative;
}
.photo-nav { position: absolute; top: 12px; left: 14px; }
.photo-nav-btn { width: 36px; height: 36px; border-radius: 12px; background: rgba(255,255,255,.85); display: flex; align-items: center; justify-content: center; backdrop-filter: blur(8px); }
.photo-nav-btn svg { width: 18px; height: 18px; }
.photo-emoji { font-size: 96px; }
.photo-indicator { position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; }
.dot { width: 6px; height: 6px; border-radius: 9999px; background: rgba(255,255,255,.5); }
.dot.active { width: 18px; background: #FFF; }

.detail-content { padding: 16px 14px 0; }
.detail-tags { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 16px; }
.detail-tag { font-size: 12px; font-weight: 500; padding: 4px 10px; border-radius: 8px; }
.tag-ai { background: rgba(10,186,181,.12); color: var(--campus-primary); }
.tag-ai::before { content: 'AI '; font-weight: 600; }
.tag-blue { background: rgba(59,130,246,.08); color: #3B82F6; }
.tag-amber { background: rgba(245,158,11,.08); color: #F59E0B; }
.tag-purple { background: rgba(139,92,246,.08); color: #8B5CF6; }

.info-card { border-radius: 12px; padding: 8px 16px; margin-bottom: 12px; }
.info-row { display: flex; align-items: flex-start; gap: 10px; padding: 8px 0; }
.info-row + .info-row { border-top: 1px solid var(--campus-neutral-100); }
.info-icon { width: 18px; height: 18px; flex-shrink: 0; display: flex; align-items: center; justify-content: center; color: #9AA3AE; margin-top: 1px; }
.info-icon svg { width: 18px; height: 18px; }
.info-label { font-size: 13px; color: #9AA3AE; min-width: 60px; flex-shrink: 0; }
.info-value { font-size: 14px; color: #2D3748; font-weight: 500; flex: 1; }

.warning-banner {
  display: flex; align-items: center; gap: 10px;
  padding: 12px 14px; border-radius: 10px;
  background: rgba(10,186,181,.06); border: 1px solid rgba(10,186,181,.14);
  margin-bottom: 16px;
}
.warning-icon { flex-shrink: 0; font-size: 16px; }
.warning-text { font-size: 13px; color: var(--campus-primary); font-weight: 500; }
.info-warning { color: var(--campus-primary); }
.warning-count { font-weight: 700; color: #089A96; }

.similar-section { margin-top: 18px; }
.section-title { font-size: 16px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); display: block; margin-bottom: 12px; }
.similar-scroll { display: flex; gap: 10px; white-space: nowrap; }
.similar-scroll::-webkit-scrollbar { display: none; }
.similar-card { display: inline-flex; flex-direction: column; width: 140px; background: #FFF; border: 1px solid var(--campus-border); border-radius: 12px; overflow: hidden; flex-shrink: 0; }
.similar-img { width: 100%; height: 100px; display: flex; align-items: center; justify-content: center; font-size: 36px; }
.similar-body { padding: 10px 12px; }
.similar-name { font-size: 12px; font-weight: 600; color: #2D3748; display: block; margin-bottom: 3px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.similar-loc { font-size: 11px; color: #9AA3AE; display: block; }

.bottom-cta { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; background: var(--glass-strong); border-top: 1px solid var(--glass-border); backdrop-filter: blur(14px); padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); z-index: 50; }
.btn-primary { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 14px; background: var(--grad-primary); color: #FFF; border-radius: 12px; font-size: 16px; font-weight: 600; min-height: 52px; }
.btn-primary svg { flex-shrink: 0; }
.action-row { display: flex; gap: 10px; margin-bottom: 12px; }
.action-btn { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 10px; border-radius: 10px; border: 1px solid var(--campus-border); background: #FFF; font-size: 13px; color: #4A5565; font-weight: 500; }
</style>
