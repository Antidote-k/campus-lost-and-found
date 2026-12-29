<template>
  <view class="login-page">

    <!-- 背景装饰：校园建筑剪影 -->
    <view class="login-bg-decoration">
      <svg viewBox="0 0 200 200" fill="var(--campus-primary)" xmlns="http://www.w3.org/2000/svg">
        <!-- 教学楼轮廓 -->
        <rect x="20" y="80" width="50" height="90" rx="2"/>
        <rect x="75" y="60" width="40" height="110" rx="2"/>
        <rect x="120" y="75" width="55" height="95" rx="2"/>
        <!-- 钟楼 -->
        <rect x="42" y="40" width="10" height="40"/>
        <polygon points="37,40 47,40 47,25 42,18 37,25"/>
        <!-- 窗户 -->
        <rect x="28" y="92" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="52" y="92" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="28" y="115" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="52" y="115" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="82" y="72" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="98" y="72" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="82" y="95" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="98" y="95" width="8" height="10" rx="1" fill="#F7F9FA"/>
        <rect x="128" y="85" width="10" height="12" rx="1" fill="#F7F9FA"/>
        <rect x="150" y="85" width="10" height="12" rx="1" fill="#F7F9FA"/>
        <rect x="128" y="112" width="10" height="12" rx="1" fill="#F7F9FA"/>
        <rect x="150" y="112" width="10" height="12" rx="1" fill="#F7F9FA"/>
        <!-- 大门 -->
        <rect x="35" y="145" width="18" height="25" rx="2" fill="#F7F9FA"/>
        <rect x="88" y="135" width="14" height="35" rx="2" fill="#F7F9FA"/>
        <rect x="140" y="140" width="16" height="30" rx="2" fill="#F7F9FA"/>
        <!-- 树 -->
        <circle cx="10" cy="155" r="12"/>
        <rect x="8" y="155" width="4" height="15" rx="1"/>
      </svg>
    </view>

    <!-- 头部 -->
    <view class="login-header">
      <view class="login-logo">
        <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
          <polygon points="24,10 6,20 24,30 42,20" fill="var(--campus-primary)" opacity="0.9"/>
          <line x1="24" y1="30" x2="24" y2="35" stroke="var(--campus-primary)" stroke-width="2" stroke-linecap="round"/>
          <circle cx="24" cy="37" r="1.5" fill="var(--campus-primary)"/>
          <path d="M10,22 L10,27 C10,28 17,33 24,33 C31,33 38,28 38,27 L38,22" stroke="var(--campus-primary)" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          <line x1="36" y1="36" x2="44" y2="44" stroke="var(--campus-primary)" stroke-width="2.5" stroke-linecap="round"/>
          <circle cx="33" cy="33" r="6" stroke="var(--campus-primary)" stroke-width="2" fill="rgba(10,186,181,.1)"/>
        </svg>
      </view>
      <text class="login-title">欢迎回来</text>
      <text class="login-subtitle">登录以继续使用寻物AI</text>
    </view>

    <!-- 登录方式 Tab -->
    <view class="login-tabs">
      <text
        :class="['login-tab', activeTab === 'code' && 'login-tab-active']"
        @tap="activeTab = 'code'"
      >验证码登录</text>
      <text
        :class="['login-tab', activeTab === 'password' && 'login-tab-active']"
        @tap="activeTab = 'password'"
      >密码登录</text>
    </view>

    <!-- 表单卡片 -->
    <view class="login-form-card">

      <!-- 手机号（共用） -->
      <view class="login-field">
        <text class="login-field-label">手机号</text>
        <view class="login-field-input">
          <view class="login-field-prefix">
            <svg viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7.5" stroke="currentColor" stroke-width="1.2"/><line x1="2" y1="6" x2="16" y2="6" stroke="currentColor" stroke-width="0.6"/><line x1="6" y1="2" x2="6" y2="16" stroke="currentColor" stroke-width="0.6"/></svg>
            <text>+86</text>
          </view>
          <input
            class="field-input-inner"
            v-model="form.phone"
            placeholder="请输入手机号"
            type="number"
            maxlength="11"
          />
        </view>
      </view>

      <!-- 验证码模式 -->
      <template v-if="activeTab === 'code'">
        <view class="login-field">
          <text class="login-field-label">验证码</text>
          <view class="login-code-row">
            <view class="code-icon">
              <svg viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="12" rx="2" stroke="currentColor" stroke-width="1.4"/><circle cx="9" cy="9" r="2.5" stroke="currentColor" stroke-width="1.2"/><polyline points="6,12 5,14 13,14 12,12" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </view>
            <input
              class="code-input-inner"
              v-model="form.code"
              placeholder="请输入验证码"
              type="number"
              maxlength="6"
            />
            <button class="login-code-btn" @tap="sendCode" :disabled="countdown > 0">
              {{ countdown > 0 ? countdown + 's' : '获取验证码' }}
            </button>
          </view>
        </view>
      </template>

      <!-- 密码模式 -->
      <template v-if="activeTab === 'password'">
        <view class="login-field">
          <text class="login-field-label">用户名</text>
          <view class="login-field-input">
            <input
              class="field-input-inner"
              v-model="form.username"
              placeholder="请输入用户名（字母/数字/下划线）"
              maxlength="20"
            />
          </view>
        </view>

        <view class="login-field">
          <text class="login-field-label">密码</text>
          <view class="login-field-input">
            <input
              class="field-input-inner"
              v-model="form.password"
              placeholder="请输入密码"
              :password="!showPassword"
            />
            <view class="toggle-pwd" @tap="showPassword = !showPassword">
              <text class="toggle-pwd__txt">{{ showPassword ? '隐藏' : '显示' }}</text>
            </view>
          </view>
        </view>
      </template>

      <!-- 登录按钮 -->
      <button class="campus-btn campus-btn-primary campus-btn-lg login-submit-btn" @tap="handleLogin">登 录</button>

      <!-- 分割线 -->
      <view class="login-divider">
        <text class="login-divider-text">其他方式登录</text>
      </view>

      <!-- 微信登录 -->
      <button class="login-wechat-btn" @tap="wechatLogin">
        <svg viewBox="0 0 22 22" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8.5,4C5.5,4 3,6 3,8.5C3,10 4,11.3 5.5,12.2L5,14L6.8,12.9C7.4,13 7.9,13.1 8.5,13.1C8.7,13.1 8.9,13.1 9,13C8.5,12.4 8.2,11.7 8.2,11C8.2,8.8 10.5,7 13.3,7C13.6,7 13.9,7 14.2,7.1C13.5,5.2 11.2,4 8.5,4Z" fill="#22C55E"/>
          <circle cx="6.8" cy="8.5" r="0.8" fill="#FFFFFF"/>
          <circle cx="10" cy="8.5" r="0.8" fill="#FFFFFF"/>
          <path d="M19,11C19,9 17,7.4 14.5,7.4C12,7.4 10,9 10,11C10,13 12,14.6 14.5,14.6C15,14.6 15.5,14.5 16,14.4L17.5,15.2L17,13.7C18.2,12.9 19,12 19,11Z" fill="#22C55E"/>
          <circle cx="13" cy="10.8" r="0.7" fill="#FFFFFF"/>
          <circle cx="16" cy="10.8" r="0.7" fill="#FFFFFF"/>
        </svg>
        <text>微信一键登录</text>
      </button>
    </view>

    <!-- 底部链接 -->
    <view class="login-bottom-links">
      <text class="login-bottom-link" @tap="goRegister">新用户注册</text>
      <text class="login-bottom-link" @tap="goForget">忘记密码</text>
    </view>

    <!-- 首次登录设置用户名弹窗 -->
    <view v-if="needUsername" class="username-modal">
      <view class="username-mask" @tap="needUsername = false"></view>
      <view class="username-sheet">
        <view class="username-sheet__title">欢迎来到寻物 AI</view>
        <view class="username-sheet__desc">请设置一个用户名（3-20 位字母/数字/下划线），用于登录和分享</view>
        <view class="username-sheet__input">
          <input
            class="username-input-inner"
            v-model="pendingUsername"
            placeholder="如 alice_2024"
            maxlength="20"
            @input="onUsernameInput(pendingUsername)"
          />
        </view>
        <view v-if="usernameErr" class="username-sheet__err">{{ usernameErr }}</view>
        <view v-else-if="pendingUsername && !usernameErr && !checkingUsername" class="username-sheet__ok">✓ 用户名可用</view>
        <button class="campus-btn campus-btn-primary campus-btn-lg username-sheet__btn" :disabled="!!usernameErr || !pendingUsername || checkingUsername" @tap="submitUsername">确认并登录</button>
        <view class="username-sheet__skip" @tap="needUsername = false">取消</view>
      </view>
    </view>

  </view>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { userStore } from '../../store/user'
