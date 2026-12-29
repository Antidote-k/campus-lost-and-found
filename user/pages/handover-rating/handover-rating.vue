<template>
  <view class="page">
    <app-header :title="'评价' + partnerRoleLabel + partnerName" />

    <!-- 内容区 -->
    <view class="content">

      <!-- 物品信息卡片 -->
      <view class="item-card">
        <view class="item-icon-wrap">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/></svg>
        </view>
        <view class="item-info">
          <text class="item-name">{{ itemName }}</text>
          <text class="item-desc">你作为{{ myRoleLabel }}，与{{ partnerRoleLabel }}{{ partnerName }}的交接已完成</text>
        </view>
      </view>

      <!-- 双向提示 -->
      <view class="bi-direction-tip">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2"><path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/></svg>
        <text>双方可互相评价，对方也会收到评价邀请</text>
      </view>

      <!-- 星级评分 -->
      <view class="section">
        <text class="section-label">给这次交接打个分吧</text>
        <view class="stars">
          <view
            v-for="n in 5"
            :key="n"
            class="star"
            @tap="setScore(n)"
          >
            <svg
              width="40" height="40" viewBox="0 0 24 24"
              :fill="n <= score ? '#ECC94B' : 'none'"
              :stroke="n <= score ? '#ECC94B' : '#D1D5DB'"
              stroke-width="1.5"
            ><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </view>
        </view>
        <text class="score-text">{{ scoreText }}</text>
      </view>

      <!-- 正面标签 -->
      <view class="section">
        <text class="section-label">值得称赞（可多选）</text>
        <view class="tags">
          <view
            v-for="tag in goodTags"
            :key="tag.id"
            :class="['tag', 'tag--good', { 'tag--active': selectedTags.includes(tag.id) }]"
            @tap="toggleTag(tag.id)"
          >
            <svg v-if="selectedTags.includes(tag.id)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            <text>{{ tag.label }}</text>
          </view>
        </view>
      </view>

      <!-- 负面标签（后台信用管理用） -->
      <view class="section">
        <view class="label-row">
          <text class="section-label section-label--warn">需要留意（可多选）</text>
          <text class="warn-hint">用于信用管理</text>
        </view>
        <view class="tags">
          <view
            v-for="tag in badTags"
            :key="tag.id"
            :class="['tag', 'tag--bad', { 'tag--active': selectedTags.includes(tag.id) }]"
            @tap="toggleTag(tag.id)"
          >
            <svg v-if="selectedTags.includes(tag.id)" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#EF4444" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>
            <text>{{ tag.label }}</text>
          </view>
        </view>
      </view>

      <!-- 文字评价 -->
      <view class="section">
        <view class="label-row">
          <text class="section-label">再说两句（选填）</text>
          <text class="char-count">{{ comment.length }}/200</text>
        </view>
        <view class="textarea-wrap">
          <textarea
            class="comment-input"
            v-model="comment"
            placeholder="说说这次交接的感受吧，让更多同学看到～"
            :maxlength="200"
            auto-height
          />
        </view>
      </view>

      <!-- 公开透明说明 -->
      <view class="visibility-note">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></svg>
        <text>评价对所有同学公开可见，帮助大家建立信任。多次获得低分评价的同学将被系统提醒。</text>
      </view>

      <!-- 提交按钮 -->
      <view class="submit-area">
        <button class="btn-submit" @tap="handleSubmit">提交评价</button>
        <text class="skip-link" @tap="handleSkip">跳过，以后再评</text>
      </view>

    </view>

  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { submitRating } from '../../api/handover'

// ---------- 数据 ----------
const itemName = ref('')

// 双向互评参数（由交接详情页跳转时传入）
const myRole = ref('finder')          // finder=拾取人 / owner=失主（我方角色）
const partnerName = ref('张**')
const partnerRole = ref('owner')      // 被评价方角色
const myRoleLabel = ref('拾取人')
const partnerRoleLabel = ref('失主')

const handoverId = ref('')

onLoad((q) => {
  if (q?.id) handoverId.value = q.id
  if (q?.itemName) itemName.value = decodeURIComponent(q.itemName)
  if (q?.partnerName) partnerName.value = decodeURIComponent(q.partnerName)
  if (q?.myRole) {
    myRole.value = q.myRole
    myRoleLabel.value = q.myRole === 'owner' ? '失主' : '拾取人'
  }
  if (q?.partnerRole) {
    partnerRole.value = q.partnerRole
    partnerRoleLabel.value = q.partnerRole === 'owner' ? '失主' : '拾取人'
  }
})

// 评分
const score = ref(0)
const scoreMap = {
  1: '1.0 分 · 很不满意',
  2: '2.0 分 · 需要改进',
  3: '3.0 分 · 中规中矩',
  4: '4.0 分 · 体验不错',
  5: '5.0 分 · 非常满意'
}
const scoreText = ref('请打分')

// 正面词条
const goodTags = ref([
  { id: 'g1', label: '交接顺利' },
  { id: 'g2', label: '同学很友善' },
  { id: 'g3', label: '回复消息快' },
  { id: 'g4', label: '守时守信' },
  { id: 'g5', label: '物品完好' }
])
// 负面词条（后台信用管理：命中即扣分，连续命中触发警告）
const badTags = ref([
  { id: 'b1', label: '爽约未到场' },
  { id: 'b2', label: '沟通不礼貌' },
  { id: 'b3', label: '物品有损/不符' },
  { id: 'b4', label: '提供虚假信息' },
  { id: 'b5', label: '迟迟不回复' }
])
const selectedTags = ref([])

const comment = ref('')

// ---------- 方法 ----------
function setScore(n) {
  score.value = n
  scoreText.value = scoreMap[n]
}

