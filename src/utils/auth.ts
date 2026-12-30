import { UserData } from '@/slices/authSlice'
import { clearAllUserPhotoCache } from '@/utils/imageUtils'

export const USER_STORAGE_KEY = 'userData'


/**
 * Guarda los datos esenciales del usuario en storage
 */
export const saveUserStorage = (user: UserData): void => {
  if (!user || typeof window === 'undefined') return
  try {
    const ttlSeconds = Number(user.expires_in) > 0 ? Number(user.expires_in) : 3600
    const safeUser: UserData = {
      ID_USUARIO: user.ID_USUARIO,
      NICK_USUARIO: user.NICK_USUARIO,
      NOMBRES_USUARIO: user.NOMBRES_USUARIO,
      ESTADO_USUARIO: user.ESTADO_USUARIO,
      FECHA_REGISTRO: user.FECHA_REGISTRO,
      expires_in: ttlSeconds,
      expires_at: typeof user.expires_at === 'number' ? user.expires_at : Date.now() + ttlSeconds * 1000,
    }
    const serialized = JSON.stringify(safeUser)
    window.localStorage.setItem(USER_STORAGE_KEY, serialized)
  } catch (e) {
    console.error('[auth] Error guardando usuario en localStorage:', e)
  }
}

/**
 * Recupera los datos del usuario almacenados en localStorage
 */
export const getUserStorage = (): UserData | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(USER_STORAGE_KEY)

    if (!raw) return null

    const parsed = JSON.parse(raw)

    return parsed && typeof parsed === 'object' ? (parsed as UserData) : null
  } catch {
    return null
  }
}

/**
 * Verifica si un usuario se encuentra en estado activo en el sistema.
 */
export const isUserActive = (user?: UserData | null): boolean => {
  const targetUser: any = user || getUserStorage()
  if (!targetUser) return true

  const rawEstado = targetUser.ESTADO_USUARIO
  if (
    rawEstado !== undefined &&
    rawEstado !== null &&
    (String(rawEstado) === '0' || String(rawEstado).toLowerCase() === 'inactivo' || rawEstado === false)
  ) {
    return false
  }
  return true
}

/**
 * Valida si la sesión actual del usuario es válida localmente.
 */
export const isSessionValid = (user?: UserData | null): boolean => {
  const targetUser = user || getUserStorage()
  if (!targetUser) return false
  if (!isUserActive(targetUser)) return false
  if (typeof targetUser.expires_at === 'number' && Date.now() > targetUser.expires_at) {
    return false
  }
  return true
}

/**
 * Recupera los datos básicos del usuario autenticado desde el almacenamiento local.
 */
export const getStoredUser = (): UserData | null => {
  try {
    const parsed = getUserStorage()
    if (!parsed) return null

    const user: UserData = {
      ID_USUARIO: parsed.ID_USUARIO,
      NICK_USUARIO: parsed.NICK_USUARIO || '',
      NOMBRES_USUARIO: parsed.NOMBRES_USUARIO || '',
      ESTADO_USUARIO: parsed.ESTADO_USUARIO ?? 1,
      FECHA_REGISTRO: parsed.FECHA_REGISTRO || '',
      expires_in: Number(parsed.expires_in || 3600),
      expires_at: typeof parsed.expires_at === 'number' ? parsed.expires_at : undefined,
    }

    if (isSessionValid(user)) {
      return user
    }

    clearAuthSession()
    return null
  } catch (e) {
    console.error('[auth] Error recuperando usuario almacenado:', e)
    return null
  }
}

/**
 * Cierra la sesión activa y elimina los datos locales del usuario.
 */
export const clearAuthSession = (): void => {
  clearAllUserPhotoCache()
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(USER_STORAGE_KEY)
    } catch {}
  }
}
