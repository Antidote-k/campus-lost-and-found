<template>
  <view class="page-shell an-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="活动通知">
      <template #right>
        <view class="more" @tap="onMore">⋯</view>
      </template>
    </app-header>

    <view class="content">
      <view class="banner">
        <view class="banner__deco">🎉</view>
        <view class="banner__inner">
          <text class="banner__badge">本周活动</text>
          <text class="banner__title">校园失物招领日</text>
          <text class="banner__desc">参与活动可获得双倍积分奖励，AI 匹配服务限时免费体验</text>
        </view>
      </view>

      <view class="act" v-for="(a, i) in activities" :key="i">
        <view class="act__thumb">🖼️</view>
        <view class="act__body">
          <text class="act__title">{{ a.title }}</text>
          <view class="act__meta">
            <text class="act__cal">📅</text>
            <text>{{ a.date }}</text>
          </view>
          <text class="act__desc">{{ a.desc }}</text>
          <view class="act__btn" @tap="onView">查看</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
const activities = ref([
  { title: '线下失物招领日活动', date: '2026年7月27日 10:00 - 16:00', desc: '本周六在学生活动中心一楼大厅举办线下失物招领日活动，现场登记物品可享受 AI 匹配优先推荐。' },
  { title: 'AI识别能力升级公告', date: '2026年7月25日 - 8月25日', desc: '平台 AI 引擎全面升级至 2.0 版本，新增多模态识别能力，支持更多物品类型的精准匹配。' },
  { title: '校园文明失物招领月', date: '2026年8月1日 - 8月31日', desc: '八月失物招领月主题活动，每月找回物品排行榜前 10 名将获得精美校园周边礼品。' }
])
function onMore() {
  uni.showToast({ title: '暂无更多操作', icon: 'none' })
}
function onView() {
  const pages = getCurrentPages()
  if (pages.length > 1) {
    uni.navigateBack()
  } else {
    uni.switchTab({ url: '/pages/home/home' })
  }
}
</script>

<style scoped>
.an-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; }
.more { width: 36px; height: 36px; border-radius: 50%; background: rgba(10,186,181,0.10); color: var(--campus-primary); font-size: 20px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

.banner { position: relative; overflow: hidden; background: var(--grad-primary); border-radius: 16px; padding: 22px 20px; margin: 16px 0; display: flex; align-items: center; gap: 14px; }
.banner__deco { position: absolute; right: 14px; top: 12px; font-size: 56px; opacity: 0.18; }
.banner__inner { position: relative; z-index: 1; display: flex; flex-direction: column; }
.banner__badge { align-self: flex-start; font-size: 11px; font-weight: 600; background: rgba(255,255,255,0.22); color: #fff; padding: 4px 10px; border-radius: 8px; margin-bottom: 8px; }
.banner__title { font-size: 18px; font-weight: 700; color: #fff; margin-bottom: 4px; }
.banner__desc { font-size: 13px; color: rgba(255,255,255,0.88); line-height: 1.45; }

.act { background: var(--campus-card); border-radius: 16px; overflow: hidden; margin-bottom: 12px; box-shadow: var(--sh-soft); }
.act__thumb { width: 100%; height: 120px; background: linear-gradient(135deg, rgba(10,186,181,0.12), rgba(110,231,225,0.06)); display: flex; align-items: center; justify-content: center; font-size: 40px; }
.act__body { padding: 16px 18px; }
.act__title { display: block; font-size: 15px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 6px; }
.act__meta { display: flex; align-items: center; gap: 4px; font-size: 12px; color: #9AA3AE; margin-bottom: 10px; }
.act__cal { font-size: 12px; }
.act__desc { display: block; font-size: 13px; color: #6B7685; line-height: 1.5; margin-bottom: 12px; }
.act__btn {
  display: inline-flex; align-items: center; gap: 4px; padding: 8px 16px;
  border-radius: 8px; font-size: 13px; font-weight: 600;
  background: rgba(10,186,181,0.10); color: var(--campus-primary);
}
</style>
