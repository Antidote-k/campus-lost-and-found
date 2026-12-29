<template>
  <view class="page-shell hf-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="帮助与反馈" />

    <view class="content">
      <!-- 常见问题 -->
      <view class="sec-title">常见问题</view>
      <view class="faq-card">
        <view
          v-for="(item, idx) in faqs"
          :key="idx"
          class="faq-item"
          :class="{ 'faq-item--open': open === idx }"
          @tap="toggle(idx)"
        >
          <view class="faq-q">
            <text class="faq-q__text">{{ item.q }}</text>
            <svg
              class="faq-q__chev"
              width="16" height="16"
              viewBox="0 0 24 24" fill="none"
              stroke="var(--campus-primary)" stroke-width="2"
            ><path d="M6 9l6 6 6-6"/></svg>
          </view>
          <view v-if="open === idx" class="faq-a">
            <text class="faq-a__text">{{ item.a }}</text>
          </view>
        </view>
      </view>

      <!-- 联系我们 -->
      <view class="sec-title">联系我们</view>
      <view class="contact-card">
        <view class="contact-row" @tap="copyEmail">
          <view class="contact-row__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
          </view>
          <view class="contact-row__body">
            <text class="contact-row__title">邮箱</text>
            <text class="contact-row__sub">support@campus-lostfound.com</text>
          </view>
          <text class="contact-row__copy">复制</text>
        </view>
        <view class="contact-row contact-row--last" @tap="toast('已唤起在线客服')">
          <view class="contact-row__icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
          </view>
          <view class="contact-row__body">
            <text class="contact-row__title">在线客服</text>
            <text class="contact-row__sub">工作日 9:00 - 21:00</text>
          </view>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="2"><path d="M9 18l6-6-6-6"/></svg>
        </view>
      </view>

      <!-- 意见反馈 -->
      <view class="sec-title">意见反馈</view>
      <view class="feedback-card">
        <textarea
          class="feedback-input"
          v-model="content"
          placeholder="请描述你遇到的问题或建议..."
          placeholder-class="feedback-input__ph"
          maxlength="500"
        />
        <text class="feedback-count">{{ content.length }}/500</text>
      </view>

      <button class="btn-gradient submit-btn" @tap="submit">提交反馈</button>

      <!-- 版本号 -->
      <view class="version">
        <text class="version__text">校园AI失物招领 v1.2.0</text>
      </view>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'

const open = ref(-1)
const content = ref('')

const faqs = ref([
  {
    q: '如何登记丢失物品？',
    a: '点击底部"上传"按钮，选择"我丢了东西"，拍照或从相册选择物品照片，填写物品描述和丢失地点即可完成登记。AI 会自动分析并开始匹配。'
  },
  {
    q: '会员和免费用户有什么区别？',
    a: '会员可享受 AI 智能监控（自动匹配）、查看匹配详情、优先展示等权益。免费用户需手动搜索，且部分功能受限。详细权益可在会员中心查看。'
  },
  {
    q: '匹配成功后如何取回物品？',
    a: '匹配成功后，双方需通过问卷验证确认物品归属。确认后系统生成交接码，双方在线下见面时通过交接码完成物品归还。'
  }
])

function toggle (idx) {
  open.value = open.value === idx ? -1 : idx
}

function copyEmail () {
  uni.setClipboardData({
    data: 'support@campus-lostfound.com',
    success: () => uni.showToast({ title: '邮箱已复制', icon: 'none' })
  })
}

const submitting = ref(false)
function submit () {
  if (!content.value.trim()) {
    uni.showToast({ title: '请先填写反馈内容', icon: 'none' })
    return
  }
  if (submitting.value) return
  submitting.value = true
  uni.showLoading({ title: '提交中' })
  // Mock：模拟异步提交（真后端接入后替换为 feedback API）
  setTimeout(() => {
    uni.hideLoading()
    submitting.value = false
    uni.showToast({ title: '感谢你的反馈', icon: 'success' })
    content.value = ''
  }, 600)
}

function toast (msg) {
  uni.showToast({ title: msg, icon: 'none' })
}
</script>

<style scoped>
.hf-root { background: var(--campus-bg, #F2F5F7); }

.content { position: relative; z-index: 1; padding: 8px 16px 0; }

.sec-title { font-size: 14px; font-weight: 700; color: var(--campus-text-1, #1A202C); margin: 18px 4px 12px; }

/* FAQ */
.faq-card { background: #FFF; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, .04); }
.faq-item { border-bottom: 1px solid var(--hairline, #F0F3F5); }
.faq-item:last-child { border-bottom: none; }
.faq-q { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px; }
.faq-q__text { font-size: 14px; font-weight: 500; color: var(--campus-text-1, #1A202C); }
.faq-q__chev { flex-shrink: 0; transition: transform .25s ease; }
.faq-item--open .faq-q__chev { transform: rotate(180deg); }
.faq-a { padding: 0 16px 14px; }
.faq-a__text { font-size: 13px; color: var(--campus-text-3, #6B7685); line-height: 1.6; }

/* 联系我们 */
.contact-card { background: #FFF; border-radius: 14px; overflow: hidden; box-shadow: 0 1px 3px rgba(0, 0, 0, .04); }
.contact-row { display: flex; align-items: center; padding: 14px 16px; border-bottom: 1px solid var(--hairline, #F0F3F5); }
.contact-row--last { border-bottom: none; }
.contact-row__icon { width: 36px; height: 36px; border-radius: 10px; background: rgba(10, 186, 181, .1); display: flex; align-items: center; justify-content: center; margin-right: 12px; flex-shrink: 0; }
.contact-row__body { flex: 1; }
.contact-row__title { display: block; font-size: 14px; color: var(--campus-text-1, #1A202C); }
.contact-row__sub { display: block; font-size: 13px; color: var(--campus-text-3, #6B7685); margin-top: 2px; }
.contact-row__copy { font-size: 13px; color: var(--campus-primary); font-weight: 500; }

/* 反馈框 */
.feedback-card { background: #FFF; border-radius: 14px; padding: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, .04); position: relative; }
.feedback-input { width: 100%; min-height: 120px; padding: 6px; font-size: 14px; color: var(--campus-text-1, #1A202C); line-height: 1.6; box-sizing: border-box; background: #F7F9FA; border: 1px solid var(--hairline, #E4E8EC); border-radius: 10px; }
.feedback-input__ph { color: #9AA3AE; }
.feedback-count { position: absolute; right: 18px; bottom: 18px; font-size: 11px; color: #9AA3AE; }

.submit-btn { margin: 20px 0 0; }
.version { text-align: center; margin-top: 28px; }
.version__text { font-size: 12px; color: #CDD3D9; }
.bottom-space { height: 24px; }
</style>
