const fs = require('fs')
const path = require('path')

// 确保electron目录在构建时被正确复制
function copyElectronFiles() {
  const electronDir = path.join(__dirname, '../electron')
  const distElectronDir = path.join(__dirname, '../dist-electron')
  
  // 创建目标目录
  if (!fs.existsSync(distElectronDir)) {
    fs.mkdirSync(distElectronDir, { recursive: true })
  }
  
  // 复制主进程文件
  fs.copyFileSync(
    path.join(electronDir, 'main.js'),
    path.join(distElectronDir, 'main.js')
  )
  
  // 复制预加载脚本
  fs.copyFileSync(
    path.join(electronDir, 'preload.js'),
    path.join(distElectronDir, 'preload.js')
  )
  
  console.log('✅ Electron files copied successfully')
}

// 创建基本图标（如果不存在）
function createBasicIcons() {
  const publicDir = path.join(__dirname, '../public')
  
  // 检查是否需要创建图标文件
  const iconFiles = ['favicon.ico', 'favicon.png', 'favicon.icns']
  const missingIcons = iconFiles.filter(icon => 
    !fs.existsSync(path.join(publicDir, icon))
  )
  
  if (missingIcons.length > 0) {
    console.log(`⚠️  Missing icon files: ${missingIcons.join(', ')}`)
    console.log('📝 Please create these icon files in the public/ directory for proper branding')
    console.log('   - favicon.ico (for Windows)')
    console.log('   - favicon.icns (for macOS)')
    console.log('   - favicon.png (for Linux)')
  } else {
    console.log('✅ All icon files found')
  }
}

// 主函数
function main() {
  console.log('🚀 Preparing Electron build...')
  
  copyElectronFiles()
  createBasicIcons()
  
  console.log('✨ Electron build preparation completed!')
  console.log('')
  console.log('Next steps:')
  console.log('  npm run electron:build:win   # 构建Windows版本')
  console.log('  npm run electron:build:mac   # 构建macOS版本')
  console.log('  npm run electron:build:linux # 构建Linux版本')
}

main() 