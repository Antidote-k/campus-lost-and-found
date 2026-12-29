<template>
  <view class="page-shell terms-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="用户协议" />

    <view class="content">
      <scroll-view scroll-y class="doc">
        <view class="doc__h1">寻物AI用户服务协议</view>
        <view class="doc__date">更新日期：2026年1月1日 ｜ 生效日期：2026年1月15日</view>

        <view class="doc__h2">一、总则</view>
        <view class="doc__p">1.1 本协议是用户（以下简称"您"）与寻物AI平台（以下简称"本平台"）之间关于使用寻物AI校园失物招领服务的法律协议。</view>
        <view class="doc__p">1.2 您在使用本平台服务前，应当认真阅读本协议。一旦您使用本平台服务，即视为您已充分理解并同意本协议的全部内容。</view>
        <view class="doc__p">1.3 本平台有权在必要时修改本协议条款。协议条款一旦发生变动，将在相关页面上公布修改后的协议内容。</view>

        <view class="doc__h2">二、服务内容</view>
        <view class="doc__p">2.1 本平台提供校园失物招领信息发布、AI智能匹配、物品监控、身份验证等服务。</view>
        <view class="doc__p">2.2 本平台提供的服务内容包括但不限于：发布丢失/拾取物品信息、AI图像识别匹配、实名认证、信用评价、积分体系等。</view>
        <view class="doc__hl">2.3 本平台运用 AI 技术进行物品匹配，匹配结果仅供参考，不构成 100% 准确保证。用户应自行核实物品信息。</view>

        <view class="doc__h2">三、用户注册</view>
        <view class="doc__p">3.1 用户需提供真实、准确、完整的个人资料进行注册，并在资料发生变动时及时更新。</view>
        <view class="doc__p">3.2 用户应妥善保管账号和密码，因账号保管不当造成的损失由用户自行承担。</view>
        <view class="doc__p">3.3 每个用户只能注册一个账号，不得冒用他人身份注册。</view>

        <view class="doc__h2">四、用户行为规范</view>
        <view class="doc__p">4.1 用户不得发布虚假物品信息，不得恶意冒领他人物品。</view>
        <view class="doc__p">4.2 用户不得利用本平台从事任何违法违规活动。</view>
        <view class="doc__p">4.3 用户应诚实守信，如实描述物品信息，配合完成物品归还流程。</view>

        <view class="doc__h2">五、隐私保护</view>
        <view class="doc__p">5.1 本平台重视用户隐私保护，将严格按照隐私政策收集、使用、存储用户个人信息。</view>
        <view class="doc__p">5.2 未经用户同意，本平台不会向第三方披露用户个人信息，法律法规另有规定的除外。</view>

        <view class="doc__h2">六、免责声明</view>
        <view class="doc__p">6.1 本平台仅提供信息撮合服务，不对物品归还过程的安全性、合法性承担责任。</view>
        <view class="doc__p">6.2 因不可抗力或非本平台原因导致的服务中断，本平台不承担责任。</view>
      </scroll-view>
    </view>

    <view class="action-bar safe-bottom">
      <view class="checkbox-row" @tap="agreed = !agreed">
        <view class="checkbox" :class="{ 'checkbox--on': agreed }">
          <svg v-if="agreed" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
        </view>
        <text class="checkbox-label">我已阅读并同意《用户服务协议》</text>
      </view>
      <button class="btn-gradient confirm-btn" :class="{ 'confirm-btn--off': !agreed }" @tap="confirm">确认</button>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'

const agreed = ref(false)

function confirm () {
  if (!agreed.value) {
    uni.showToast({ title: '请先勾选同意协议', icon: 'none' })
    return
  }
  uni.showToast({ title: '已同意协议', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 600)
}
</script>

<style scoped>
.terms-root { background: #FFF; }

.doc { height: calc(100vh - 280px); padding: 20px 16px; margin: 12px 16px; background: #FFF; border-radius: 12px; box-shadow: 0 1px 3px rgba(0, 0, 0, .04); }
.doc__h1 { font-size: 20px; font-weight: 800; text-align: center; margin-bottom: 8px; color: var(--campus-text-1, #1A202C); }
.doc__date { text-align: center; font-size: 13px; color: var(--campus-text-3, #6B7685); margin-bottom: 24px; }
.doc__h2 { font-size: 16px; font-weight: 700; color: var(--campus-text-1, #1A202C); margin: 20px 0 10px; padding-left: 12px; border-left: 3px solid var(--campus-primary); }
.doc__p { font-size: 14px; color: #4A5568; line-height: 1.8; margin-bottom: 12px; }
.doc__hl { background: rgba(10, 186, 181, .06); border-radius: 8px; padding: 12px; margin: 12px 0; font-size: 14px; color: #4A5568; line-height: 1.8; }

.checkbox-row { display: flex; align-items: center; gap: 8px; }
.checkbox { width: 20px; height: 20px; border-radius: 4px; border: 2px solid var(--hairline, #E4E8EC); display: flex; align-items: center; justify-content: center; flex-shrink: 0; background: #FFF; }
.checkbox--on { background: var(--campus-primary); border-color: var(--campus-primary); }
.checkbox-label { font-size: 14px; color: var(--campus-text-3, #6B7685); }
.confirm-btn { min-width: 96px; }
.confirm-btn--off { opacity: .55; }
</style>
