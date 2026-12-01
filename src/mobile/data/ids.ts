// crypto.randomUUID needs iOS 15.4+ and a secure context; the app supports iOS 15.0 and Android 7.0 WebViews.
export const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
