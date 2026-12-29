<template>
  <view class="filter-page">
    <view class="overlay" @tap="close"></view>
    <view class="sheet">
      <view class="sheet-handle"><view class="handle-bar"></view></view>
      <view class="sheet-header">
        <text class="sheet-title">筛选</text>
        <text class="sheet-reset" @tap="reset">重置</text>
      </view>

      <scroll-view class="sheet-body" scroll-y="true">
        <!-- 物品大类 -->
        <view class="sec">
          <view class="sec-title">物品大类</view>
          <view class="chip-grid">
            <view v-for="(c, i) in categories" :key="i" class="chip" :class="{ 'chip--on': c.on }" @tap="c.on = !c.on">
              <svg v-if="c.on" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
              {{ c.name }}
            </view>
          </view>
        </view>

        <!-- 颜色 -->
        <view class="sec">
          <view class="sec-title">颜色</view>
          <view class="colors">
            <view v-for="(c, i) in colors" :key="i" class="color" :class="['color--' + c.key, { 'color--on': c.on }]" @tap="c.on = !c.on">
              <view v-if="c.on" class="color-check"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" :stroke="c.check" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></view>
            </view>
          </view>
        </view>

        <!-- 品牌 -->
        <view class="sec">
          <view class="sec-title">品牌</view>
          <view class="brand-list">
            <view v-for="(b, i) in brands" :key="i" class="brand" :class="{ 'brand--on': b.on }" @tap="b.on = !b.on">
              <text class="brand-name">{{ b.name }}</text>
              <svg v-if="b.on" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
            </view>
          </view>
        </view>

        <!-- 地点 -->
        <view class="sec">
          <view class="sec-title">地点</view>
          <view class="loc-list">
            <view v-for="(l, i) in locations" :key="i" class="loc" :class="{ 'loc--on': l.on }" @tap="selectLoc(i)">
              <view class="loc-dot"></view><text class="loc-name">{{ l.name }}</text>
            </view>
          </view>
        </view>

        <!-- 时间范围 -->
        <view class="sec">
          <view class="sec-title">时间范围</view>
          <view class="radio-list">
            <view v-for="(t, i) in times" :key="i" class="radio" @tap="selectTime(i)">
              <text class="radio-label">{{ t }}</text>
              <view class="radio-circle" :class="{ 'radio-circle--on': i === activeTime }"><view class="radio-dot"></view></view>
            </view>
          </view>
        </view>
      </scroll-view>

      <view class="sheet-footer safe-bottom">
        <button class="btn-secondary" @tap="reset">重置</button>
        <button class="btn-primary" @tap="confirm">
          确认筛选
          <text class="active-badge">{{ activeCount }}</text>
        </button>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

const categories = [
  { name: '电子产品', on: true }, { name: '文具', on: false }, { name: '雨具', on: false },
  { name: '服饰', on: false }, { name: '证件', on: true }, { name: '钥匙', on: false },
  { name: '水杯', on: false }, { name: '其他', on: false }
]
const colors = [
  { key: 'black', bg: '#1A202C', check: '#FFF', on: true },
  { key: 'white', bg: '#FFFFFF', check: '#9AA3AE', on: false },
  { key: 'gray', bg: '#9AA3AE', check: '#FFF', on: false },
  { key: 'blue', bg: '#3B82F6', check: '#FFF', on: true },
  { key: 'red', bg: '#EF4444', check: '#FFF', on: false },
  { key: 'green', bg: '#22C55E', check: '#FFF', on: false },
  { key: 'yellow', bg: '#F59E0B', check: '#FFF', on: false },
  { key: 'purple', bg: '#8B5CF6', check: '#FFF', on: false },
  { key: 'pink', bg: '#EC4899', check: '#FFF', on: false }
]
const brands = [
  { name: '华为', on: true }, { name: 'Apple', on: false }, { name: '小米', on: false }, { name: '三星', on: true }
]
const locations = [
  { name: '图书馆', on: true }, { name: '教学楼A栋', on: false }, { name: '食堂', on: false }, { name: '操场', on: false }, { name: '宿舍区', on: false }
]
const times = ['今天', '最近3天', '最近一周', '最近一个月']
const activeTime = ref(1)
const selectLoc = (i) => locations.forEach((l, idx) => (l.on = idx === i))
const selectTime = (i) => (activeTime.value = i)
const activeCount = computed(() =>
  categories.filter(x => x.on).length +
  colors.filter(x => x.on).length +
  brands.filter(x => x.on).length +
  locations.filter(x => x.on).length + 1
)
const close = () => uni.navigateBack()
const reset = () => {
  categories.forEach(x => (x.on = false))
  colors.forEach(x => (x.on = false))
  brands.forEach(x => (x.on = false))
  locations.forEach(x => (x.on = false))
  activeTime.value = 0
}
const confirm = () => uni.navigateBack()
</script>

