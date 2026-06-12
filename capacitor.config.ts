import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.personal.habitcheckin',
  appName: '乱七八糟打卡器',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
  },
}

export default config
