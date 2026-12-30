import { useState, useEffect } from 'react'
import { CSpinner } from '@coreui/react-pro'
import {
  DEFAULT_RECREO_IMAGE,
  DEFAULT_RECREO_PUBLIC_IMAGE,
  getCachedUserPhoto,
  fetchAndCacheUserPhoto,
} from '@/utils/imageUtils'
import { ObtenerFotoPersona } from '@/Service/tab/Persona'

interface ClienteAvatarProps {
  idPersona?: string | number | null
  version?: string | null
  enabled?: boolean
  src?: string
  nombre?: string
  apellido?: string
  size?: number
  className?: string
}

export const ClienteAvatar = ({
  idPersona,
  version,
  enabled = true,
  src,
  nombre,
  apellido,
  size = 140,
  className = '',
}: ClienteAvatarProps) => {
  const cachedFoto = getCachedUserPhoto(idPersona, version)
  const [refreshTick, setRefreshTick] = useState(0)
  const [imgSrc, setImgSrc] = useState<string>(
    () => cachedFoto || (idPersona ? '' : src || DEFAULT_RECREO_IMAGE),
  )

  useEffect(() => {
    if (!idPersona || typeof window === 'undefined') return
    const targetKey = String(idPersona)
    const handleInvalidated = (e: Event) => {
      const detail = (e as CustomEvent<{ idPersona?: string }>).detail
      if (detail?.idPersona === targetKey) {
        setImgSrc('')
        setRefreshTick((prev) => prev + 1)
      }
    }
    window.addEventListener('biblio:user_photo_invalidated', handleInvalidated)
    return () => {
      window.removeEventListener('biblio:user_photo_invalidated', handleInvalidated)
    }
  }, [idPersona])

  useEffect(() => {
    let isMounted = true

    if (!idPersona) {
      setImgSrc(src || DEFAULT_RECREO_IMAGE)
      return
    }

    const cached = getCachedUserPhoto(idPersona, version)
    if (cached) {
      setImgSrc(cached)
      return
    }

    if (!enabled) {
      return
    }

    setImgSrc('')
    fetchAndCacheUserPhoto(idPersona, ObtenerFotoPersona, undefined, version).then((url) => {
      if (isMounted) {
        setImgSrc(url)
      }
    })

    return () => {
      isMounted = false
    }
  }, [idPersona, version, enabled, src, refreshTick])

  const fullName = `${nombre || ''} ${apellido || ''}`.trim()
  const resolvedSrc = cachedFoto || imgSrc

  if (idPersona && !resolvedSrc) {
    return (
      <div
        className={`rounded-circle mb-2 shadow-sm border-solid border-2 border-info bg-body-tertiary d-flex align-items-center justify-content-center ${className}`.trim()}
        style={{ width: `${size}px`, height: `${size}px` }}
      >
        <CSpinner variant="grow" color="info"   size='sm'/>
      </div>
    )
  }

  return (
    <img
      src={resolvedSrc || DEFAULT_RECREO_IMAGE}
      alt={fullName || 'Avatar de usuario'}
      className={`rounded-circle mb-2 shadow-sm border-solid border-2 border-info bg-white ${className}`.trim()}
      style={{ width: `${size}px`, height: `${size}px`, objectFit: 'cover' }}
      onError={() => {
        if (resolvedSrc !== DEFAULT_RECREO_IMAGE && resolvedSrc !== DEFAULT_RECREO_PUBLIC_IMAGE) {
          setImgSrc(DEFAULT_RECREO_IMAGE)
        } else if (resolvedSrc === DEFAULT_RECREO_IMAGE) {
          setImgSrc(DEFAULT_RECREO_PUBLIC_IMAGE)
        }
      }}
    />
  )
}

export default ClienteAvatar
