<template>
  <view class="page-shell rs-root">
    <view class="ambient ambient--mint"></view>

    <app-header title="登记成功" />
    <GuideTips :steps="guideSteps" storage-key="guide_shown_register_success" />

    <scroll-view scroll-y class="scroller">
      <view class="content">
        <!-- 成功状态 -->
        <view class="hero">
          <view class="check-ring">
            <svg viewBox="0 0 24 24" fill="none" stroke="#22C55E" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
          <text class="hero-title">登记成功</text>
          <text class="hero-desc">物品信息已成功登记。标记为丢失后，AI 将在公共池中持续为您匹配。</text>
        </view>

        <!-- 下一步操作卡 -->
        <view class="action-card" data-guide="rs-action">
          <view class="action-head">
            <view class="action-icon">🛡️</view>
            <view class="action-info">
              <text class="action-title">下一步：标记丢失 <text class="vip-tag">免费 5 件额度</text></text>
              <text class="action-sub">标记物品丢失后，AI 将自动在公共池中持续匹配</text>
            </view>
          </view>
          <view class="action-row">
            <view class="action-btn primary" @tap="onMarkLost">
              <text class="action-btn-text">📍 标记丢失并启动 AI 监控</text>
            </view>
            <view class="action-btn outline" @tap="onSkipMark">
              <text class="action-btn-text secondary">暂不标记</text>
            </view>
          </view>
        </view>

        <!-- 物品摘要 -->
        <view class="summary soft-card" data-guide="rs-summary">
          <view class="summary-head">
            <view class="summary-thumb">{{ item.emoji || '📦' }}</view>
            <view class="summary-id">
              <text class="summary-name">{{ item.name || '物品' }}</text>
              <view class="summary-meta">
                <text class="summary-badge">已登记</text>
                <text class="summary-time">刚刚</text>
              </view>
            </view>
          </view>
          <view class="summary-grid">
            <view class="summary-item">
              <text class="summary-label">物品类型</text>
              <text class="summary-val">{{ item.category || '未分类' }}</text>
            </view>
            <view class="summary-item">
              <text class="summary-label">品牌/颜色</text>
              <text class="summary-val accent">{{ [item.brand, item.color].filter(Boolean).join(' / ') || '未填写' }}</text>
            </view>
            <view class="summary-item">
              <text class="summary-label">状态</text>
              <text class="summary-val accent">已登记</text>
            </view>
            <view class="summary-item">
              <text class="summary-label">AI 监控</text>
              <text class="summary-val">待开启</text>
            </view>
          </view>
        </view>

        <!-- 统计数字 -->
        <view class="stats-row">
          <view class="stat" v-for="(st, i) in stats" :key="i">
            <text class="stat-num">{{ st.num }}</text>
            <text class="stat-label">{{ st.label }}</text>
          </view>
        </view>

        <!-- 底部操作 -->
        <view class="bottom-actions">
          <view class="bottom-btn primary" @tap="onContinue">
            <text class="bottom-btn-text">＋ 继续登记</text>
          </view>
          <view class="bottom-btn outline" @tap="onMyItems">
            <text class="bottom-btn-text secondary">查看我的物品</text>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import GuideTips from '../../components/guide-tips.vue'
import { getDetail } from '../../api/items'

const item = ref({})

// 新手指引步骤
const guideSteps = [
{ target: 'rs-action', title: '下一步：标记丢失', content: '登记只是建档，标记丢失后AI才会开始寻找' },
{ target: 'rs-summary', title: '物品摘要', content: '确认信息无误，之后还可以再修改' }
]
const itemId = ref('')

const stats = ref([
  { num: '-', label: '我的登记' },
  { num: '-', label: '监控中' },
  { num: '-', label: '公共池物品' }
])

onLoad(async (query) => {
  const id = query && query.id
  if (!id) return
  itemId.value = id
  const res = await getDetail(id)
  item.value = (res && res.data) || {}
  // 加载真实统计
  try {
    const statsMod = await import('../../api/items')
    const poolMod = await import('../../api/publicPool')
    const [statsRes, poolRes] = await Promise.all([
      statsMod.getStats().catch(() => ({ data: {} })),
      poolMod.getList().catch(() => ({ data: [] }))
    ])
    const s = statsRes?.data || {}
    const poolLen = Array.isArray(poolRes?.data) ? poolRes.data.length : 0
    stats.value = [
      { num: String(s.total ?? 0), label: '我的登记' },
      { num: String(s.monitoring ?? 0), label: '监控中' },
      { num: String(poolLen), label: '公共池物品' }
    ]
  } catch (_) { console.warn('[register-success] op failed:', _) }
})

const onMarkLost = () => uni.navigateTo({ url: '/pages/mark-lost/mark-lost?id=' + itemId.value })
const onSkipMark = () => uni.switchTab({ url: '/pages/my-items/my-items' })
const onContinue = () => uni.navigateTo({ url: '/pages/register-camera/register-camera' })
const onMyItems = () => uni.switchTab({ url: '/pages/my-items/my-items' })
</script>

<style scoped>
.rs-root { background: transparent; }