import {
  sendSmsCode,
  loginByCode,
  loginByPassword,
  checkUsername,
  wechatLogin as wxLogin
} from '../../api/auth'

// 当前 Tab：验证码登录 / 密码登录
const activeTab = ref('code')

// 表单数据
const form = ref({
  phone: '',
  code: '',
  username: '',
  password: ''
})

// 显示密码
const showPassword = ref(false)

// 验证码倒计时
const countdown = ref(0)
let timer = null

// 首次登录设置用户名弹窗
const needUsername = ref(false)
const pendingUsername = ref('')
const checkingUsername = ref(false)
const usernameErr = ref('')

// 发送验证码
const sendCode = async () => {
  if (!form.value.phone || form.value.phone.length !== 11) {
    uni.showToast({ title: '请输入正确手机号', icon: 'none' })
    return
  }
  try {
    await sendSmsCode(form.value.phone)
    uni.showToast({ title: '验证码已发送', icon: 'success' })
    countdown.value = 60
    timer = setInterval(() => {
      countdown.value--
      if (countdown.value <= 0) clearInterval(timer)
    }, 1000)
  } catch (e) {
    console.error('[login] sendCode failed:', e)
  }
}

// 登录成功后写入全局登录态并跳转首页
function afterLogin(res) {
  userStore.setAuth(res.data)
  uni.showToast({ title: '登录成功！', icon: 'success' })
  // 延迟 1200ms 让 toast 提示完整显示后再跳转首页, 体验更流畅
  setTimeout(() => {
    uni.switchTab({ url: '/pages/home/home' })
  }, 1200)
}

