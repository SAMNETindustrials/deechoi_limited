'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  Cloud,
  Pause,
  Play,
  RotateCcw,
  SkipForward,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react'

export interface ChristmasCloudWelcomeProps {
  /** Path to the uploaded Christmas video with song */
  videoSrc?: string
  /** Brand or greeting title shown over the cloud welcome */
  brandName?: string
  /** Optional subtitle message */
  subtitle?: string
  /** Layout hint for desktop or mobile home pages */
  variant?: 'desktop' | 'mobile'
  /** Called when skipped or when the song/video finishes */
  onComplete?: () => void
  /** If true, shows once per browser session unless replayed */
  oncePerSession?: boolean
}

export default function ChristmasCloudWelcome({
  videoSrc = '/video_1.mp4',
  brandName = 'De-echoi Limited',
  subtitle = 'Calm Christmas Cloud Welcome • Enjoy the tinny melody',
  variant = 'desktop',
  onComplete,
  oncePerSession = false,
}: ChristmasCloudWelcomeProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)

  const [visible, setVisible] = useState(true)
  const [fadingOut, setFadingOut] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [hasEnded, setHasEnded] = useState(false)
  const [replayActive, setReplayActive] = useState(false)
  const [progress, setProgress] = useState(0)
  const [duration, setDuration] = useState(25.533)
  const [needsUserGesture, setNeedsUserGesture] = useState(false)

  const finishWelcome = () => {
    setFadingOut(true)
    if (oncePerSession && typeof window !== 'undefined') {
      sessionStorage.setItem('christmas_cloud_welcome_seen', '1')
    }
    window.setTimeout(() => {
      setVisible(false)
      onComplete?.()
    }, 450)
  }

  useEffect(() => {
    if (oncePerSession && typeof window !== 'undefined') {
      const seen = sessionStorage.getItem('christmas_cloud_welcome_seen')
      if (seen === '1') {
        setVisible(false)
        onComplete?.()
        return
      }
    }

    const vid = videoRef.current
    if (!vid) return

    // Open unmuted so the user hears the song right away; user can mute anytime
    vid.muted = false
    setIsMuted(false)

    const attemptPlay = async () => {
      try {
        await vid.play()
        setIsPlaying(true)
        setNeedsUserGesture(false)
      } catch {
        // Fallback: if browser blocks unmuted autoplay, show tap prompt without silencing user's unmute intent
        setIsPlaying(false)
        setNeedsUserGesture(true)
      }
    }

    attemptPlay()
  }, [oncePerSession, onComplete])

  const handleTogglePlayPause = async () => {
    const vid = videoRef.current
    if (!vid) return

    if (vid.paused || vid.ended) {
      if (vid.ended) {
        vid.currentTime = 0
        setHasEnded(false)
      }
      try {
        await vid.play()
        setIsPlaying(true)
        setNeedsUserGesture(false)
      } catch {
        setIsPlaying(false)
      }
    } else {
      vid.pause()
      setIsPlaying(false)
    }
  }

  const handleToggleMute = () => {
    const vid = videoRef.current
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (vid) {
      vid.muted = nextMuted
    }
  }

  // Top Replay button: activates replay mode and restarts the video from the beginning
  const handleTopReplayClick = async () => {
    const vid = videoRef.current
    setFadingOut(false)
    setVisible(true)
    setHasEnded(false)
    setReplayActive(true)
    setProgress(0)

    if (!vid) return
    vid.currentTime = 0
    vid.muted = isMuted

    try {
      await vid.play()
      setIsPlaying(true)
      setNeedsUserGesture(false)
    } catch {
      setIsPlaying(false)
      setNeedsUserGesture(true)
    }
  }

  const handleVideoEnded = () => {
    setIsPlaying(false)
    setHasEnded(true)
    setProgress(duration)

    if (replayActive && videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.muted = isMuted
      videoRef.current
        .play()
        .then(() => {
          setIsPlaying(true)
          setHasEnded(false)
        })
        .catch(() => {})
      return
    }

    finishWelcome()
  }

  const handleTimeUpdate = () => {
    const vid = videoRef.current
    if (!vid) return
    setProgress(vid.currentTime)
    if (vid.duration && !Number.isNaN(vid.duration)) {
      setDuration(vid.duration)
    }
  }

  const formatTime = (sec: number) => {
    const safe = Math.max(0, Math.floor(sec))
    const mins = Math.floor(safe / 60)
    const rem = safe % 60
    return `${mins}:${rem.toString().padStart(2, '0')}`
  }

  if (!visible) return null

  const progressPct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0

  return (
    <div
      role="dialog"
      aria-label="Christmas Cloud Welcome Screen"
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(180deg, #cfe8dc 0%, #e4f2eb 46%, #f2f7f5 100%)',
      }}
    >
      <style jsx>{`
        @keyframes cloudDriftSlow {
          0% {
            transform: translateX(-8%) translateY(0px);
          }
          50% {
            transform: translateX(8%) translateY(-5px);
          }
          100% {
            transform: translateX(-8%) translateY(0px);
          }
        }
        @keyframes cloudFloatGentle {
          0%,
          100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-9px);
          }
        }
        .cloud-drift {
          animation: cloudDriftSlow 18s ease-in-out infinite;
        }
        .cloud-float {
          animation: cloudFloatGentle 6s ease-in-out infinite;
        }
        .soft-cloud-video-blend {
          -webkit-mask-image: radial-gradient(
            ellipse 76% 80% at 50% 50%,
            rgba(0, 0, 0, 1) 58%,
            rgba(0, 0, 0, 0.72) 78%,
            rgba(0, 0, 0, 0) 100%
          );
          mask-image: radial-gradient(
            ellipse 76% 80% at 50% 50%,
            rgba(0, 0, 0, 1) 58%,
            rgba(0, 0, 0, 0.72) 78%,
            rgba(0, 0, 0, 0) 100%
          );
        }
      `}</style>

      {/* Soft Green & Cloud Backdrop Layers */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(167,243,208,0.55),rgba(240,253,244,0.2)_65%,transparent_100%)]" />

        <div className="cloud-drift absolute -top-5 left-3 text-emerald-100/80">
          <Cloud className="w-40 h-24 sm:w-56 sm:h-32 fill-white/85" />
        </div>
        <div
          className="cloud-drift absolute top-14 right-2 text-emerald-200/75"
          style={{ animationDelay: '-6s' }}
        >
          <Cloud className="w-44 h-24 sm:w-60 sm:h-32 fill-emerald-50/85" />
        </div>

        {/* Soft cloud bank framing the bottom */}
        <div className="cloud-float absolute -bottom-8 -left-6 text-white">
          <Cloud className="w-48 h-28 sm:w-64 sm:h-36 fill-white/95" />
        </div>
        <div
          className="cloud-float absolute -bottom-10 left-1/3 text-emerald-50"
          style={{ animationDelay: '-2.5s' }}
        >
          <Cloud className="w-52 h-32 sm:w-72 sm:h-40 fill-white" />
        </div>
        <div
          className="cloud-float absolute -bottom-8 -right-6 text-white"
          style={{ animationDelay: '-4s' }}
        >
          <Cloud className="w-48 h-28 sm:w-64 sm:h-36 fill-white/95" />
        </div>
      </div>

      {/* Top Bar: Calm Badge, Top Replay Toggle & Skip Button */}
      <div className="relative z-10 w-full max-w-4xl px-4 sm:px-6 pt-4 pb-2 flex items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-900/10 backdrop-blur-md text-emerald-950 text-xs font-bold border border-emerald-800/15">
          <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
          <span>Cloud Welcome</span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTopReplayClick}
            aria-pressed={replayActive}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-sm transition cursor-pointer border ${
              replayActive
                ? 'bg-emerald-700 text-white border-emerald-800'
                : 'bg-white/85 hover:bg-white text-emerald-950 border-emerald-900/15'
            }`}
            title="Restart video and keep replay active"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{replayActive ? 'Replay On' : 'Replay'}</span>
          </button>

          <button
            type="button"
            onClick={finishWelcome}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-950/90 hover:bg-emerald-950 text-white text-xs sm:text-sm font-bold shadow-md transition cursor-pointer"
          >
            <span>Skip</span>
            <SkipForward className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Center Stage: Title + Soft-Blended Video */}
      <div className="relative z-10 flex-1 w-full max-w-4xl px-4 sm:px-6 py-2 flex flex-col items-center justify-center gap-3.5">
        <div className="text-center space-y-0.5">
          <h1 className="text-xl sm:text-3xl font-extrabold tracking-tight text-emerald-950">
            Season&apos;s Greetings from {brandName} 🎄
          </h1>
          <p className="text-xs sm:text-sm text-emerald-900/80 font-medium">{subtitle}</p>
        </div>

        {/* Soft Green & Cloud Blended Video Stage (Tap to Pause / Play) */}
        <div
          onClick={handleTogglePlayPause}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === ' ' || e.key === 'Enter') {
              e.preventDefault()
              handleTogglePlayPause()
            }
          }}
          aria-label={isPlaying ? 'Tap video to pause' : 'Tap video to play'}
          className={`relative overflow-hidden soft-cloud-video-blend cursor-pointer select-none ${
            variant === 'mobile'
              ? 'w-full max-w-[320px] aspect-[9/15] max-h-[58vh]'
              : 'w-full max-w-[340px] sm:max-w-[380px] aspect-[9/15] max-h-[58vh]'
          }`}
        >
          <video
            ref={videoRef}
            src={videoSrc}
            playsInline
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleVideoEnded}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            className="w-full h-full object-cover"
          />

          {/* Soft green & cloud color wash so video merges gently into backdrop */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 50% 50%, rgba(167, 243, 208, 0.08) 45%, rgba(209, 250, 229, 0.35) 82%, rgba(236, 253, 245, 0.72) 100%)',
            }}
          />

          {needsUserGesture && !isPlaying && (
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2">
              <span className="w-14 h-14 rounded-full bg-emerald-800/90 text-white flex items-center justify-center shadow-lg">
                <Play className="w-6 h-6 fill-current ml-0.5" />
              </span>
              <span className="text-xs font-bold text-emerald-950 bg-white/85 backdrop-blur-xs px-3 py-1 rounded-full shadow-xs">
                Tap to Play Song &amp; Video
              </span>
            </div>
          )}
        </div>

        {/* Calm Audio/Song Progress & Controls */}
        <div className="w-full max-w-md rounded-2xl bg-emerald-950/80 backdrop-blur-md border border-emerald-200/25 px-4 py-3 text-white space-y-2.5 shadow-lg">
          <div className="flex items-center justify-between text-[11px] text-emerald-100/85 font-mono">
            <span>{formatTime(progress)}</span>
            <span>{hasEnded ? 'Song finished' : isPlaying ? 'Playing' : 'Paused'}</span>
            <span>{formatTime(duration)}</span>
          </div>

          <div className="w-full h-1.5 rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-300 transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTogglePlayPause}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-emerald-950 text-xs font-extrabold transition cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-3.5 h-3.5 fill-current" />
                    <span>Pause</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Play Song</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 text-xs font-semibold transition cursor-pointer"
                aria-label={isMuted ? 'Unmute song' : 'Mute song'}
                title={isMuted ? 'Unmute song' : 'Mute song'}
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-amber-300" />
                    <span>Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-emerald-300" />
                    <span>Unmuted</span>
                  </>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={() => setReplayActive((prev) => !prev)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                replayActive
                  ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/40'
                  : 'bg-white/5 text-emerald-100/75 hover:text-white'
              }`}
              title="Toggle whether replay stays active when the song ends"
            >
              Replay: {replayActive ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}