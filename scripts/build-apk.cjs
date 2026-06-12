const { spawnSync } = require('child_process')
const path = require('path')
const fs = require('fs')

const javaHome = process.env.JAVA_HOME || 'D:\\Android\\Android Studio\\jbr'
const gradleHome = path.join(
  process.env.USERPROFILE || process.env.HOME,
  '.gradle',
  'wrapper',
  'dists',
  'gradle-8.2.1-all',
  'd8pvvlun5bx6sdtwqhf8y9z4b',
  'gradle-8.2.1',
)
const gradleBat = path.join(gradleHome, 'bin', 'gradle.bat')
const projectRoot = path.join(__dirname, '..')
const androidDir = path.join(projectRoot, 'android')
const apkPath = path.join(
  androidDir,
  'app',
  'build',
  'outputs',
  'apk',
  'debug',
  'app-debug.apk',
)

function readAppMeta() {
  const appTs = fs.readFileSync(
    path.join(projectRoot, 'src', 'constants', 'app.ts'),
    'utf8',
  )
  const nameMatch = appTs.match(
    /APP_DISPLAY_NAME\s*=\s*['"]([^'"]+)['"]/,
  )
  const versionMatch = appTs.match(/APP_VERSION\s*=\s*['"]([^'"]+)['"]/)
  return {
    displayName: nameMatch?.[1] ?? '乱七八糟打卡器',
    version: versionMatch?.[1] ?? '1.0',
  }
}

if (!fs.existsSync(gradleBat)) {
  console.error(
    'Gradle 未就绪。请先关闭 Android Studio，再运行 npm run android:apk',
  )
  process.exit(1)
}

const result = spawnSync(gradleBat, ['assembleDebug', '--no-daemon'], {
  cwd: androidDir,
  env: { ...process.env, JAVA_HOME: javaHome },
  stdio: 'inherit',
  shell: true,
})

if (result.status !== 0) {
  process.exit(result.status ?? 1)
}

if (!fs.existsSync(apkPath)) {
  console.error('构建完成但未找到 APK 文件')
  process.exit(1)
}

const { displayName, version } = readAppMeta()
const releaseDir = path.join(projectRoot, 'release')
fs.mkdirSync(releaseDir, { recursive: true })

const releaseName = `${displayName}-v${version}.apk`
const releasePath = path.join(releaseDir, releaseName)
fs.copyFileSync(apkPath, releasePath)

const sizeMb = (fs.statSync(releasePath).size / (1024 * 1024)).toFixed(2)
console.log(`\nAPK 已生成:`)
console.log(`  推荐发这个: ${releasePath}`)
console.log(`  原始路径:   ${apkPath}`)
console.log(`  大小: ${sizeMb} MB`)
console.log(`\n传到手机后若无法识别，请确认文件名以 .apk 结尾，并用「文件管理器」打开安装。`)