function toggleTag(id) {
  const idx = selectedTags.value.indexOf(id)
  if (idx >= 0) {
    selectedTags.value.splice(idx, 1)
  } else {
    selectedTags.value.push(id)
  }
}

function goBack() {
  uni.navigateBack()
}

function handleSubmit() {
  if (score.value === 0) {
    uni.showToast({ title: '请先打分', icon: 'none' })
    return
  }

  // 提交的评分方向 + 正负词条，供后端做信用管理
  const payload = {
    handoverId: handoverId.value,      // 由交接详情页跳转时传入
    raterRole: myRole.value,           // 评价方角色 finder/owner
    rateeRole: partnerRole.value,      // 被评价方角色
    rateeName: partnerName.value,
    score: score.value,
    goodTags: selectedTags.value.filter(id => id.startsWith('g')),
    badTags: selectedTags.value.filter(id => id.startsWith('b')),
    comment: comment.value,
    isPublic: true                     // 评分公开可见
  }

  uni.showLoading({ title: '提交中' })
  submitRating(payload).then(({ code }) => {
    uni.hideLoading()
    if (code !== 0) {
      uni.showToast({ title: '提交失败，请重试', icon: 'none' })
      return
    }
    uni.showToast({ title: '评价已提交，感谢！', icon: 'success' })
    uni.redirectTo({ url: '/pages/handover-thanks/handover-thanks' })
  }).catch(() => {
    uni.hideLoading()
    uni.showToast({ title: '网络异常，请重试', icon: 'none' })
  })
}

function handleSkip() {
  uni.navigateBack()
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #F7F9FA;
}

/* 导航栏 */
.nav-bar {
  position: fixed;
  top: 0; left: 0; right: 0;
  max-width: 430px;
  margin: 0 auto;
  background: #FFF;
  z-index: 100;
  padding: 16px 20px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid #E4E8EC;
}
.nav-back {
  width: 36px; height: 36px;
  border-radius: 50%;
  background: #F7F9FA;
  display: flex; align-items: center; justify-content: center;
}
.nav-title {
  flex: 1; text-align: center;
  font-size: 17px; font-weight: 600; color: #1A202C;
}

/* 内容区 */
.content {
  padding-top: 60px;
  padding-bottom: 40px;
}

/* 物品信息卡片 */
.item-card {
  margin: 20px 20px 16px;
  display: flex;
  align-items: center;
  gap: 14px;
}
.item-icon-wrap {
  width: 56px; height: 56px;
  border-radius: 12px;
  background: #E6F7F6;
  display: flex; align-items: center; justify-content: center;
  flex-shrink: 0;
}
.item-info {
  flex: 1;
}
.item-name {
  font-size: 17px; font-weight: 600; color: #1A202C;
  display: block;
}
.item-desc {
  font-size: 13px; color: #6B7685;
  margin-top: 4px; display: block;
}

/* 双向提示条 */
.bi-direction-tip {
  margin: 0 20px 22px;
  display: flex;
  align-items: center;
  gap: 6px;
  background: #E6F7F6;
  border-radius: 10px;
  padding: 10px 12px;
}
.bi-direction-tip text {
  font-size: 12px;
  color: var(--campus-primary);
  line-height: 1.4;
}

/* 区块通用 */
.section {
  padding: 0 20px;
  margin-bottom: 28px;
}
.section-label {
  font-size: 15px; font-weight: 600; color: #1A202C;
  display: block; margin-bottom: 14px;
}
.section-label--warn {
  color: #EF4444;
}
.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.warn-hint {
  font-size: 11px;
  color: #EF4444;
  background: rgba(239,68,68,.08);
  padding: 2px 8px;
  border-radius: 6px;
}
.char-count {
  font-size: 12px; color: #D1D5DB;
}

/* 星级评分 */
.stars {
  display: flex;
  justify-content: center;
  gap: 10px;
}
.star {
  padding: 4px;
}
.score-text {
  display: block;
  text-align: center;
  margin-top: 8px;
  font-size: 13px;
  color: #ECC94B;
  font-weight: 500;
}

/* 标签 */
.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.tag {
  padding: 10px 18px;
  border-radius: 20px;
  background: #FFF;
  border: 1.5px solid #E4E8EC;
  font-size: 13px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 150ms ease;
}
.tag--good { color: #6B7685; }
.tag--good.tag--active {
  background: #E6F7F6;
  border-color: var(--campus-primary);
  color: var(--campus-primary);
}
.tag--bad { color: #9AA3AE; }
.tag--bad.tag--active {
  background: rgba(239,68,68,.08);
  border-color: #EF4444;
  color: #EF4444;
}
.tag:active { transform: scale(0.96); }

/* 文字评价 */
.textarea-wrap {
  background: #FFF;
  border: 1.5px solid #E4E8EC;
  border-radius: 14px;
  padding: 16px;
}
.comment-input {
  width: 100%;
  min-height: 120px;
  font-size: 14px;
  color: #1A202C;
  line-height: 1.6;
  border: none;
  background: transparent;
}
.comment-input::placeholder { color: #D1D5DB; }

/* 公开说明 */
.visibility-note {
  margin: 0 20px 24px;
  display: flex;
  align-items: flex-start;
  gap: 6px;
}
.visibility-note text {
  font-size: 12px;
  color: #9AA3AE;
  line-height: 1.5;
}

/* 提交区域 */
.submit-area {
  padding: 0 20px;
}
.btn-submit {
  width: 100%;
  text-align: center;
  background: var(--campus-primary);
  color: #FFF;
  border: none;
  border-radius: 12px;
  padding: 15px;
  font-size: 16px;
  font-weight: 600;
}
.btn-submit:active { opacity: 0.88; }
.skip-link {
  display: block;
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #6B7685;
}
</style>