// 校验用户名格式
function validUsernameFormat(u) {
  return /^[a-zA-Z0-9_]{3,20}$/.test(u)
}

// 实时校验用户名
let usernameDebounce = null
async function onUsernameInput(u) {
  if (usernameDebounce) clearTimeout(usernameDebounce)
  usernameDebounce = setTimeout(async () => {
    pendingUsername.value = u
    usernameErr.value = ''
    if (!validUsernameFormat(u)) {
      usernameErr.value = '需 3-20 位（字母/数字/下划线）'
      return
    }
    checkingUsername.value = true
    try {
      const res = await checkUsername(u)
      if (res?.data?.available) {
        usernameErr.value = ''
      } else {
        usernameErr.value = res?.message || '该用户名不可用'
      }
    } catch (e) {
      console.error('[login] checkUsername failed:', e)
      usernameErr.value = ''
    } finally {
      checkingUsername.value = false
    }
  }, 300)
}

// 提交首次登录用户名
async function submitUsername() {
  if (!validUsernameFormat(pendingUsername.value)) {
    return uni.showToast({ title: '用户名格式不正确', icon: 'none' })
  }
  if (usernameErr.value) {
    return uni.showToast({ title: usernameErr.value, icon: 'none' })
  }
  await doCodeLogin(pendingUsername.value)
}

// 执行验证码登录（带或不带 username）
async function doCodeLogin(username) {
  try {
    const res = await loginByCode({
      phone: form.value.phone,
      code: form.value.code,
      username: username || ''
    })
    if (res && res.code === 0) {
      needUsername.value = false
      afterLogin(res)
    } else if (res && res.data && res.data.needUsername) {
      needUsername.value = true
    } else {
      uni.showToast({ title: (res && res.message) || '登录失败', icon: 'none' })
    }
  } catch (e) {
    console.error('[login] doCodeLogin failed:', e)
  }
}

