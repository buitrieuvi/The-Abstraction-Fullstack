
export type AuthSession = { userId: string; name: string; userName: string; token: string }

export type AuthMode = 'login' | 'admin' | 'register' | 'forgot'

export type ApiLoginResult = { userId: string; name: string; userName?: string; token: string }
