<template>
  <view class="page-shell ie-root">
    <view class="ambient ambient--teal"></view>
    <app-header title="编辑物品">
      <template #right>
        <text class="top-save" @tap="onSave">保存</text>
      </template>
    </app-header>

    <view class="content">
      <!-- 照片行 -->
      <view class="photo-row">
        <view class="photo-thumb" v-for="(p, i) in photos" :key="i" :style="{ background: p.bg }">
          <text class="photo-emoji">{{ p.emoji }}</text>
        </view>
        <view class="photo-thumb photo-add" @tap="onAddPhoto">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#9AA3AE" stroke-width="2" stroke-linecap="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          <text class="photo-add-text">添加</text>
        </view>
      </view>

      <!-- 表单 -->
      <view class="form soft-card">
        <view class="form-group">
          <text class="form-label">物品名称</text>
          <input class="form-input" type="text" v-model="name" placeholder="请填写物品名称" />
        </view>
        <view class="form-group">
          <text class="form-label">品牌/型号</text>
          <input class="form-input" type="text" v-model="brand" placeholder="如：Apple / 学生证" />
        </view>
        <view class="form-group">
          <text class="form-label">颜色</text>
          <input class="form-input" type="text" v-model="color" placeholder="如：蓝底白字" />
        </view>
        <view class="form-group">
          <text class="form-label">预估价格</text>
          <input class="form-input" type="text" v-model="price" placeholder="如：¥30" />
        </view>
        <view class="form-group">
          <text class="form-label">特征描述</text>
          <textarea class="form-input" v-model="desc" placeholder="请描述物品的独特特征，如划痕、贴纸、磨损位置等"></textarea>
        </view>
      </view>
    </view>

    <view class="submit-bar safe-bottom">
      <button class="submit-btn" @tap="onSave">保存修改</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import AppHeader from '../../components/app-header.vue'
import { getDetail, updateItem } from '../../api/items'

const itemId = ref('')
const photos = ref([
  { bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', emoji: '🪪' },
  { bg: 'linear-gradient(135deg,#EFF6FF,#DBEAFE)', emoji: '🪪' },
  { bg: 'linear-gradient(135deg,#FFF7ED,#FED7AA)', emoji: '🪪' }
])
const name = ref('')
const brand = ref('')
const color = ref('')
const price = ref('')
const desc = ref('')

onLoad(async (query) => {
  if (!query || !query.id) return
  itemId.value = query.id
  try {
    const res = await getDetail(query.id)
    const it = res && res.data
    if (it) {
      name.value = it.name || ''
      brand.value = it.brand || ''
      color.value = it.color || ''
      price.value = it.price ? ('¥' + it.price) : ''
      desc.value = it.desc || ''
      if (it.emoji) {
        photos.value = photos.value.map(p => ({ ...p, emoji: it.emoji }))
      }
    }
  } catch (e) {
    uni.showToast({ title: '加载失败', icon: 'none' })
  }
})

const onSave = async () => {
  if (!name.value) {
    uni.showToast({ title: '请填写物品名称', icon: 'none' })
    return
  }
  uni.showLoading({ title: '保存中...' })
  try {
    const payload = {
      name: name.value,
      brand: brand.value,
      color: color.value,
      price: price.value ? (parseFloat(price.value.replace(/[¥,]/g, '')) || 0) : 0,
      desc: desc.value
    }
    const res = await updateItem(itemId.value, payload)
    uni.hideLoading()
    if (res && res.code === 0) {
      uni.showToast({ title: '已保存', icon: 'success' })
      setTimeout(() => uni.navigateBack(), 600)
    } else {
      uni.showToast({ title: '保存失败', icon: 'none' })
    }
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: '保存失败', icon: 'none' })
  }
}

const onAddPhoto = () => {
  if (photos.value.length >= 9) {
    uni.showToast({ title: '已达上限 9 张', icon: 'none' })
    return
  }
  uni.chooseImage({
    count: 1,
    sourceType: ['album', 'camera'],
    success: (res) => {
      const path = res.tempFilePaths && res.tempFilePaths[0]
      if (!path) return
      photos.value.push({ bg: 'linear-gradient(135deg,#ECFDF5,#D1FAE5)', emoji: '🖼️', path })
      uni.showToast({ title: '已添加照片', icon: 'none' })
    }
  })
}
</script>

<style scoped>
.ie-root { background: transparent; }
.content { position: relative; z-index: 1; padding: 0 14px calc(110px + env(safe-area-inset-bottom)); }
.top-save { font-size: 15px; font-weight: 600; color: var(--campus-primary); }

.photo-row { display: flex; gap: 10px; padding: 4px 0 20px; }
.photo-thumb { width: 76px; height: 76px; border-radius: 14px; display: flex; align-items: center; justify-content: center; flex-shrink: 0; overflow: hidden; }
.photo-emoji { font-size: 30px; }
.photo-add { border: 1.5px dashed var(--campus-neutral-300); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; color: #9AA3AE; }
.photo-add-text { font-size: 10px; }

.form { border-radius: 16px; padding: 6px 16px; }
.form-group { padding: 12px 0; border-bottom: 1px solid var(--campus-neutral-100); }
.form-group:last-child { border-bottom: none; }
.form-label { display: block; font-size: 13px; font-weight: 500; color: #2D3748; margin-bottom: 8px; }
.form-input { width: 100%; padding: 12px 14px; font-size: 15px; color: #1A202C; background: var(--campus-neutral-50); border: 1px solid var(--campus-border); border-radius: 12px; outline: none; box-sizing: border-box; -webkit-appearance: none; }
.form-input:focus { border-color: var(--campus-primary); box-shadow: 0 0 0 3px rgba(10,186,181,.1); }
textarea.form-input { min-height: 100px; line-height: 1.6; }

.submit-bar { position: fixed; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; max-width: 480px; padding: 12px 16px calc(12px + env(safe-area-inset-bottom)); background: var(--glass-strong); border-top: 1px solid var(--glass-border); backdrop-filter: blur(14px); z-index: 50; }
.submit-btn { width: 100%; display: flex; align-items: center; justify-content: center; padding: 14px; border-radius: 12px; background: var(--grad-primary); color: #FFF; font-size: 16px; font-weight: 600; min-height: 50px; box-shadow: 0 8px 20px rgba(10,186,181,.28); border: none; }
.submit-btn:active { filter: brightness(.97); transform: translateY(1px); }
button { border: none; background: none; -webkit-appearance: none; }
</style>
