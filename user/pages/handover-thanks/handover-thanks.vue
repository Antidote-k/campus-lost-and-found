<template>
  <view class="page-shell ht2-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="感谢信" />

    <view class="content">
      <view class="glass-card letter">
        <view class="letter__frame">
          <text class="corner corner--tl">⌜</text>
          <text class="corner corner--tr">⌝</text>
          <text class="corner corner--bl">⌞</text>
          <text class="corner corner--br">⌟</text>

          <view class="letter__head">
            <text class="letter__heart">💌</text>
            <text class="letter__title">来自失主的感谢</text>
          </view>

          <view class="letter__from">
            <view class="letter__avatar">👤</view>
            <view class="letter__fb">
              <text class="letter__name">失主 小明</text>
              <text class="letter__date">2026年3月15日</text>
            </view>
          </view>

          <text class="letter__p">你好！非常感谢你拾到了我的蓝色钱包并及时发布在失物招领平台上。钱包里有我的身份证和校园卡，对我非常重要。</text>
          <text class="letter__p">你的善举让我免去了很多麻烦，校园因为有你们这样热心的同学变得更加温暖。再次表示感谢！</text>

          <view class="letter__reward">
            <text class="letter__reward-i">🎁</text>
            <view class="letter__reward-txt">
              <text class="letter__reward-t">+10 积分已发放至你的账户</text>
              <text class="letter__reward-s">可在积分商城兑换奖励</text>
            </view>
          </view>

          <view class="reply">
            <text class="reply__title">回复失主（选填）</text>
            <textarea class="reply__input" v-model="reply" placeholder="给失主写一句回复…" placeholder-class="reply__ph" maxlength="200" />
            <view class="reply__send">
              <button class="btn-gradient reply__btn" @tap="sendReply">发送回复</button>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { pushMessage } from '../../api/mockDB'
const reply = ref('')
const sending = ref(false)
function sendReply() {
  if (!reply.value.trim()) {
    uni.showToast({ title: '请输入回复内容', icon: 'none' })
    return
  }
  if (sending.value) return
  sending.value = true
  uni.showLoading({ title: '发送中' })
  // Mock：将回复作为认领类消息写入本地消息库并持久化
  // 真后端接入后替换为 reply API
  // TODO@backend: 当前使用 setTimeout 模拟异步发送回复, 生产环境需替换为真实 reply API 调用
  setTimeout(() => {
    pushMessage({
      type: 'claim',
      title: '感谢信回复',
      summary: reply.value.trim().slice(0, 40),
      content: reply.value.trim(),
      emoji: '💌'
    })
    uni.hideLoading()
    sending.value = false
    uni.showToast({ title: '回复已发送', icon: 'success' })
    reply.value = ''
  }, 600)
}
</script>

<style scoped>
.ht2-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 16px 16px 40px; }

.letter { padding: 6px; }
.letter__frame { position: relative; border: 1.5px dashed var(--hairline); border-radius: 16px; padding: 26px 22px; }
.corner { position: absolute; color: var(--campus-primary); font-size: 20px; font-weight: 700; }
.corner--tl { top: 10px; left: 12px; }
.corner--tr { top: 10px; right: 12px; }
.corner--bl { bottom: 10px; left: 12px; }
.corner--br { bottom: 10px; right: 12px; }

.letter__head { display: flex; flex-direction: column; align-items: center; margin-bottom: 22px; }
.letter__heart { font-size: 34px; margin-bottom: 8px; }
.letter__title { font-size: 18px; font-weight: 700; color: var(--campus-primary); }

.letter__from { display: flex; align-items: center; gap: 10px; padding-bottom: 16px; border-bottom: 1px solid var(--hairline); margin-bottom: 16px; }
.letter__avatar {
  width: 40px; height: 40px; border-radius: 50%;
  background: rgba(10,186,181,0.10);
  display: flex; align-items: center; justify-content: center; font-size: 20px; flex-shrink: 0;
}
.letter__fb { display: flex; flex-direction: column; }
.letter__name { font-size: 15px; font-weight: 600; color: var(--campus-foreground); }
.letter__date { font-size: 12px; color: #9AA3AE; margin-top: 2px; }

.letter__p { display: block; font-size: 14px; color: #4A5568; line-height: 2; }
.letter__p + .letter__p { margin-top: 10px; }

.letter__reward {
  display: flex; align-items: center; gap: 10px;
  background: rgba(236,201,75,0.12); border-radius: 12px;
  padding: 12px 14px; margin: 18px 0;
}
.letter__reward-i { font-size: 22px; }
.letter__reward-txt { display: flex; flex-direction: column; }
.letter__reward-t { font-size: 13px; font-weight: 600; color: #977B0B; }
.letter__reward-s { font-size: 12px; color: #977B0B; margin-top: 2px; }

.reply { border-top: 1px solid var(--hairline); padding-top: 16px; }
.reply__title { display: block; font-size: 14px; font-weight: 600; color: var(--campus-foreground); margin-bottom: 10px; }
.reply__input {
  width: 100%; min-height: 84px; box-sizing: border-box;
  background: #F7F9FA; border: 1.5px solid var(--hairline);
  border-radius: 12px; padding: 12px 14px;
  font-size: 14px; color: var(--campus-foreground); line-height: 1.6;
}
.reply__ph { color: #C4CCD4; }
.reply__send { display: flex; justify-content: flex-end; margin-top: 10px; }
.reply__btn { padding: 10px 24px; font-size: 14px; border-radius: 10px; }
</style>
