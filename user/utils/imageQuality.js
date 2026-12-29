// ============================================================
// 图片质量检测模块
// 用于注册物品时的多角度照片质量把关
// ============================================================

/**
 * 质量检测结果
 * @typedef {Object} QualityResult
 * @property {boolean} passed - 是否通过
 * @property {Array<{type:string, message:string}>} issues - 问题列表
 * @property {Object|null} info - uni.getImageInfo 返回值
 */

/**
 * 角度标签配置
 */
export const PHOTO_ANGLES = [
  { key: 'front', label: '正面', hint: '拍摄物品正面全貌，展示品牌与外观' },
  { key: 'back', label: '背面', hint: '拍摄物品背面，展示整体轮廓' },
  { key: 'bottom', label: '底部/标签', hint: '拍摄底部或标签，序列号/型号通常在此' },
  { key: 'detail', label: '细节特写', hint: '近距离拍摄划痕、贴纸、刻字等独有特征' },
  { key: 'overall', label: '整体', hint: '稍远距离拍摄物品与参照物的比例' }
]

/**
 * 检测单张图片质量
 * @param {string} tempFilePath - 图片临时路径
 * @returns {Promise<QualityResult>}
 */
export function checkImageQuality(tempFilePath) {
  return new Promise((resolve) => {
    uni.getImageInfo({
      src: tempFilePath,
      success(info) {
        const issues = []
        const { width, height } = info

        // 1. 分辨率检测：宽或高 < 480px → 不合格
        if (width < 480 || height < 480) {
          issues.push({
            type: 'resolution',
            level: 'error',
            message: `图片过小（${width}x${height}），需至少 480px，请靠近拍摄或提高像素`
          })
        }

        // 2. 模糊风险：宽+高 < 1600px → 警告
        if (width + height < 1600) {
          issues.push({
            type: 'blurry',
            level: 'warning',
            message: '图片分辨率偏低，可能不够清晰，请确保光线充足、对焦准确'
          })
        }

        // 3. 比例异常：极端宽高比 → 警告（可能是截图或全景）
        const ratio = Math.max(width / height, height / width)
        if (ratio > 2.5) {
          issues.push({
            type: 'aspect',
            level: 'warning',
            message: '图片比例异常（可能为截图或全景），建议使用正常 4:3 比例拍摄'
          })
        }

        // 4. 正方形比例 → 提示（可能是社交软件保存的压缩图）
        if (Math.abs(width - height) < 5 && width < 1080) {
          issues.push({
            type: 'compressed',
            level: 'info',
            message: '图片可能经过压缩，建议使用原相机直接拍摄'
          })
        }

        const criticalIssues = issues.filter(i => i.level === 'error')
        resolve({
          passed: criticalIssues.length === 0,
          issues,
          info: { width, height, type: info.type, path: info.path }
        })
      },
      fail(err) {
        resolve({
          passed: false,
          issues: [{ type: 'load', level: 'error', message: '图片加载失败，请重拍' }],
          info: null
        })
      }
    })
  })
}

/**
 * 按角度标签生成预设的拍照引导信息
 * @param {string} angleKey - PHOTO_ANGLES 中的 key
 * @returns {{label:string, hint:string}}
 */
export function getAngleGuide(angleKey) {
  return PHOTO_ANGLES.find(a => a.key === angleKey) || PHOTO_ANGLES[4]
}

/**
 * 检查一组照片的完整性
 * @param {Array<{angle:string, quality:string}>} photos
 * @returns {{complete:boolean, missing: string[]}}
 */
export function checkPhotoSetCompleteness(photos) {
  const required = ['front', 'back', 'detail']
  const existing = photos.filter(p => p.quality === 'ok' || p.quality === 'pending').map(p => p.angle)
  const missing = required.filter(r => !existing.includes(r))
  return { complete: missing.length === 0, missing }
}
