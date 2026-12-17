export type Pose = 'sit' | 'blink' | 'pant' | 'tilt' | 'sleep'
export type Look = { pose: Pose; line: string }

declare module 'claude-code' {
  interface PluginState {
    'little-torben': { look: Look; isHidden: boolean }
  }
}
