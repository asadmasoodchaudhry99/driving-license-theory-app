import { useState } from 'react'
import type { Question } from '../types'
import type { MediaSource } from '../useProgress'

interface Props {
  question: Question
  source: MediaSource
}

/**
 * Renders any images / videos attached to a question.
 * - "online" uses the original media URLs from the dataset (storage.googleapis.com).
 * - "local" uses the repo's local paths (images/.., videos/..); copy those folders
 *   into /public to use this mode offline.
 */
export function Media({ question, source }: Props) {
  const hasImages = question.imageUrls.length > 0 || question.localImages.length > 0
  const hasVideos = question.videoUrls.length > 0 || question.localVideos.length > 0
  if (!hasImages && !hasVideos) return null

  const imgSrc = (i: number) =>
    source === 'online'
      ? question.imageUrls[i]
      : `${import.meta.env.BASE_URL}${question.localImages[i]}`
  const vidSrc = (i: number) =>
    source === 'online'
      ? question.videoUrls[i]
      : `${import.meta.env.BASE_URL}${question.localVideos[i]}`

  const imageCount = source === 'online' ? question.imageUrls.length : question.localImages.length
  const videoCount = source === 'online' ? question.videoUrls.length : question.localVideos.length

  return (
    <div className="media">
      {Array.from({ length: videoCount }).map((_, i) => (
        <VideoBlock key={`v${i}`} src={vidSrc(i)} />
      ))}
      {/* If a video exists, its poster image is usually redundant; still show standalone images */}
      {videoCount === 0 &&
        Array.from({ length: imageCount }).map((_, i) => (
          <ImageBlock key={`i${i}`} src={imgSrc(i)} />
        ))}
    </div>
  )
}

function VideoBlock({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Missing label="Video unavailable" src={src} />
  return (
    <div className="media-frame">
      <video
        controls
        playsInline
        preload="metadata"
        onError={() => setFailed(true)}
        className="media-video"
      >
        <source src={src} type="video/mp4" />
      </video>
    </div>
  )
}

function ImageBlock({ src }: { src: string }) {
  const [failed, setFailed] = useState(false)
  if (failed) return <Missing label="Image unavailable" src={src} />
  return (
    <div className="media-frame">
      <img
        src={src}
        alt="Question illustration"
        loading="lazy"
        onError={() => setFailed(true)}
        className="media-img"
      />
    </div>
  )
}

function Missing({ label, src }: { label: string; src: string }) {
  return (
    <div className="media-frame media-missing">
      <span>{label}</span>
      <code>{src}</code>
    </div>
  )
}
