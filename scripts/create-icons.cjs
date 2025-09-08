const fs = require('fs')
const path = require('path')

// 创建一个简单的SVG图标字符串
const svgIcon = `<svg width="256" height="256" viewBox="0 0 256 256" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#3B82F6;stop-opacity:1" />
      <stop offset="100%" style="stop-color:#1D4ED8;stop-opacity:1" />
    </linearGradient>
  </defs>
  <rect width="256" height="256" rx="32" fill="url(#grad1)"/>
  <text x="128" y="140" font-family="Arial, sans-serif" font-size="80" font-weight="bold" text-anchor="middle" fill="white">M</text>
  <text x="128" y="200" font-family="Arial, sans-serif" font-size="24" text-anchor="middle" fill="white">MarkLens</text>
</svg>`

// 创建ICO文件内容（简化版本，实际应用中建议使用专业工具）
function createBasicIconFiles() {
  const publicDir = path.join(__dirname, '../public')
  
  // 确保public目录存在
  if (!fs.existsSync(publicDir)) {
    fs.mkdirSync(publicDir, { recursive: true })
  }
  
  // 写入SVG图标
  const svgPath = path.join(publicDir, 'favicon.svg')
  fs.writeFileSync(svgPath, svgIcon, 'utf8')
  console.log('✅ Created favicon.svg')
  
  // 创建一个简单的ICO文件说明
  const instructions = `
# 图标文件说明

为了完整的桌面应用体验，请创建以下图标文件：

## Windows (ICO格式)
- favicon.ico (256x256, 128x128, 64x64, 48x48, 32x32, 16x16)

## macOS (ICNS格式) 
- favicon.icns (包含多种尺寸：16x16到1024x1024)

## Linux (PNG格式)
- favicon.png (256x256)

## 在线工具推荐：
- https://www.icoconverter.com/ (SVG转ICO)
- https://iconverticons.com/online/ (各种格式转换)

## 使用现有的SVG文件
您可以使用生成的 favicon.svg 文件在上述工具中转换成所需格式。
`
  
  const instructionsPath = path.join(publicDir, 'ICON_INSTRUCTIONS.md')
  fs.writeFileSync(instructionsPath, instructions.trim(), 'utf8')
  console.log('📝 Created icon instructions')
}

createBasicIconFiles() 