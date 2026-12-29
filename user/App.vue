<script>
import SmartBack from './components/smart-back.vue'
import { setupNavGuard } from './store/nav.js'
import { syncMatchStatus } from './api/match.js'

export default {
  components: { SmartBack },
  onLaunch() {
    setupNavGuard()
  },
  onShow() {
    // 前台恢复时主动推进匹配状态机（Mock 阶段替代后台定时比对；
    // 真后端接入后由云函数定时器驱动，此处可移除）
    try { syncMatchStatus() } catch (e) { console.warn('[App] op failed:', e) }
  },
  onHide() {}
}
</script>

<template>
  <smart-back />
</template>

<style>
  /* 全局设计令牌：颜色/圆角/阴影/字体，所有页面共享 */
  @import './styles/design-tokens.css';
  @import './styles/global.css';
  /*每个页面公共css */
</style>
