/**
 * 统一 Storage Key 常量
 * 所有模块的 Storage 读写必须引用此文件，禁止硬编码字符串
 */
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER: 'campus_user',
  CLAIM_STAT: 'claim_stat',
  ACCOUNTS: 'campus_accounts',
  SMS_CODES: 'campus_sms_codes',
  ONBOARDED: 'campus_onboarded'
}

/** TabBar 页面路径（单一数据源，nav.js / memberGate.js 共用） */
export const TAB_PAGES = [
  'pages/home/home',
  'pages/public-pool/public-pool',
  'pages/my-items/my-items',
  'pages/message-center/message-center',
  'pages/profile/profile'
]
