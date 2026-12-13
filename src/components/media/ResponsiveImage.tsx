import type { CSSProperties } from 'react'
import { fallbackSrc, imageInfo, webpSrcSet } from '../../data/imageManifest'

type Loading = 'eager' | 'lazy'

export interface ResponsiveImageProps {
  src: string
  alt: string
  sizes?: string
  className?: string
  style?: CSSProperties
  loading?: Loading
  fetchPriority?: 'high' | 'low' | 'auto'
  decoding?: 'async' | 'sync' | 'auto'
  width?: number
  height?: number
  draggable?: boolean
}

/**
 * Serves the generated WebP derivatives with the original JPG as a fallback.
 * Intrinsic dimensions are always present so lazy images reserve their space.
 */
export default function ResponsiveImage({
  src,
  alt,
  sizes = '100vw',
  className,
  style,
  loading = 'lazy',
  fetchPriority = 'auto',
  decoding = 'async',
  width,
  height,
  draggable = false,
}: ResponsiveImageProps) {
  const info = imageInfo(src)
  const srcSet = webpSrcSet(src)
  const fallback = fallbackSrc(src)
  const intrinsicWidth = width ?? info?.width
  const intrinsicHeight = height ?? info?.height

  return (
    <picture>
      {srcSet ? <source type="image/webp" srcSet={srcSet} sizes={sizes} /> : null}
      <img
        src={fallback}
        alt={alt}
        width={intrinsicWidth}
        height={intrinsicHeight}
        sizes={srcSet ? sizes : undefined}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        draggable={draggable}
        className={className}
        style={style}
      />
    </picture>
  )
}