/* 用 scroll-view 包裹内容，确保独立滚动上下文 */
.scroller {
  position: relative; z-index: 1;
  height: calc(100vh - 44px); /* 减去 header 高度 */
  box-sizing: border-box;
}
.content { padding: 4px 14px 40px; }

/* ====== 成功状态 ====== */
.hero { display: flex; flex-direction: column; align-items: center; padding: 24px 0 20px; }
.check-ring {
  width: 84px; height: 84px; border-radius: 50%;
  background: rgba(34,197,94,.10); display: flex; align-items: center; justify-content: center;
  box-shadow: 0 0 0 10px rgba(34,197,94,.05), 0 0 0 20px rgba(34,197,94,.02);
  margin-bottom: 16px;
}
.check-ring svg { width: 40px; height: 40px; }
.hero-title { font-size: 24px; font-weight: 700; color: #1A202C; margin-bottom: 8px; }
.hero-desc { font-size: 13px; color: #6B7685; text-align: center; line-height: 1.5; max-width: 280px; }

/* ====== 下一步操作卡 ====== */
.action-card {
  background: linear-gradient(135deg, rgba(10,186,181,.06), rgba(59,130,246,.04));
  border: 1px solid rgba(10,186,181,.14); border-radius: 14px; padding: 16px; margin-bottom: 16px;
}
.action-head { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
.action-icon { width: 36px; height: 36px; border-radius: 10px; background: rgba(10,186,181,.12); display: flex; align-items: center; justify-content: center; font-size: 18px; flex-shrink: 0; }
.action-info { flex: 1; min-width: 0; }
.action-title { font-size: 13px; font-weight: 600; color: #1A202C; display: block; }
.vip-tag { font-size: 10px; color: #F59E0B; background: rgba(245,158,11,.10); padding: 1px 7px; border-radius: 9999px; margin-left: 5px; }
.action-sub { font-size: 11px; color: #9AA3AE; margin-top: 2px; display: block; }

/* 操作按钮行 —— 两按钮等宽 */
.action-row { display: flex; gap: 10px; }

/* ====== 统一交互按钮基础样式 ====== */
/* 关键：touch-action: manipulation 防止 H5 双击缩放拦截 tap；cursor: pointer 提供视觉反馈 */
.action-btn,
.bottom-btn {
  flex: 1;
  display: flex; align-items: center; justify-content: center;
  border-radius: 11px;
  padding: 13px 8px;
  min-height: 46px;
  box-sizing: border-box;
  position: relative;
  /* 核心：确保 tap 事件可靠触发 */
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.action-btn.primary {
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1);
  box-shadow: 0 4px 14px rgba(10,186,181,.25);
}
.action-btn.outline {
  background: #FFF;
  border: 1px solid var(--campus-border, #E4E8EC);
}
.bottom-btn.primary {
  background: linear-gradient(135deg, var(--campus-primary), #09A5A1);
  box-shadow: 0 4px 14px rgba(10,186,181,.25);
  width: 100%;
  flex: none;
  padding: 14px;
  min-height: 50px;
  border-radius: 12px;
}
.bottom-btn.outline {
  background: #FFF;
  border: 1px solid var(--campus-border, #E4E8EC);
  width: 100%;
  flex: none;
  padding: 14px;
  min-height: 50px;
  border-radius: 12px;
}

/* 按钮文字 */
.action-btn-text,
.bottom-btn-text {
  font-size: 13px; font-weight: 600; color: #FFF;
  text-align: center; line-height: 1.3;
}
.action-btn-text.secondary,
.bottom-btn-text.secondary {
  color: #2D3748;
  font-size: 13px;
}

/* ====== 物品摘要 ====== */
.summary { border-radius: 14px; padding: 16px; margin-bottom: 16px; }
.summary-head { display: flex; align-items: center; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #F0F3F5; margin-bottom: 12px; }
.summary-thumb { width: 48px; height: 48px; border-radius: 11px; background: rgba(10,186,181,.10); display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0; }
.summary-id { flex: 1; min-width: 0; }
.summary-name { font-size: 15px; font-weight: 600; color: #1A202C; display: block; }
.summary-meta { display: flex; align-items: center; margin-top: 4px; gap: 8px; }
.summary-badge { font-size: 10px; color: #22C55E; background: rgba(34,197,94,.10); padding: 1px 7px; border-radius: 9999px; font-weight: 500; }
.summary-time { font-size: 10px; color: #9AA3AE; }

.summary-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
.summary-item { background: #F7F9FA; border-radius: 8px; padding: 10px; }
.summary-label { font-size: 10px; color: #9AA3AE; display: block; margin-bottom: 3px; }
.summary-val { font-size: 13px; font-weight: 500; color: #2D3748; }
.summary-val.accent { color: var(--campus-primary); }

/* ====== 统计 ====== */
.stats-row { display: flex; justify-content: center; gap: 24px; padding: 16px 0 22px; }
.stat { display: flex; flex-direction: column; align-items: center; gap: 3px; }
.stat-num { font-size: 21px; font-weight: 700; color: var(--campus-primary); }
.stat-label { font-size: 10px; color: #9AA3AE; }

/* ====== 底部操作区 ====== */
.bottom-actions { display: flex; flex-direction: column; gap: 10px; padding-bottom: 10px; }
</style>