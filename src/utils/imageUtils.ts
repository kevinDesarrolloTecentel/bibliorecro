import recreoDefectoImg from '@/assets/images/recreo-defecto.png'

export const DEFAULT_RECREO_IMAGE = recreoDefectoImg
export const DEFAULT_RECREO_PUBLIC_IMAGE = '/recreo-defecto.png'

const PHOTO_CACHE_NAME = 'biblio-user-photos-v1'
const userPhotoCache = new Map<string, string>()
const userPhotoVersionCache = new Map<string, string>()
const userPhotoInFlight = new Map<string, Promise<string>>()

const buildCacheKeyUrl = (idKey: string): string => `/__biblio_photo_cache__/${encodeURIComponent(idKey)}`

const normalizeVersion = (version?: string | null): string =>
  version ? String(version).trim() : ''

const canUseCacheApi = (): boolean =>
  typeof window !== 'undefined' && typeof caches !== 'undefined'

export const getCachedUserPhoto = (
  idPersona?: string | number | null,
  version?: string | null,
): string | undefined => {
  if (idPersona === undefined || idPersona === null || idPersona === '') return undefined
  const key = String(idPersona)
  const cached = userPhotoCache.get(key)
  if (!cached) return undefined
  if (version !== undefined) {
    const cachedVersion = userPhotoVersionCache.get(key) ?? ''
    if (cachedVersion !== normalizeVersion(version)) {
      return undefined
    }
  }
  return cached
}

export const invalidateUserPhotoCache = (idPersona?: string | number | null): void => {
  if (idPersona === undefined || idPersona === null || idPersona === '') return
  const key = String(idPersona)
  const existing = userPhotoCache.get(key)
  if (existing && existing.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(existing)
    } catch {}
  }
  userPhotoCache.delete(key)
  userPhotoVersionCache.delete(key)
  userPhotoInFlight.delete(key)

  if (canUseCacheApi()) {
    caches
      .open(PHOTO_CACHE_NAME)
      .then((cache) => cache.delete(buildCacheKeyUrl(key)))
      .catch(() => {})
  }

  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent('biblio:user_photo_invalidated', { detail: { idPersona: key } }),
    )
  }
}

export const clearAllUserPhotoCache = (): void => {
  userPhotoCache.forEach((url) => {
    if (url.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(url)
      } catch {}
    }
  })
  userPhotoCache.clear()
  userPhotoVersionCache.clear()
  userPhotoInFlight.clear()

  if (canUseCacheApi()) {
    caches.delete(PHOTO_CACHE_NAME).catch(() => {})
  }
}

export const fetchAndCacheUserPhoto = async (
  idPersona: string | number,
  fetcher: (id: string | number, signal?: AbortSignal) => Promise<Blob>,
  signal?: AbortSignal,
  version?: string | null,
): Promise<string> => {
  const key = String(idPersona)
  const expectedVersion = version !== undefined ? normalizeVersion(version) : undefined

  const memCached = getCachedUserPhoto(key, version)
  if (memCached) return memCached

  const inFlight = userPhotoInFlight.get(key)
  if (inFlight) return inFlight

  const promise = (async () => {
    try {
      // 1. Intentar recuperar desde Cache API persistente (sobrevive a F5)
      if (canUseCacheApi()) {
        try {
          const cache = await caches.open(PHOTO_CACHE_NAME)
          const match = await cache.match(buildCacheKeyUrl(key))
          if (match) {
            const storedVersion = decodeURIComponent(
              match.headers.get('X-Photo-Version') || '',
            )
            const versionMatches =
              expectedVersion === undefined || storedVersion === expectedVersion

            if (versionMatches) {
              const blob = await match.blob()
              if (blob && blob.size > 0) {
                const objectUrl = URL.createObjectURL(blob)
                userPhotoCache.set(key, objectUrl)
                userPhotoVersionCache.set(key, storedVersion)
                return objectUrl
              }
            } else {
              await cache.delete(buildCacheKeyUrl(key))
            }
          }
        } catch {
          // Si Cache API no está disponible o falla, continúa a red
        }
      }

      if (signal?.aborted) {
        return DEFAULT_RECREO_IMAGE
      }

      // 2. Descargar desde el backend
      const blob = await fetcher(idPersona, signal)
      if (signal?.aborted) {
        return DEFAULT_RECREO_IMAGE
      }

      if (blob && blob.size > 0 && (!blob.type || blob.type.startsWith('image/'))) {
        const versionToSave = expectedVersion ?? ''

        if (canUseCacheApi()) {
          try {
            const cache = await caches.open(PHOTO_CACHE_NAME)
            const headers = new Headers({
              'Content-Type': blob.type || 'image/jpeg',
              'X-Photo-Version': encodeURIComponent(versionToSave),
            })
            await cache.put(buildCacheKeyUrl(key), new Response(blob, { headers }))
          } catch {
            // Ignorar errores de cuota de Cache API
          }
        }

        const objectUrl = URL.createObjectURL(blob)
        userPhotoCache.set(key, objectUrl)
        userPhotoVersionCache.set(key, versionToSave)
        return objectUrl
      }

      userPhotoCache.set(key, DEFAULT_RECREO_IMAGE)
      userPhotoVersionCache.set(key, expectedVersion ?? '')
      return DEFAULT_RECREO_IMAGE
    } catch (err: any) {
      if (
        signal?.aborted ||
        err?.name === 'CanceledError' ||
        err?.code === 'ERR_CANCELED' ||
        err?.response?.status === 429
      ) {
        return DEFAULT_RECREO_IMAGE
      }
      userPhotoCache.set(key, DEFAULT_RECREO_IMAGE)
      userPhotoVersionCache.set(key, expectedVersion ?? '')
      return DEFAULT_RECREO_IMAGE
    } finally {
      userPhotoInFlight.delete(key)
    }
  })()

  userPhotoInFlight.set(key, promise)
  return promise
}

export default {
  DEFAULT_RECREO_IMAGE,
  DEFAULT_RECREO_PUBLIC_IMAGE,
  getCachedUserPhoto,
  invalidateUserPhotoCache,
  clearAllUserPhotoCache,
  fetchAndCacheUserPhoto,
}
