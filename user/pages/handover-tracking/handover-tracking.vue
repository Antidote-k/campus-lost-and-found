<template>
  <view class="page-shell ht-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="交接追踪" />

    <view class="content">
      <view class="status-card">
        <view class="status-card__deco status-card__deco--1"></view>
        <view class="status-card__deco status-card__deco--2"></view>
        <view class="status-card__inner">
          <view class="status-card__head">
            <text class="status-card__pulse">▶</text>
            <text class="status-card__k">当前状态</text>
          </view>
          <text class="status-card__title">等待前往招领中心</text>
          <text class="status-card__sub">请在 48 小时内完成交接，交接码将自动发送至失主</text>
        </view>
      </view>

      <view class="tracker">
        <view class="tracker__line"><view class="tracker__prog"></view></view>
        <view class="tracker__steps">
          <view class="tstep done" v-for="s in steps.slice(0,3)" :key="s.n">
            <view class="tstep__dot">✓</view>
            <text class="tstep__name">{{ s.name }}</text>
            <text class="tstep__date">{{ s.date }}</text>
          </view>
          <view class="tstep current">
            <view class="tstep__dot">📍</view>
            <text class="tstep__name">{{ steps[3].name }}</text>
            <text class="tstep__date">进行中</text>
          </view>
          <view class="tstep pending">
            <view class="tstep__dot">🔒</view>
            <text class="tstep__name">{{ steps[4].name }}</text>
            <text class="tstep__date">待完成</text>
          </view>
        </view>
      </view>

      <view class="soft-card item">
        <text class="item__title">物品信息</text>
        <view class="item__row">
          <view class="item__thumb">👛</view>
          <view class="item__body">
            <text class="item__name">{{ itemName }}</text>
            <view class="item__meta">
              <view><text class="mk">交接码</text><text class="mv">{{ codeMask }}</text></view>
              <view><text class="mk">失主</text><text class="mv">{{ fromName }}</text></view>
              <view><text class="mk">拾获地</text><text class="mv">{{ place }}</text></view>
            </view>
          </view>
        </view>
      </view>

      <view class="soft-card deadline">
        <view class="deadline__left">
          <text class="deadline__icon">⏰</text>
          <view class="deadline__txt">
            <text class="deadline__t">交接截止时间</text>
            <text class="deadline__s">{{ statusHint }}</text>
          </view>
        </view>
        <text class="deadline__clock">23:45:12</text>
      </view>

      <view class="actions">
        <button class="btn-gradient act" @tap="confirmReceive" v-if="!done">
          {{ myRole === 'finder' ? '🔑 我已归还物品，确认交接' : '🔑 我已收到物品，确认交接' }}
        </button>
        <button class="ghost act" @tap="viewCode">📋 查看交接码</button>
        <button class="ghost act" @tap="navToCenter">📍 导航到招领中心</button>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getDetail, getList, confirmReceive as confirmApi } from '../../api/handover'

const itemName = ref('')
const fromName = ref('')
const place = ref('')
const codeMask = ref('')
const done = ref(false)
const myRole = ref('owner') // owner=失主, finder=拾取人
const statusHint = ref('请在 48 小时内完成交接')
const currentId = ref('')

const steps = ref([
  { n: 1, name: '确认匹配', date: '3月14日' },
  { n: 2, name: '生成码', date: '3月14日' },
  { n: 3, name: '失主确认', date: '3月15日' },
  { n: 4, name: '前往中心', date: '进行中' },
  { n: 5, name: '完成交接', date: '待完成' }
])

function apply(h) {
  if (!h) return
  currentId.value = h.id
  itemName.value = h.itemName
  fromName.value = h.from || '—'
  place.value = h.place || '学生服务中心'
  const code = h.code || ''
  codeMask.value = code.slice(0, 2) + '**'
  done.value = h.status === 'done'
  if (done.value) {
    statusHint.value = '交接已完成'
    steps.value[3].date = '已完成'
    steps.value[4].date = '已完成'
  }
}

onLoad((options) => {
  const id = (options && options.id) || ''
  const name = (options && options.name) || ''
  // 读取用户角色：owner=失主, finder=拾取人（默认失主视角）
  myRole.value = (options && options.myRole) || 'owner'
  if (id) {
    getDetail(id).then(({ data }) => apply(data))
  } else {
    // 无交接单号：按物品名匹配交接单，匹配不到则展示最近一单
    getList().then(({ data }) => {
      const list = data || []
      const hit = name ? list.find((h) => h.itemName === decodeURIComponent(name)) : null
      apply(hit || list[0] || null)
    })
  }
})

