import { Capacitor } from '@capacitor/core'
import { Clipboard } from '@capacitor/clipboard'
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics'

const native = Capacitor.isNativePlatform()

// Haptics run only in the installed app; the web preview stays silent.
export const haptics = {
  selection: () => {
    if (native) void Haptics.impact({ style: ImpactStyle.Light })
  },
  success: () => {
    if (native) void Haptics.notification({ type: NotificationType.Success })
  },
  error: () => {
    if (native) void Haptics.notification({ type: NotificationType.Error })
  },
}

export const copyText = (text: string) => Clipboard.write({ string: text })
