<template>
  <view class="page-shell reg-root">
    <view class="ambient ambient--teal"></view>
    <view class="ambient ambient--mint"></view>

    <app-header title="注册账号" />

    <view class="content">
      <view class="form-card soft-card">
        <view class="field">
          <text class="field-label">📱 手机号</text>
          <view class="field-wrap">
            <input class="field-input" type="tel" maxlength="11" placeholder="请输入手机号" v-model="phone" />
          </view>
        </view>

        <view class="field">
          <text class="field-label">🔢 验证码</text>
          <view class="field-wrap field-wrap--code">
            <input class="field-input" type="text" maxlength="6" placeholder="请输入验证码" v-model="code" />
            <view class="code-btn" :class="{ disabled: counting }" @tap="sendCode">{{ codeText }}</view>
          </view>
        </view>

        <view class="field">
          <text class="field-label">👤 用户名</text>
          <view class="field-wrap">
            <input class="field-input" type="text" maxlength="20" placeholder="留空则自动生成" v-model="username" />
          </view>
        </view>

        <view class="field">
          <text class="field-label">💬 昵称</text>
          <view class="field-wrap">
            <input class="field-input" type="text" maxlength="20" placeholder="给自己取个名字吧" v-model="nickname" />
          </view>
        </view>

        <view class="field">
          <text class="field-label">🏫 学校</text>
          <app-picker v-model="school" :options="schoolOptions" placeholder="请选择你的学校" />
        </view>

        <view class="field">
          <text class="field-label">🪪 学号</text>
          <view class="field-wrap">
            <input class="field-input" type="text" maxlength="20" placeholder="请输入学号" v-model="studentId" />
          </view>
        </view>

        <view class="agreement" @tap="agreed = !agreed">
          <view class="checkbox" :class="{ checked: agreed }">
            <svg v-if="agreed" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
          </view>
          <text class="agreement-text">我已阅读并同意 <text class="link">《用户服务协议》</text> 和 <text class="link">《隐私政策》</text></text>
        </view>

        <button class="btn-gradient submit-btn" @tap="onSubmit">注册</button>
      </view>

      <view class="login-link">已有账号？<text class="link" @tap="goLogin">去登录</text></view>
    </view>
  </view>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import AppPicker from '../../components/app-picker.vue'
import { sendSmsCode, register } from '../../api/auth'
import { userStore } from '../../store/user'

const phone = ref('')
const code = ref('')
const username = ref('')
const nickname = ref('')
const school = ref('')
const studentId = ref('')
const agreed = ref(false)
const counting = ref(false)
const codeText = ref('获取验证码')

const schoolOptions = [
  '清华大学', '北京大学', '复旦大学', '上海交通大学', '浙江大学',
  '南京大学', '武汉大学', '华中科技大学', '中山大学', '其他'
]

let timer = null
const sendCode = async () => {
  if (counting.value) return
  if (!/^1\d{10}$/.test(phone.value)) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' })
    return
  }
  try {
    await sendSmsCode(phone.value)
  } catch (e) {
    console.error('[register] sendSmsCode failed:', e)
    uni.showToast({ title: '验证码发送失败', icon: 'none' })
    return
  }
  counting.value = true
  let n = 60
  codeText.value = n + 's 后重发'
  timer = setInterval(() => {
    n -= 1
    codeText.value = n + 's 后重发'
    if (n <= 0) {
      clearInterval(timer)
      counting.value = false
      codeText.value = '获取验证码'
    }
  }, 1000)
  uni.showToast({ title: '验证码已发送', icon: 'none' })
}

const onSubmit = async () => {
  if (!phone.value || !code.value || !nickname.value || !school.value || !studentId.value) {
    uni.showToast({ title: '请填写完整信息', icon: 'none' })
    return
  }
  if (!agreed.value) {
    uni.showToast({ title: '请先同意协议', icon: 'none' })
    return
  }
  try {
    const res = await register({
      phone: phone.value,
      code: code.value,
      username: username.value || 'u_' + phone.value.slice(-8),  // 用户未填写时自动基于手机号末8位生成
      nickname: nickname.value,
      school: school.value,
      studentId: studentId.value
    })
    if (res.code === 0) {
      userStore.setAuth(res.data)
      uni.showToast({ title: '注册成功', icon: 'success' })
      setTimeout(() => uni.switchTab({ url: '/pages/home/home' }), 800)
    } else {
      uni.showToast({ title: res.message || '注册失败', icon: 'none' })
    }
  } catch (e) {
    console.error('[register] register failed:', e)
    uni.showToast({ title: '注册失败，请稍后重试', icon: 'none' })
  }
}

const goLogin = () => uni.redirectTo({ url: '/pages/login/login' })

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
.reg-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 4px 14px 40px; }

.form-card { padding: 22px 18px; }
.field { margin-bottom: 16px; }
.field-label { display: block; font-size: 13px; font-weight: 600; color: #2D3748; margin-bottom: 8px; }
.field-wrap {
  display: flex; align-items: center;
  border: 1px solid var(--campus-border);
  border-radius: 12px; background: #FFF; overflow: hidden;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.field-wrap:focus-within { border-color: var(--campus-primary); box-shadow: 0 0 0 3px rgba(10,186,181,.10); }
.field-input {
  flex: 1; min-width: 0; border: none; outline: none; background: transparent;
  padding: 13px 16px; font-size: 15px; color: var(--campus-foreground);
}
.field-input::placeholder { color: #9AA3AE; }
.code-btn {
  flex-shrink: 0; padding: 8px 14px; margin: 6px;
  font-size: 13px; font-weight: 600; color: var(--campus-primary);
  background: rgba(10,186,181,.10); border-radius: 8px;
}
.code-btn.disabled { color: #9AA3AE; background: #F0F3F5; }

.agreement { display: flex; align-items: flex-start; gap: 8px; margin: 4px 0 18px; }
.checkbox {
  width: 18px; height: 18px; border-radius: 6px; border: 1.5px solid var(--campus-border);
  background: #FFF; display: flex; align-items: center; justify-content: center;
  flex-shrink: 0; margin-top: 1px;
}
.checkbox svg { width: 12px; height: 12px; }
.checkbox.checked { background: var(--campus-primary); border-color: var(--campus-primary); }
.agreement-text { font-size: 11px; color: #6B7685; line-height: 1.5; }

.submit-btn { width: 100%; padding: 14px; border-radius: 12px; font-size: 16px; min-height: 50px; }
.login-link { text-align: center; margin-top: 20px; font-size: 13px; color: #6B7685; }
.link { color: var(--campus-primary); font-weight: 600; }
</style>