// 登录
const handleLogin = async () => {
  if (!form.value.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return
  }
  if (!/^1\d{10}$/.test(form.value.phone)) {
    uni.showToast({ title: '手机号格式不正确', icon: 'none' })
    return
  }
  try {
    let res
    if (activeTab.value === 'code') {
      if (!form.value.code) {
        uni.showToast({ title: '请输入验证码', icon: 'none' })
        return
      }
      const res = await doCodeLogin('')
    } else {
      if (!form.value.username) {
        uni.showToast({ title: '请输入用户名', icon: 'none' })
        return
      }
      if (!form.value.password) {
        uni.showToast({ title: '请输入密码', icon: 'none' })
        return
      }
      res = await loginByPassword({
        username: form.value.username,
        password: form.value.password
      })
      if (res && res.code === 0) {
        afterLogin(res)
      } else {
        uni.showToast({ title: (res && res.message) || '登录失败', icon: 'none' })
      }
    }
  } catch (e) {
    console.error('[login] handleLogin failed:', e)
  }
}

// 微信登录
const wechatLogin = async () => {
  try {
    const res = await wxLogin()
    if (res && res.code === 0) {
      afterLogin(res)
    } else {
      uni.showToast({ title: (res && res.message) || '微信登录失败', icon: 'none' })
    }
  } catch (e) {
    console.error('[login] wechatLogin failed:', e)
  }
}

// 跳转注册页
const goRegister = () => {
  uni.redirectTo({ url: '/pages/register/register' })
}

// 忘记密码
const goForget = () => {
  uni.navigateTo({ url: '/pages/forget-password/forget-password' })
}

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<style scoped>
/* ====== 页面容器 ====== */
.login-page {
  min-height: 100vh;
  max-width: 430px;
  margin: 0 auto;
  background-color: #F7F9FA;
  padding: 12px 16px;
  padding-top: calc(12px + env(safe-area-inset-top));
  padding-bottom: calc(12px + env(safe-area-inset-bottom));
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
}

/* ====== 背景校园装饰 ====== */
.login-bg-decoration {
  position: absolute;
  top: -10px;
  right: -20px;
  width: 100px;
  height: 100px;
  opacity: 0.06;
  pointer-events: none;
  z-index: 0;
}
.login-bg-decoration svg {
  width: 100%;
  height: 100%;
}

/* ====== 页面头部 ====== */
.login-header {
  position: relative;
  z-index: 1;
  margin-bottom: 24px;
}

.login-logo {
  width: 48px;
  height: 48px;
  margin-bottom: 16px;
}
.login-logo svg {
  width: 100%;
  height: 100%;
}

.login-title {
  font-family: "Plus Jakarta Sans", -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
  font-size: 22px;
  font-weight: 700;
  color: #1A202C;
  letter-spacing: -0.02em;
  display: block;
  margin-bottom: 4px;
}

.login-subtitle {
  font-size: 13px;
  color: #9AA3AE;
  display: block;
}

/* ====== 登录方式 Tab ====== */
.login-tabs {
  display: flex;
  gap: 4px;
  background-color: #F0F3F5;
  border-radius: 12px;
  padding: 3px;
  margin-bottom: 24px;
  position: relative;
  z-index: 1;
}

.login-tab {
  flex: 1;
  text-align: center;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: #6B7685;
  border-radius: 11px;
}

.login-tab-active {
  background-color: #FFFFFF;
  color: #1A202C;
  box-shadow: 0 0.5px 3px rgba(0, 0, 0, .04);
}

/* ====== 表单卡片 ====== */
.login-form-card {
  background-color: #FFFFFF;
  border: 1px solid #E4E8EC;
  border-radius: 16px;
  padding: 24px;
  position: relative;
  z-index: 1;
  flex-shrink: 0;
}

/* ====== 输入组 ====== */
.login-field {
  margin-bottom: 16px;
}

.login-field-label {
  font-size: 13px;
  font-weight: 500;
  color: #2D3748;
  margin-bottom: 8px;
  display: block;
}

.login-field-input {
  display: flex;
  align-items: center;
  border: 1px solid #E4E8EC;
  border-radius: 12px;
  background-color: #FFFFFF;
  overflow: hidden;
  height: 44px;
}

.login-field-prefix {
  padding: 12px;
  font-size: 15px;
  color: #6B7685;
  border-right: 1px solid #E4E8EC;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 4px;
}

.login-field-prefix svg {
  width: 18px;
  height: 18px;
  color: #9AA3AE;
  flex-shrink: 0;
}

.field-input-inner {
  flex: 1;
  border: none;
  padding: 0 16px;
  font-size: 15px;
  background-color: transparent;
  min-width: 0;
  height: 100%;
}

