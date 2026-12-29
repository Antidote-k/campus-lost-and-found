<template>
  <view class="page-shell fp-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="忘记密码" />

    <view class="content">
      <!-- 步骤指示器 -->
      <view class="steps">
        <view class="step" :class="{ 'step--active': step >= 1, 'step--done': step > 1 }">
          <view class="step__num">{{ step > 1 ? '✓' : '1' }}</view>
          <text class="step__label">验证手机</text>
        </view>
        <view class="step-line" :class="{ 'step-line--active': step > 1 }"></view>
        <view class="step" :class="{ 'step--active': step >= 2 }">
          <view class="step__num">2</view>
          <text class="step__label">重置密码</text>
        </view>
      </view>

      <!-- 步骤 1：验证手机 -->
      <view v-if="step === 1" class="form-card">
        <view class="field">
          <text class="field__label">手机号</text>
          <view class="field__input">
            <input
              class="input"
              v-model="phone"
              type="tel"
              placeholder="请输入注册时的手机号"
              maxlength="11"
            />
          </view>
        </view>
        <view class="field">
          <text class="field__label">验证码</text>
          <view class="field__input field__input--code">
            <input
              class="input"
              v-model="code"
              type="text"
              placeholder="请输入验证码"
              maxlength="6"
            />
            <text
              class="code-btn"
              :class="{ 'code-btn--disabled': counting }"
              @tap="sendCode"
            >{{ countText }}</text>
          </view>
        </view>
        <button class="btn-gradient submit-btn" @tap="next">下一步</button>
      </view>

      <!-- 步骤 2：重置密码 -->
      <view v-else class="form-card">
        <view class="field">
          <text class="field__label">新密码</text>
          <view class="field__input">
            <input
              class="input"
              v-model="newPwd"
              :password="!showPwd"
              placeholder="请输入新密码"
            />
            <view class="eye" @tap="showPwd = !showPwd">
              <svg v-if="!showPwd" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="1.6"><path d="M1.5 12S5 5 12 5s10.5 7 10.5 7S19 19 12 19 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="1.6"><path d="M1.5 12S5 5 12 5s10.5 7 10.5 7S19 19 12 19 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/><line x1="3" y1="21" x2="21" y2="3" stroke="var(--campus-primary)" stroke-width="1.6"/></svg>
            </view>
          </view>
          <view class="strength">
            <view class="strength__bars">
              <view
                v-for="i in 4"
                :key="i"
                class="strength__bar"
                :class="barClass(i)"
              ></view>
            </view>
            <text class="strength__text">{{ strengthText }}</text>
          </view>
        </view>
        <view class="field">
          <text class="field__label">确认密码</text>
          <view class="field__input">
            <input
              class="input"
              v-model="confirmPwd"
              :password="!showConfirm"
              placeholder="请再次输入新密码"
            />
            <view class="eye" @tap="showConfirm = !showConfirm">
              <svg v-if="!showConfirm" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="1.6"><path d="M1.5 12S5 5 12 5s10.5 7 10.5 7S19 19 12 19 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/></svg>
              <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--campus-primary)" stroke-width="1.6"><path d="M1.5 12S5 5 12 5s10.5 7 10.5 7S19 19 12 19 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3"/><line x1="3" y1="21" x2="21" y2="3" stroke="var(--campus-primary)" stroke-width="1.6"/></svg>
            </view>
          </view>
        </view>
        <button class="btn-gradient submit-btn" @tap="reset">重置密码</button>
        <view class="hint" @tap="backToLogin">
          <text class="hint__text">想起密码了？<text class="hint__link">返回登录</text></text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref, computed } from 'vue'
import { onUnload } from '@dcloudio/uni-app'
import { sendSmsCode, resetPassword } from '../../api/auth'

const step = ref(1)

/* 步骤 1 */
const phone = ref('')
const code = ref('')
const counting = ref(false)
const countText = ref('获取验证码')
let timer = null

function sendCode () {
  if (counting.value) return
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return
  }
  sendSmsCode(phone.value).catch(() => {
    uni.showToast({ title: '发送失败，请重试', icon: 'none' })
    counting.value = false
    countText.value = '获取验证码'
    if (timer) clearInterval(timer)
  })
  counting.value = true
  let n = 60
  countText.value = n + 's 后重发'
  timer = setInterval(() => {
    n--
    if (n <= 0) {
      clearInterval(timer)
      counting.value = false
      countText.value = '获取验证码'
    } else {
      countText.value = n + 's 后重发'
    }
  }, 1000)
  uni.showToast({ title: '验证码已发送', icon: 'none' })
}

function next () {
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return
  }
  if (!code.value.trim()) {
    uni.showToast({ title: '请输入验证码', icon: 'none' })
    return
  }
  step.value = 2
}

/* 步骤 2 */
const newPwd = ref('')
const confirmPwd = ref('')
const showPwd = ref(false)
const showConfirm = ref(false)

