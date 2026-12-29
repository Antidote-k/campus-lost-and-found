<template>
  <view class="page-shell ds-root">
    <view class="ambient ambient--mint"></view>
    <app-header title="提交申诉" />

    <view class="content">
      <view class="soft-card ds-card">
        <view class="ds-card__title">选择相关物品</view>
        <app-picker v-model="item" :options="itemOptions" placeholder="请选择要申诉的物品" />
      </view>

      <view class="soft-card ds-card">
        <view class="ds-card__title">申诉原因</view>
        <view
          v-for="r in reasons"
          :key="r"
          class="ds-radio"
          @tap="reason = r"
        >
          <view :class="['ds-radio__dot', { 'is-on': reason === r }]">
            <view v-if="reason === r" class="ds-radio__inner"></view>
          </view>
          <text :class="['ds-radio__label', { 'is-on': reason === r }]">{{ r }}</text>
        </view>
      </view>

      <view class="soft-card ds-card">
        <view class="ds-card__title">详细描述</view>
        <textarea
          class="ds-textarea"
          v-model="desc"
          placeholder="请详细描述申诉原因和情况..."
          maxlength="500"
        />
        <view class="ds-count">{{ desc.length }} / 500</view>
      </view>

      <view class="soft-card ds-card">
        <view class="ds-card__title">上传证据（最多3张）</view>
        <view class="ds-card__hint">支持 JPG/PNG/JPEG 格式，单张不超过 5MB</view>
        <view class="ds-uploads">
          <view class="ds-upload" v-for="n in 3" :key="n" @tap="upload">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#CDD3D9" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </view>
        </view>
      </view>

            <button class="btn-gradient ds-cta" :disabled="submitting" @tap="submit">{{ submitting ? '提交中...' : '提交申诉' }}</button>
      <view class="bottom-space"></view>
    </view>
  </view>
</template>

<script setup>
import AppPicker from '../../components/app-picker.vue'
import AppHeader from '../../components/app-header.vue'
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getList } from '../../api/items'
import { submit as submitDispute } from '../../api/dispute'

const itemOptions = ref(['其他'])

onLoad(async () => {
  try {
    const res = await getList()
    const names = (res?.data || []).map(it => it.name).filter(Boolean)
    if (names.length) {
      itemOptions.value = [...names, '其他']
    }
  } catch (_) { console.warn('[dispute-submit] op failed:', _) }
})

const reasons = ['物品描述与实际不符', '对方拒绝归还物品', '匹配验证结果异常', '其他原因', '对方未在规定时间内响应']

const item = ref('')
const reason = ref(reasons[0])
const desc = ref('')
const evidence = ref([])
const submitting = ref(false)

function upload () {
  uni.chooseImage({
    count: 3,
    sourceType: ['album', 'camera'],
    success: (res) => {
      if (res.tempFilePaths && res.tempFilePaths.length) {
        evidence.value.push(...res.tempFilePaths)
        uni.showToast({ title: '已选择 ' + res.tempFilePaths.length + ' 张图片', icon: 'success' })
      }
    },
    fail: () => {
      uni.showToast({ title: '选择图片失败', icon: 'none' })
    }
  })
}
async function submit () {
  if (!item.value) {
    uni.showToast({ title: '请选择相关物品', icon: 'none' })
    return
  }
  if (!reason.value) {
    uni.showToast({ title: '请选择申诉原因', icon: 'none' })
    return
  }
  if (!desc.value.trim()) {
    uni.showToast({ title: '请填写详细描述', icon: 'none' })
    return
  }
  submitting.value = true
  uni.showLoading({ title: '提交中' })
  try {
    const res = await submitDispute({
      title: item.value,
      type: reason.value,
      desc: desc.value.trim()
    })
    uni.hideLoading()
    if (!res || res.code !== 0) {
      uni.showToast({ title: (res && res.message) || '提交失败', icon: 'none' })
      submitting.value = false
      return
    }
    uni.showToast({ title: '申诉已提交', icon: 'success' })
    setTimeout(() => {
      // 回列表页，onShow 会刷新出刚提交的申诉
      const pages = getCurrentPages()
      if (pages.length > 1) uni.navigateBack()
      else uni.reLaunch({ url: '/pages/dispute/dispute' })
    }, 700)
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '提交失败，请重试', icon: 'none' })
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.ds-root { background: var(--grad-fresh, #F2F5F7); }

.ds-card { padding: 16px; margin-bottom: 12px; }
.ds-card__title { font-size: 14px; font-weight: 600; color: var(--campus-foreground, #1A202C); margin-bottom: 10px; }
.ds-card__hint { font-size: 12px; color: var(--campus-neutral-400, #9AA3AE); margin-bottom: 10px; }

.ds-radio { display: flex; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--hairline, rgba(10,186,181,.14)); }
.ds-radio:last-child { border-bottom: none; }
.ds-radio__dot { width: 20px; height: 20px; border-radius: 50%; border: 2px solid var(--campus-neutral-300, #CDD3D9); display: flex; align-items: center; justify-content: center; margin-right: 10px; flex-shrink: 0; }
.ds-radio__dot.is-on { border-color: var(--campus-primary, var(--campus-primary)); }
.ds-radio__inner { width: 10px; height: 10px; border-radius: 50%; background: var(--campus-primary, var(--campus-primary)); }
.ds-radio__label { font-size: 14px; color: var(--campus-muted-foreground, #6B7685); }
.ds-radio__label.is-on { color: var(--campus-foreground, #1A202C); }

.ds-textarea { width: 100%; min-height: 100px; background: var(--campus-neutral-50, #F7F9FA); border: 1px solid var(--campus-border, #E4E8EC); border-radius: var(--radius-md, 12px); padding: 12px; font-size: 14px; color: var(--campus-foreground, #1A202C); line-height: 1.6; box-sizing: border-box; }
.ds-textarea::placeholder { color: var(--campus-neutral-400, #9AA3AE); }
.ds-count { text-align: right; font-size: 11px; color: var(--campus-neutral-400, #9AA3AE); margin-top: 6px; }

.ds-uploads { display: flex; gap: 10px; }
.ds-upload { width: 80px; height: 80px; border-radius: 10px; border: 1.5px dashed var(--campus-border, #E4E8EC); display: flex; align-items: center; justify-content: center; }

.ds-cta { width: 100%; padding: 14px; margin-top: 12px; }
.bottom-space { height: 24px; }
</style>
