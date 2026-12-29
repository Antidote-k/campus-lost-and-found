<template>
  <view class="page-shell sn-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="系统通知">
      <template #right>
        <view class="more" @tap="onMore">⋯</view>
      </template>
    </app-header>

    <view class="content">
      <view class="notif" v-for="(n, i) in list" :key="i" @tap="onLink(n)">
        <view class="notif__icon" :class="n.c">{{ n.icon }}</view>
        <view class="notif__body">
          <view class="notif__head">
            <text class="notif__title">{{ n.title }}</text>
            <text class="notif__time">{{ n.time }}</text>
          </view>
          <text class="notif__desc">{{ n.desc }}</text>
          <view class="notif__link" v-if="n.link">{{ n.link }} ›</view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
const list = ref([
  { icon: '⭐', c: 'gold', title: '会员即将到期', time: '1小时前', desc: '您的 AI 监控会员将于 3 天后到期，续费可享 8 折优惠，到期后监控功能将暂停。', link: '立即续费', to: 'member' },
  { icon: '📦', c: 'blue', title: '新版本更新', time: '昨天', desc: 'v2.5.0 版本已发布，新增 AI 识别 2.0 引擎，匹配准确率提升 15%，修复已知问题。', link: '查看更新日志', to: 'soon' },
  { icon: '🏆', c: 'green', title: '积分到账通知', time: '2天前', desc: '成功找回物品获得 50 积分奖励，当前积分余额：320 分，可兑换精美礼品。', link: '前往积分商城', to: 'soon' },
  { icon: '⏰', c: 'gray', title: '系统维护通知', time: '3天前', desc: '平台将于 7 月 30 日凌晨 2:00-4:00 进行系统维护，届时 AI 监控服务将暂时中断。', link: '了解详情', to: 'soon' },
  { icon: '👋', c: 'blue', title: '欢迎使用校园失物招领', time: '5天前', desc: '感谢注册校园 AI 失物招领平台！上传您丢失的物品信息，AI 将全天候为您监控匹配。', link: '查看使用指南', to: 'soon' }
])
function onMore() {
  uni.showToast({ title: '暂无更多操作', icon: 'none' })
}
function onLink(n) {
  if (n.to === 'member') {
    uni.navigateTo({ url: '/pages/membership-center/membership-center' })
  } else {
    uni.navigateBack()
  }
}
</script>

<style scoped>
.sn-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; }
.more { width: 36px; height: 36px; border-radius: 50%; background: rgba(10,186,181,0.10); color: var(--campus-primary); font-size: 20px; font-weight: 700; display: flex; align-items: center; justify-content: center; }

.notif { display: flex; align-items: flex-start; gap: 12px; background: var(--campus-card); border-radius: 12px; padding: 16px; margin-bottom: 12px; box-shadow: var(--sh-soft); }
.notif__icon {
  width: 40px; height: 40px; border-radius: 10px;
  display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0;
}
.notif__icon.gold { background: rgba(245,158,11,0.10); }
.notif__icon.blue { background: rgba(59,130,246,0.10); }
.notif__icon.green { background: rgba(34,197,94,0.10); }
.notif__icon.gray { background: rgba(156,163,174,0.10); }
.notif__body { flex: 1; min-width: 0; }
.notif__head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 4px; }
.notif__title { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.notif__time { font-size: 11px; color: #9AA3AE; white-space: nowrap; flex-shrink: 0; }
.notif__desc { display: block; font-size: 13px; color: #6B7685; line-height: 1.5; margin-bottom: 8px; }
.notif__link { display: inline-block; font-size: 13px; color: var(--campus-primary); font-weight: 500; }
</style>