function checkStrength (pwd) {
  if (!pwd) return 0
  let s = 0
  if (pwd.length >= 8) s++
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) s++
  if (/\d/.test(pwd)) s++
  if (/[^A-Za-z0-9]/.test(pwd)) s++
  return Math.min(s, 4)
}
const strength = computed(() => checkStrength(newPwd.value))
const strengthText = computed(() => ['密码强度', '弱', '中', '强', '很强'][strength.value])
function barClass (i) {
  if (i <= strength.value) return ['strength__bar--fill', 'strength__bar--l' + strength.value]
  return ''
}

const resetting = ref(false)
function reset () {
  if (!newPwd.value) {
    uni.showToast({ title: '请输入新密码', icon: 'none' })
    return
  }
  if (newPwd.value !== confirmPwd.value) {
    uni.showToast({ title: '两次密码不一致', icon: 'none' })
    return
  }
  if (resetting.value) return
  resetting.value = true
  uni.showLoading({ title: '提交中' })
  resetPassword({ phone: phone.value, code: code.value, password: newPwd.value }).then(({ code: c, message }) => {
    uni.hideLoading()
    resetting.value = false
    if (c !== 0) {
      uni.showToast({ title: message || '重置失败，请重试', icon: 'none' })
      return
    }
    uni.showToast({ title: '密码已重置', icon: 'success' })
    setTimeout(() => uni.navigateBack(), 600)
  }).catch(() => {
    uni.hideLoading()
    resetting.value = false
    uni.showToast({ title: '网络异常，请重试', icon: 'none' })
  })
}

function backToLogin () {
  uni.navigateBack()
}

onUnload(() => { if (timer) clearInterval(timer) })
</script>

<style scoped>
.fp-root { background: var(--campus-bg, #F2F5F7); }

.content { position: relative; z-index: 1; padding: 20px 16px 0; }

/* 步骤指示器 */
.steps { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 28px; }
.step { display: flex; align-items: center; gap: 8px; font-size: 13px; color: #9AA3AE; font-weight: 500; }
.step--active { color: var(--campus-primary); }
.step__num { width: 24px; height: 24px; border-radius: 9999px; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; border: 1.5px solid #CDD3D9; background: #FFF; color: #9AA3AE; }
.step--active .step__num { background: var(--campus-primary); border-color: var(--campus-primary); color: #FFF; }
.step--done .step__num { background: #22C55E; border-color: #22C55E; color: #FFF; }
.step-line { width: 32px; height: 2px; background: #E4E8EC; border-radius: 1px; }
.step-line--active { background: #22C55E; }

/* 表单卡片 */
.form-card { background: #FFF; border: 1px solid var(--hairline, #E4E8EC); border-radius: 16px; padding: 24px 16px; }

.field { margin-bottom: 20px; }
.field__label { display: block; font-size: 13px; font-weight: 500; color: var(--campus-text-2, #2D3748); margin-bottom: 8px; }
.field__input { display: flex; align-items: center; border: 1px solid var(--hairline, #E4E8EC); border-radius: 12px; background: #FFF; overflow: hidden; transition: border-color .15s ease, box-shadow .15s ease; }
.field__input:focus-within { border-color: var(--campus-primary); box-shadow: 0 0 0 3px rgba(10, 186, 181, .1); }
.input { flex: 1; border: none; padding: 12px 16px; font-size: 15px; color: var(--campus-text-1, #1A202C); background: transparent; outline: none; min-width: 0; }
.input::placeholder { color: #9AA3AE; }

.field__input--code .input { border-right: 1px solid var(--hairline, #E4E8EC); }
.code-btn { flex-shrink: 0; padding: 0 16px; font-size: 13px; font-weight: 500; color: var(--campus-primary); background: rgba(10, 186, 181, .1); align-self: stretch; display: flex; align-items: center; }
.code-btn--disabled { color: #9AA3AE; background: #F0F3F5; }

.eye { padding: 0 16px; flex-shrink: 0; display: flex; align-items: center; cursor: pointer; }

/* 密码强度 */
.strength { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
.strength__bars { display: flex; gap: 4px; flex: 1; }
.strength__bar { height: 4px; flex: 1; border-radius: 2px; background: #E4E8EC; transition: background-color .15s ease; }
.strength__bar--fill.strength__bar--l1 { background: #EF4444; }
.strength__bar--fill.strength__bar--l2 { background: #F59E0B; }
.strength__bar--fill.strength__bar--l3 { background: #22C55E; }
.strength__bar--fill.strength__bar--l4 { background: #22C55E; }
.strength__text { font-size: 11px; color: #9AA3AE; flex-shrink: 0; }

.submit-btn { width: 100%; margin-top: 8px; }

.hint { margin-top: 16px; text-align: center; }
.hint__text { font-size: 13px; color: #9AA3AE; }
.hint__link { color: var(--campus-primary); font-weight: 500; }
</style>
