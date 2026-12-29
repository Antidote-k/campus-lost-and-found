<script>
	export default {
		onLaunch: function() {
			console.log('App Launch')
		},
		onShow: function() {
			console.log('App Show')
		},
		onHide: function() {
			console.log('App Hide')
		}
	}
</script>

<style>
	/* 全局设计令牌：颜色/圆角/阴影/字体，所有页面共享 */
	@import './styles/design-tokens.css';
	page {
		background-color: #F7F9FA;
		min-height: 100vh;
	}
	/*每个页面公共css */
</style>