<style scoped>
.filter-page { position: fixed; inset: 0; z-index: 200; }
.overlay { position: absolute; inset: 0; background: rgba(15,20,25,.45); backdrop-filter: blur(4px); }
.sheet { position: absolute; bottom: 0; left: 0; right: 0; margin: 0 auto; max-width: 480px; background: #FFF; border-radius: 20px 20px 0 0; box-shadow: 0 -12px 32px rgba(0,0,0,.12); display: flex; flex-direction: column; max-height: 88vh; }
.sheet-handle { display: flex; justify-content: center; padding: 10px 0 4px; }
.handle-bar { width: 36px; height: 4px; border-radius: 9999px; background: #E4E8EC; }
.sheet-header { display: flex; align-items: center; justify-content: space-between; padding: 8px 20px 14px; }
.sheet-title { font-size: 18px; font-weight: 700; color: #1A202C; font-family: var(--campus-font-title); }
.sheet-reset { font-size: 13px; color: var(--campus-primary); font-weight: 500; }
.sheet-body { flex: 1; overflow-y: auto; padding: 0 20px; }
.sec { padding: 4px 0 18px; }
.sec-title { font-size: 13px; font-weight: 600; color: #6B7685; margin-bottom: 12px; }
.chip-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
.chip { display: flex; align-items: center; justify-content: center; gap: 2px; padding: 10px 8px; border-radius: 10px; border: 1px solid var(--campus-border); font-size: 13px; color: #6B7685; font-weight: 500; }
.chip--on { border-color: rgba(10,186,181,.4); background: rgba(10,186,181,.08); color: var(--campus-primary); }
.colors { display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.color { width: 32px; height: 32px; border-radius: 9999px; border: 2px solid transparent; display: flex; align-items: center; justify-content: center; }
.color--white { border-color: #E4E8EC; }
.color--on { border-color: var(--campus-primary); box-shadow: 0 0 0 2px rgba(10,186,181,.2); }
.color-check { display: flex; align-items: center; justify-content: center; }
.brand-list { display: flex; flex-direction: column; }
.brand { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--campus-neutral-100); }
.brand:last-child { border-bottom: none; }
.brand-name { font-size: 14px; color: #2D3748; font-weight: 500; }
.brand--on .brand-name { color: var(--campus-primary); }
.loc-list { display: flex; flex-direction: column; }
.loc { display: flex; align-items: center; gap: 10px; padding: 10px 0; border-bottom: 1px solid var(--campus-neutral-100); }
.loc:last-child { border-bottom: none; }
.loc-dot { width: 8px; height: 8px; border-radius: 9999px; background: #CDD3D9; flex-shrink: 0; }
.loc--on .loc-dot { background: var(--campus-primary); }
.loc-name { font-size: 14px; color: #2D3748; }
.loc--on .loc-name { color: var(--campus-primary); font-weight: 600; }
.radio-list { display: flex; flex-direction: column; }
.radio { display: flex; align-items: center; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid var(--campus-neutral-100); }
.radio:last-child { border-bottom: none; }
.radio-label { font-size: 14px; color: #2D3748; }
.radio-circle { width: 20px; height: 20px; border-radius: 9999px; border: 2px solid var(--campus-border); display: flex; align-items: center; justify-content: center; }
.radio-circle--on { border-color: var(--campus-primary); }
.radio-dot { width: 10px; height: 10px; border-radius: 9999px; background: var(--campus-primary); }
.sheet-footer { display: flex; gap: 10px; padding: 12px 20px; border-top: 1px solid var(--campus-neutral-100); background: #FFF; }
.btn-secondary { padding: 14px 20px; border-radius: 12px; background: var(--campus-neutral-100); color: #6B7685; font-size: 15px; font-weight: 500; min-height: 52px; }
.btn-primary { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 14px; border-radius: 12px; background: var(--grad-primary); color: #FFF; font-size: 16px; font-weight: 600; min-height: 52px; box-shadow: 0 8px 20px rgba(10,186,181,.28); }
.active-badge { display: inline-flex; align-items: center; justify-content: center; min-width: 20px; height: 20px; padding: 0 6px; border-radius: 9999px; background: rgba(255,255,255,.25); font-size: 12px; font-weight: 700; }
button { border: none; background: none; -webkit-appearance: none; }
</style>
