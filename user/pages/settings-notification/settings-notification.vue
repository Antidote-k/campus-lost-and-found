<template>
  <view class="page-shell sn-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="通知设置" />

    <view class="content">
      <view class="section">
        <view class="master-row">
          <text class="master-row__label">推送通知</text>
          <view class="toggle" :class="{ 'toggle--on': push }" @tap="push = !push"><view class="toggle__knob"></view></view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">通知分类</view>
        <view class="list-card">
          <view class="list-item" v-for="(c, i) in cats" :key="i">
            <view class="list-item__body">
              <text class="list-item__label">{{ c.label }}</text>
              <text class="list-item__sub">{{ c.desc }}</text>
            </view>
            <view class="toggle" :class="{ 'toggle--on': c.on }" @tap="c.on = !c.on"><view class="toggle__knob"></view></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">声音与震动</view>
        <view class="list-card">
          <view class="list-item">
            <text class="list-item__label">通知声音</text>
            <view class="toggle" :class="{ 'toggle--on': sound }" @tap="sound = !sound"><view class="toggle__knob"></view></view>
          </view>
          <view class="list-item">
            <text class="list-item__label">震动</text>
            <view class="toggle" :class="{ 'toggle--on': vibrate }" @tap="vibrate = !vibrate"><view class="toggle__knob"></view></view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section__header">免打扰</view>
        <view class="time-row">
          <view class="time-row__body">
            <text class="list-item__label">免打扰时段</text>
            <text class="list-item__sub">在设定时段内关闭所有推送通知</text>
          </view>
          <text class="time-row__value">23:00 - 07:00</text>
        </view>
      </view>

      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'

const push = ref(true)
const sound = ref(true)
const vibrate = ref(true)
const cats = ref([
  { label: '匹配通知', desc: '有物品与你发布的信息匹配时通知', on: true },
  { label: '消息通知', desc: '收到站内消息和私信时通知', on: true },
  { label: '监控通知', desc: 'AI 监控发现可疑行为时通知', on: true },
  { label: '活动通知', desc: '平台活动和推广信息', on: false },
  { label: '会员通知', desc: '会员到期、积分变动等提醒', on: true }
])
</script>

<style scoped>
.sn-root { background: var(--campus-bg, #F2F5F7); }

.section { margin: 12px 16px; }
.section__header { padding: 14px 16px 6px; font-size: 13px; color: var(--campus-text-3, #6B7685); font-weight: 500; }

.master-row { display: flex; align-items: center; justify-content: space-between; padding: 16px; background: #FFF; border-radius: 12px; }
.master-row__label { font-size: 16px; font-weight: 700; color: var(--campus-text-1, #1A202C); }

.list-card { background: #FFF; border-radius: 12px; overflow: hidden; }
.list-item { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); min-height: 48px; }
.list-item:last-child { border-bottom: none; }
.list-item__body { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.list-item__label { font-size: 15px; color: var(--campus-text-1, #1A202C); }
.list-item__sub { font-size: 12px; color: var(--campus-text-3, #6B7685); }

.toggle { width: 48px; height: 28px; border-radius: 14px; background: #E4E8EC; position: relative; flex-shrink: 0; transition: background .2s; }
.toggle--on { background: var(--campus-primary); }
.toggle__knob { position: absolute; top: 2px; left: 2px; width: 24px; height: 24px; border-radius: 50%; background: #FFF; box-shadow: 0 1px 3px rgba(0, 0, 0, .15); transition: transform .2s; }
.toggle--on .toggle__knob { transform: translateX(20px); }

.time-row { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; background: #FFF; border-radius: 12px; }
.time-row__body { display: flex; flex-direction: column; gap: 2px; flex: 1; }
.time-row__value { font-size: 14px; color: var(--campus-primary); font-weight: 500; }
.bottom-space { height: 12px; }
</style>