function viewCode() {
  uni.navigateTo({ url: '/pages/handover-code/handover-code?id=' + currentId.value })
}
function navToCenter() {
  uni.showModal({
    title: '导航到招领中心',
    content: '学生服务中心（工作日 9:00-17:00）\n是否查看地图导航？',
    confirmText: '查看地图',
    success: (r) => {
      if (!r.confirm) return
      uni.openLocation({
        latitude: 30.5728,
        longitude: 104.0668,
        name: '学生服务中心（失物招领处）',
        address: '校园学生服务中心一楼',
        fail: () => uni.showToast({ title: '打开地图失败', icon: 'none' })
      })
    }
  })
}
function confirmReceive() {
  if (!currentId.value) return
  uni.showLoading({ title: '确认中' })
  confirmApi(currentId.value).then(({ code, message }) => {
    uni.hideLoading()
    if (code !== 0) {
      uni.showToast({ title: message || '操作失败', icon: 'none' })
      return
    }
    done.value = true
    statusHint.value = '交接已完成'
    uni.showToast({ title: '交接已完成', icon: 'success' })
    setTimeout(() => {
      // 进入评价页：当前用户为失主(owner)，被评价方为拾取人(finder)
      uni.redirectTo({
        url: `/pages/handover-rating/handover-rating?id=${currentId.value}&itemName=${encodeURIComponent(itemName.value)}&partnerName=${encodeURIComponent(fromName.value)}&myRole=owner&partnerRole=finder`
      })
    }, 900)
  }).catch(() => {
    uni.hideLoading()
    uni.showToast({ title: '网络异常，请重试', icon: 'none' })
  })
}
</script>

<style scoped>
.ht-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; }

.status-card {
  position: relative; overflow: hidden;
  background: var(--grad-primary); border-radius: 16px;
  padding: 22px 20px; margin: 18px 0 26px;
}
.status-card__deco { position: absolute; border-radius: 50%; background: rgba(255,255,255,0.10); }
.status-card__deco--1 { width: 80px; height: 80px; top: -20px; right: -20px; }
.status-card__deco--2 { width: 60px; height: 60px; bottom: -30px; right: 30px; background: rgba(255,255,255,0.08); }
.status-card__inner { position: relative; z-index: 1; }
.status-card__head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.status-card__pulse { color: rgba(255,255,255,0.85); font-size: 13px; animation: pulse 1.6s ease-in-out infinite; }
.status-card__k { font-size: 12px; color: rgba(255,255,255,0.80); }
.status-card__title { display: block; font-size: 20px; font-weight: 700; color: #fff; }
.status-card__sub { display: block; font-size: 13px; color: rgba(255,255,255,0.85); margin-top: 6px; line-height: 1.5; }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.4; } }

.tracker { padding: 0 8px 8px; margin-bottom: 24px; }
.tracker__line { position: absolute; left: 48px; right: 48px; height: 3px; background: var(--hairline); border-radius: 2px; margin-top: 18px; }
.tracker__prog { height: 100%; width: 75%; background: var(--grad-primary); border-radius: 2px; }
.tracker__steps { display: flex; position: relative; z-index: 1; }
.tstep { flex: 1; display: flex; flex-direction: column; align-items: center; }
.tstep__dot {
  width: 38px; height: 38px; border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 15px; margin-bottom: 8px;
}
.tstep.done .tstep__dot { background: var(--grad-primary); color: #fff; }
.tstep.current .tstep__dot {
  background: var(--grad-primary); color: #fff; border: 3px solid #fff;
  box-shadow: 0 0 0 2px var(--campus-primary), 0 0 12px rgba(10,186,181,0.35);
}
.tstep.pending .tstep__dot { background: #fff; border: 2px solid var(--hairline); }
.tstep__name { font-size: 11px; font-weight: 600; text-align: center; }
.tstep.done .tstep__name, .tstep.current .tstep__name { color: var(--campus-primary); }
.tstep.pending .tstep__name { color: #C4CCD4; }
.tstep__date { font-size: 10px; color: #9AA3AE; margin-top: 2px; }
.tstep.current .tstep__date { color: var(--campus-primary); }

.item { padding: 18px 20px; margin-bottom: 16px; }
.item__title { display: block; font-size: 14px; font-weight: 700; color: var(--campus-foreground); margin-bottom: 14px; }
.item__row { display: flex; gap: 14px; }
.item__thumb {
  width: 60px; height: 60px; border-radius: 12px;
  background: rgba(10,186,181,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 30px; flex-shrink: 0;
}
.item__body { flex: 1; }
.item__name { display: block; font-size: 16px; font-weight: 700; margin-bottom: 8px; }
.item__meta { display: flex; gap: 18px; }
.item__meta > view { display: flex; flex-direction: column; }
.mk { font-size: 12px; color: #9AA3AE; margin-bottom: 2px; }
.mv { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }

.deadline { display: flex; align-items: center; justify-content: space-between; padding: 16px 20px; margin-bottom: 22px; }
.deadline__left { display: flex; align-items: center; gap: 10px; }
.deadline__icon { font-size: 20px; }
.deadline__txt { display: flex; flex-direction: column; }
.deadline__t { font-size: 14px; font-weight: 600; color: var(--campus-foreground); }
.deadline__s { font-size: 12px; color: #9AA3AE; margin-top: 2px; }
.deadline__clock { font-size: 15px; font-weight: 700; color: #F56565; font-variant-numeric: tabular-nums; }

.actions { display: flex; flex-direction: column; gap: 12px; }
.act { width: 100%; height: 50px; font-size: 16px; border-radius: 12px; }
.ghost { background: #fff; color: var(--campus-primary); border: 1.5px solid var(--campus-primary); }
</style>
