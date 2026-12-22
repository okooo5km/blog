// Initial English copy for existing documents. Editors can override each
// field independently in Studio without migrating the Chinese documents.
const products = new Map([
  [
    'Zipic - 压图',
    'Drop in images to compress, convert, or resize them in batches, all on your device.',
  ],
  [
    'Clips',
    'Press a shortcut to find text, images, and files you copied earlier.',
  ],
  [
    'Orchard',
    'Let your AI assistant check your calendar, set reminders, and manage email on your Mac.',
  ],
  [
    'Waitwing',
    'Fly a little plane and paint your desktop green while you wait for AI to finish.',
  ],
  ['BatchName', 'Rename cloud files in batches from Safari or Chrome.'],
  [
    'TimeGo - 时光',
    'Check the time and count down to important dates in your Mac menu bar.',
  ],
  ['KeygenGo', 'Create and manage keygen.sh license keys on your Mac.'],
  ['HiPixel', 'Upscale images with AI to bring out the details.'],
  ['Prism', 'Switch API providers for Claude Code from the menu bar.'],
  ['LottieGo', 'Compress Lottie animations on your Mac.'],
  [
    '69码速查',
    'Look up a home appliance by model number to find its product barcode and QR code.',
  ],
])
const labels = new Map([
  ['Zipic - 压图', 'Zipic'],
  ['TimeGo - 时光', 'TimeGo'],
  ['69码速查', '69 Barcode Lookup'],
  ['批量压缩和转换图片', 'Compress and convert images'],
  ['让 AI 操作 Mac 应用', 'Connect AI to Mac apps'],
  ['找回剪贴板历史', 'Find past clipboard items'],
  ['用 AI 放大图片', 'Upscale images with AI'],
  ['创始人', 'Founder'],
  ['AI 工程师 & 产品经理', 'AI engineer & product manager'],
  ['嵌入式软件工程师', 'Embedded software engineer'],
  ['十里软件科技（济南）有限责任公司', '5KM Software Tech Co., Ltd.'],
  ['智洋创新科技股份有限公司', 'Zhiyang Innovation Technology Co., Ltd.'],
  ['青岛鼎信通讯股份有限公司', 'Qingdao Topscomm Communication Co., Ltd.'],
])

export function englishLabel(value: string, custom?: string) {
  return custom?.trim() || labels.get(value) || value
}

export function productDescription(
  name: string,
  original: string,
  custom?: string
) {
  return custom?.trim() || products.get(name) || original
}
