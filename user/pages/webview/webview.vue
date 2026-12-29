<template>
  <view class="page-shell wv-root">
    <web-view v-if="src" :src="src" />
    <view v-else class="wv-fallback">
      <text class="wv-fallback__text">链接无效</text>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

const src = ref('')

onLoad((options) => {
  src.value = (options && options.src) || ''
  if (!src.value) {
    uni.showToast({ title: '链接无效', icon: 'none' })
  }
})
</script>

<style scoped>
.wv-root {
  min-height: 100vh;
  background: #FFF;
}
.wv-fallback {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
}
.wv-fallback__text {
  font-size: 15px;
  color: var(--campus-muted-foreground);
}
</style>
