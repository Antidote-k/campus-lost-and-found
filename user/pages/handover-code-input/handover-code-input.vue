<template>
  <view class="page-shell hci-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="输入交接码" />

    <view class="content">
      <view class="banner">
        <text class="banner__tag">闭环二 · 交接验证</text>
        <text class="banner__desc">请输入拾取人提供的 4 位交接码以完成物品领取</text>
      </view>

      <view class="code-row">
        <view class="code-box" v-for="(c, i) in code" :key="i" :class="{ filled: c, active: i === activeIdx }">{{ c }}</view>
      </view>

      <view class="soft-card summary">
        <view class="summary__head">
          <view class="summary__thumb">🪪</view>
          <view class="summary__id">
            <text class="summary__name">{{ itemName || '未命名物品' }}</text>
            <text class="summary__meta">图书馆 B 栋拾取 · 拾取人：张**</text>
          </view>
        </view>
      </view>

      <view class="keypad">
        <view class="key" v-for="n in [1,2,3,4,5,6,7,8,9]" :key="n" @tap="press(n)">{{ n }}</view>
        <view class="key key--empty"></view>
        <view class="key" @tap="press(0)">0</view>
        <view class="key key--del" @tap="del">⌫</view>
      </view>

      <button class="btn-gradient confirm" @tap="confirm">确认交接码</button>

      <view class="secure">
        <text class="secure__icon">🔒</text>
        <text class="secure__text">交接码验证通过后将自动通知拾取人</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
const code = ref(['', '', '', ''])
const codeStr = computed(() => code.value.join(''))
const activeIdx = computed(() => code.value.findIndex(c => c === ''))

function press(n) {
  const i = code.value.findIndex(c => c === '')
  if (i > -1) code.value[i] = String(n)
}
function del() {
  for (let i = code.value.length - 1; i >= 0; i--) {
    if (code.value[i] !== '') { code.value[i] = ''; break }
  }
}
function confirm() {
  if (codeStr.value.length < 4) {
    uni.showToast({ title: '请输入完整交接码', icon: 'none' })
    return
  }
  uni.showLoading({ title: '验证中', mask: true })
  // 模拟网络验证：实际应调用后端 verifyCode API
  setTimeout(() => {
    uni.hideLoading()
    const inputCode = codeStr.value
    // 仅允许数字验证码（任意4位简单演示；生产环境需替换为真实 API 调用）
    if (/^\d{4}$/.test(inputCode)) {
      uni.showToast({ title: '验证成功', icon: 'success' })
      setTimeout(() => uni.redirectTo({ url: '/pages/item-claimed/item-claimed?name=' + encodeURIComponent(itemName.value || '未命名物品') }), 600)
    } else {
      uni.showToast({ title: '交接码不正确，请重新输入', icon: 'none' })
      code.value = ['', '', '', '']
    }
  }, 800)
}

// 接收上游传入的物品名
import { onLoad } from '@dcloudio/uni-app'
const itemName = ref('')
onLoad((q) => {
  itemName.value = (q && q.item) || ''
  if (!itemName.value) itemName.value = '未命名物品'
})
</script>

<style scoped>
.hci-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 8px 16px 40px; display: flex; flex-direction: column; align-items: center; }

.banner {
  width: 100%; display: flex; align-items: center; gap: 12px;
  background: rgba(10,186,181,0.08); border-radius: 14px;
  padding: 14px 18px; margin: 16px 0 26px;
}
.banner__tag {
  flex-shrink: 0; background: var(--grad-primary); color: #fff;
  font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 6px;
}
.banner__desc { font-size: 13px; color: #4A7A78; line-height: 1.5; }

.code-row { display: flex; gap: 14px; margin-bottom: 26px; }
.code-box {
  width: 64px; height: 78px; border-radius: 16px;
  background: #fff; border: 2px solid var(--campus-primary);
  display: flex; align-items: center; justify-content: center;
  font-size: 36px; font-weight: 800; color: var(--campus-primary);
  box-shadow: var(--sh-soft);
}
.code-box.active {
  border-style: dashed; border-color: var(--hairline); color: var(--campus-foreground);
  position: relative;
}
.code-box.active::after {
  content: ''; position: absolute; right: 16px;
  width: 2px; height: 34px; background: var(--campus-primary);
  border-radius: 1px; animation: blink 1s infinite;
}
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }

.summary { width: 100%; padding: 16px 18px; margin-bottom: 26px; }
.summary__head { display: flex; align-items: center; gap: 14px; }
.summary__thumb {
  width: 48px; height: 48px; border-radius: 12px;
  background: rgba(10,186,181,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 24px; flex-shrink: 0;
}
.summary__id { display: flex; flex-direction: column; }
.summary__name { font-size: 16px; font-weight: 700; color: var(--campus-foreground); }
.summary__meta { font-size: 13px; color: #6B7685; margin-top: 4px; }

.keypad { width: 300px; display: flex; flex-wrap: wrap; gap: 14px; justify-content: center; margin-bottom: 26px; }
.key {
  width: 60px; height: 60px; border-radius: 14px;
  background: #fff; border: 1px solid var(--hairline);
  display: flex; align-items: center; justify-content: center;
  font-size: 22px; font-weight: 500; color: var(--campus-foreground);
  box-shadow: var(--sh-soft);
}
.key:active { transform: scale(0.96); }
.key--empty { background: transparent; border: none; box-shadow: none; }
.key--del { color: #6B7685; font-size: 24px; }

.confirm { width: 100%; height: 52px; font-size: 16px; border-radius: 16px; }

.secure { display: flex; align-items: center; justify-content: center; gap: 6px; margin-top: 18px; }
.secure__icon { font-size: 14px; }
.secure__text { font-size: 12px; color: #9AA3AE; }
</style>