/* ====== 验证码输入行 ====== */
.login-code-row {
  display: flex;
  align-items: center;
  border: 1px solid #E4E8EC;
  border-radius: 12px;
  background-color: #FFFFFF;
  overflow: hidden;
  height: 44px;
}

.code-icon {
  padding: 12px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

.code-icon svg {
  width: 18px;
  height: 18px;
  color: #9AA3AE;
}

.code-input-inner {
  flex: 1;
  border: none;
  padding: 0 12px;
  font-size: 15px;
  background-color: transparent;
  min-width: 0;
  height: 100%;
}

.login-code-btn {
  flex-shrink: 0;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 500;
  color: var(--campus-primary);
  background-color: rgba(10, 186, 181, .1);
  border-radius: 8px;
  border: none;
  margin-right: 8px;
  white-space: nowrap;
  line-height: 1.4;
}

.login-code-btn[disabled] {
  color: #9AA3AE;
  background-color: #F0F3F5;
}

/* ====== 登录按钮 ====== */
.campus-btn {
  cursor: pointer;
  border: none;
  line-height: 1.4;
}

.campus-btn-primary {
  background-color: var(--campus-primary);
  color: #FFFFFF;
}

.campus-btn-lg {
  padding: 12px 0;
  font-size: 16px;
  font-weight: 600;
  border-radius: 8px;
  width: 100%;
  margin-top: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.campus-btn-lg:active {
  background-color: #09A5A1;
}

.login-submit-btn::after {
  border: none;
}

/* ====== 分割线 ====== */
.login-divider {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 24px;
}

.login-divider-text {
  font-size: 11px;
  color: #9AA3AE;
  white-space: nowrap;
}

/* ====== 微信登录 ====== */
.login-wechat-btn {
  width: 100%;
  margin-top: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background-color: #FFFFFF;
  color: #22C55E;
  border: 1px solid #E4E8EC;
  border-radius: 12px;
  padding: 12px 16px;
  font-size: 15px;
  font-weight: 500;
  line-height: 1.4;
  min-height: 44px;
}

.login-wechat-btn::after {
  border: none;
}

.login-wechat-btn svg {
  width: 22px;
  height: 22px;
}

/* ====== 底部链接 ====== */
.login-bottom-links {
  display: flex;
  justify-content: center;
  gap: 24px;
  margin-top: 20px;
  position: relative;
  z-index: 1;
}

.login-bottom-link {
  font-size: 13px;
  color: #6B7685;
}

/* ====== 密码显示切换 ====== */
.toggle-pwd {
  padding: 0 12px;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}
.toggle-pwd__txt {
  font-size: 12px;
  color: var(--campus-primary);
}

/* ====== 首次登录用户名弹窗 ====== */
.username-modal {
  position: fixed;
  inset: 0;
  z-index: 999;
  display: flex;
  align-items: flex-end;
  justify-content: center;
}
.username-mask {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, .5);
}
.username-sheet {
  position: relative;
  width: 100%;
  max-width: 430px;
  background: #FFF;
  border-radius: 16px 16px 0 0;
  padding: 24px 16px calc(env(safe-area-inset-bottom) + 16px);
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.username-sheet__title {
  font-size: 18px;
  font-weight: 700;
  color: #1A202C;
  text-align: center;
}
.username-sheet__desc {
  font-size: 12px;
  color: #6B7685;
  text-align: center;
  line-height: 1.5;
  margin-bottom: 8px;
}
.username-sheet__input {
  border: 1px solid #E4E8EC;
  border-radius: 12px;
  height: 44px;
  display: flex;
  align-items: center;
  padding: 0 12px;
}
.username-input-inner {
  flex: 1;
  border: none;
  font-size: 15px;
  background: transparent;
  height: 100%;
}
.username-sheet__err {
  font-size: 11px;
  color: #EF4444;
  text-align: center;
  min-height: 15px;
}
.username-sheet__ok {
  font-size: 11px;
  color: #22C55E;
  text-align: center;
  min-height: 15px;
}
.username-sheet__btn {
  margin-top: 4px;
}
.username-sheet__btn[disabled] {
  background-color: #CDD3D9;
  color: #FFF;
}
.username-sheet__skip {
  text-align: center;
  font-size: 13px;
  color: #9AA3AE;
  padding: 8px 0;
}
</style>
