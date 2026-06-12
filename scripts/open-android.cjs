const { spawn } = require('child_process')
const path = require('path')

const studioPath =
  process.env.CAPACITOR_ANDROID_STUDIO_PATH ||
  'D:\\Android\\Android Studio\\bin\\studio64.exe'
const projectDir = path.join(__dirname, '..', 'android')

const child = spawn(studioPath, [projectDir], {
  detached: true,
  stdio: 'ignore',
  windowsHide: true,
})

child.on('error', (err) => {
  console.error(
    `Unable to launch Android Studio at: ${studioPath}\n` +
      `Error: ${err.message}\n` +
      'You can configure this with the CAPACITOR_ANDROID_STUDIO_PATH environment variable.',
  )
  process.exit(1)
})

child.unref()
console.log('Opening Android project at: android')
