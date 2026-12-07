'use client'

import React, { useState, useEffect, useRef } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { StorefrontHeader } from '@/components/storefront/header'
import { CustomerReviewsSection } from '@/components/storefront/customer-reviews'
import { WaitlistCountdownSection } from '@/components/storefront/waitlist-hero'
import {
  ArrowRight,
  Zap,
  ChevronRight,
  Utensils,
  Pizza,
  Drumstick,
  Navigation,
  MapPin,
  Cake,
  Share2,
  X,
  MessageCircle,
  Instagram,
  Facebook,
  Phone,
  Sparkles,
  Loader2,
  ShoppingBag,
  ArrowUpRight,
  Clock,
  HelpCircle,
  Truck,
  AlertTriangle,
  Plane,
  Cloud,
  SkipForward,
  Volume2,
  VolumeX,
  RotateCcw,
  Play
} from 'lucide-react'

import { ProductCard } from '@/components/storefront/product-card'
import { ProductDetailModal } from '@/components/storefront/product-detail-modal'
import EventPromoModal from '@/components/storefront/event-promo-modal'
import { Button } from '@/components/ui/button'

interface Product {
  id: string
  name: string
  description: string
  price: number
  image_url: string | null
  in_stock: boolean
  category: string
  is_time_bound?: boolean
  available_from?: string | null
  available_to?: string | null
  menu_section?: string | null
}

const HERO_IMAGES = [
  {
    src: '/mobile_bike.png',
    alt: 'Delivery Rider'
  },
  {
    src: '/deechoi_brand.png',
    alt: 'Fresh Delicious Meals'
  },
  {
    src: '/web_bike.png',
    alt: 'Tasty Gourmet Burger'
  }
]

const SOCIAL_HANDLES = [
  {
    name: 'WhatsApp',
    href: 'https://wa.me/2347031385337',
    icon: <MessageCircle className="w-5 h-5" />,
    color: 'bg-emerald-600 hover:bg-emerald-700 text-white'
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com/deechoi01',
    icon: <Instagram className="w-5 h-5" />,
    color: 'bg-pink-600 hover:bg-pink-700 text-white'
  },
  {
    name: 'TikTok',
    href: 'https://tiktok.com/@deechoi01',
    icon: (
      <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 1 1-5.2-1.74 2.89 2.89 0 0 1 2.31-2.81V7.65a6.34 6.34 0 0 0-1 .08 6.34 6.34 0 1 0 7.34 6.27V9.07a8.28 8.28 0 0 0 4.77 1.52v-3.9a4.85 4.85 0 0 1-1-.00z" />
      </svg>
    ),
    color: 'bg-slate-900 hover:bg-black text-white'
  },
  {
    name: 'Facebook',
    href: 'https://facebook.com/deechoiltd',
    icon: <Facebook className="w-5 h-5" />,
    color: 'bg-blue-600 hover:bg-blue-700 text-white'
  },
  {
    name: 'Call Us',
    href: 'tel:+2347031385337',
    icon: <Phone className="w-4 h-4" />,
    color: 'bg-amber-500 hover:bg-amber-600 text-white'
  }
]

/**
 * Dancing Santa that moves smoothly to the rhythm/tone of the song while playing
 */
function SongRhythmDancingSanta({ isPlaying }: { isPlaying: boolean }) {
  const santaRef = useRef<SVGGElement | null>(null)
  const leftLegRef = useRef<SVGGElement | null>(null)
  const rightLegRef = useRef<SVGGElement | null>(null)
  const leftArmRef = useRef<SVGGElement | null>(null)
  const rightArmRef = useRef<SVGGElement | null>(null)

  useEffect(() => {
    let rafId: number
    let beatPhase = 0

    const tick = () => {
      // Tinny holiday melody tempo (~124 BPM feel when playing, gentle idle when paused)
      const tempo = isPlaying ? 0.135 : 0.02
      beatPhase += tempo

      const bounce = isPlaying
        ? Math.abs(Math.sin(beatPhase * 2)) * 10
        : Math.abs(Math.sin(beatPhase)) * 2
      const grooveX = isPlaying ? Math.sin(beatPhase) * 14 : Math.sin(beatPhase) * 3
      const tilt = isPlaying ? Math.sin(beatPhase * 2) * 9 : Math.sin(beatPhase) * 2
      const step = isPlaying ? Math.sin(beatPhase * 2) * 5 : 0
      const armSwing = isPlaying ? Math.sin(beatPhase * 4) * 28 : Math.sin(beatPhase) * 6

      if (santaRef.current) {
        santaRef.current.setAttribute(
          'transform',
          `translate(${84 + grooveX}, ${126 - bounce}) rotate(${tilt})`
        )
      }
      if (leftLegRef.current) {
        leftLegRef.current.setAttribute('transform', `translate(0, ${step})`)
      }
      if (rightLegRef.current) {
        rightLegRef.current.setAttribute('transform', `translate(0, ${-step})`)
      }
      if (leftArmRef.current) {
        leftArmRef.current.setAttribute('transform', `rotate(${-24 - armSwing}, -13, -24)`)
      }
      if (rightArmRef.current) {
        rightArmRef.current.setAttribute('transform', `rotate(${24 + armSwing}, 13, -24)`)
      }

      rafId = requestAnimationFrame(tick)
    }

    rafId = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafId)
  }, [isPlaying])

  return (
    <div className="pointer-events-none absolute bottom-10 inset-x-0 z-20 flex justify-center">
      <svg
        viewBox="0 0 168 138"
        width={168}
        height={138}
        className="w-40 h-32 drop-shadow-[0_10px_18px_rgba(6,78,59,0.28)] overflow-visible"
        aria-hidden="true"
      >
        <ellipse cx="84" cy="131" rx="28" ry="5" fill="rgba(6, 95, 70, 0.22)" />

        <g ref={santaRef} transform="translate(84, 126)">
          {/* Boots */}
          <g ref={leftLegRef}>
            <rect x="-12" y="-9" width="10" height="11" rx="3.5" fill="#4a2511" />
            <rect x="-12.5" y="-11" width="11" height="3" rx="1.5" fill="#ffffff" />
          </g>
          <g ref={rightLegRef}>
            <rect x="2" y="-9" width="10" height="11" rx="3.5" fill="#4a2511" />
            <rect x="1.5" y="-11" width="11" height="3" rx="1.5" fill="#ffffff" />
          </g>

          {/* Suit */}
          <rect x="-16" y="-34" width="32" height="25" rx="10" fill="#dc2626" />
          <rect x="-2" y="-33" width="4" height="23.5" fill="#ffffff" />
          <rect x="-17.5" y="-12" width="35" height="4.5" rx="2.2" fill="#ffffff" />

          {/* Belt */}
          <rect x="-16.2" y="-21" width="32.4" height="5" fill="#3f1d0b" />
          <rect
            x="-4.5"
            y="-21.5"
            width="9"
            height="6"
            rx="1.2"
            fill="none"
            stroke="#facc15"
            strokeWidth="2"
          />

          {/* Dancing Arms */}
          <g ref={leftArmRef}>
            <path
              d="M -14 -27 Q -24 -36 -21 -22"
              fill="none"
              stroke="#dc2626"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="-21" cy="-21" r="3.6" fill="#fbcfe8" />
          </g>
          <g ref={rightArmRef}>
            <path
              d="M 14 -27 Q 24 -36 21 -22"
              fill="none"
              stroke="#dc2626"
              strokeWidth="6"
              strokeLinecap="round"
            />
            <circle cx="21" cy="-21" r="3.6" fill="#fbcfe8" />
          </g>

          {/* Head & Cheerful Face */}
          <circle cx="0" cy="-43" r="12" fill="#fbcfe8" />
          <circle cx="-6.8" cy="-41" r="2.8" fill="rgba(244, 114, 182, 0.55)" />
          <circle cx="6.8" cy="-41" r="2.8" fill="rgba(244, 114, 182, 0.55)" />
          <circle cx="0" cy="-42" r="2.6" fill="#fda4af" />
          <circle cx="-4.3" cy="-44.8" r="1.8" fill="#1e293b" />
          <circle cx="4.3" cy="-44.8" r="1.8" fill="#1e293b" />

          {/* Beard */}
          <path d="M -11.5 -37 A 11.5 11.5 0 0 0 11.5 -37 Z" fill="#ffffff" />
          <circle cx="-5.5" cy="-38.5" r="5.2" fill="#ffffff" />
          <circle cx="5.5" cy="-38.5" r="5.2" fill="#ffffff" />

          {/* Santa Hat */}
          <path d="M -12 -50.5 Q 0 -70 18 -52.5 L 12 -49 Z" fill="#dc2626" />
          <rect x="-13.5" y="-53" width="27" height="5" rx="2.5" fill="#ffffff" />
          <circle cx="19" cy="-52" r="4.3" fill="#ffffff" />
        </g>
      </svg>
    </div>
  )
}

/**
 * Soft Green & Cloud Blended Welcome
 * - Starts unmuted on open (user can mute anytime)
 * - Video edges blend softly into soft green & cloud background
 * - Tap video to pause / tap again to play
 * - Top Replay button restarts from 0:00 and toggles active replay mode
 * - Dancing Santa moves to the song rhythm with no "Almost there" text
 */
function ChristmasCloudTinnyWelcome({
  isOpen,
  onClose,
  videoSrc = '/video_1.mp4',
}: {
  isOpen: boolean
  onClose: () => void
  videoSrc?: string
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [fadingOut, setFadingOut] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [replayActive, setReplayActive] = useState(false)
  const [needsUserGesture, setNeedsUserGesture] = useState(false)

  const dismissWelcome = () => {
    setFadingOut(true)
    window.setTimeout(() => {
      setFadingOut(false)
      onClose()
    }, 450)
  }

  useEffect(() => {
    if (!isOpen) return
    setFadingOut(false)
    setNeedsUserGesture(false)

    const vid = videoRef.current
    if (!vid) return

    vid.currentTime = 0
    vid.muted = false
    setIsMuted(false)

    const attemptPlay = async () => {
      try {
        await vid.play()
        setIsPlaying(true)
        setNeedsUserGesture(false)
      } catch {
        setIsPlaying(false)
        setNeedsUserGesture(true)
      }
    }

    if (vid.readyState >= 2) {
      attemptPlay()
    } else {
      vid.addEventListener('canplay', attemptPlay, { once: true })
    }

    return () => {
      vid.removeEventListener('canplay', attemptPlay)
    }
  }, [isOpen])

  const handleVideoTap = async (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation()
    const vid = videoRef.current
    if (!vid) return

    if (vid.paused || vid.ended) {
      if (vid.ended) vid.currentTime = 0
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

  const handleToggleSound = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const vid = videoRef.current
    const nextMuted = !isMuted
    setIsMuted(nextMuted)
    if (vid) {
      vid.muted = nextMuted
      if (!nextMuted && (vid.paused || vid.ended)) {
        if (vid.ended) vid.currentTime = 0
        try {
          await vid.play()
          setIsPlaying(true)
          setNeedsUserGesture(false)
        } catch {
          // Ignore play interruption
        }
      }
    }
  }

  const handleTopReplayClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation()
    const vid = videoRef.current
    setFadingOut(false)
    setReplayActive(true)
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
    if (replayActive && videoRef.current) {
      videoRef.current.currentTime = 0
      videoRef.current.muted = isMuted
      videoRef.current
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
      return
    }
    dismissWelcome()
  }

  if (!isOpen) return null

  return (
    <div
      role="dialog"
      aria-label="Christmas Cloud Welcome"
      className={`fixed inset-0 z-50 w-screen h-screen flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        fadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(180deg, #cde7da 0%, #e3f2ea 50%, #f1f7f4 100%)',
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
            transform: translateY(-8px);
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
            ellipse 78% 82% at 50% 50%,
            rgba(0, 0, 0, 1) 56%,
            rgba(0, 0, 0, 0.72) 78%,
            rgba(0, 0, 0, 0) 100%
          );
          mask-image: radial-gradient(
            ellipse 78% 82% at 50% 50%,
            rgba(0, 0, 0, 1) 56%,
            rgba(0, 0, 0, 0.72) 78%,
            rgba(0, 0, 0, 0) 100%
          );
        }
      `}</style>

      {/* Soft Green & Cloud Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(167,243,208,0.55),rgba(236,253,245,0.25)_65%,transparent_100%)]" />
        <div className="cloud-drift absolute top-12 left-3 text-emerald-100/85">
          <Cloud className="w-36 h-20 fill-white/85" />
        </div>
        <div
          className="cloud-drift absolute top-20 right-3 text-emerald-200/80"
          style={{ animationDelay: '-6s' }}
        >
          <Cloud className="w-40 h-24 fill-emerald-50/85" />
        </div>
        <div className="cloud-float absolute -bottom-8 -left-6 text-white">
          <Cloud className="w-44 h-28 fill-white/95" />
        </div>
        <div
          className="cloud-float absolute -bottom-10 left-1/3 text-emerald-50"
          style={{ animationDelay: '-2.5s' }}
        >
          <Cloud className="w-48 h-32 fill-white" />
        </div>
        <div
          className="cloud-float absolute -bottom-8 -right-6 text-white"
          style={{ animationDelay: '-4s' }}
        >
          <Cloud className="w-44 h-28 fill-white/95" />
        </div>
      </div>

      {/* Top Controls: Mute/Unmute, Replay Toggle & Skip */}
      <div className="relative z-10 w-full px-4 pt-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleToggleSound}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-950/75 hover:bg-emerald-950 text-white text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-3.5 h-3.5 text-amber-300" />
              <span>Muted</span>
            </>
          ) : (
            <>
              <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
              <span>Sound On</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleTopReplayClick}
            aria-pressed={replayActive}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold shadow-xs transition cursor-pointer border ${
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
            onClick={(e) => {
              e.stopPropagation()
              dismissWelcome()
            }}
            className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full bg-emerald-950/80 hover:bg-emerald-950 text-white text-xs font-semibold backdrop-blur-xs transition cursor-pointer"
          >
            <span>Skip</span>
            <SkipForward className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Full-Screen Soft-Blended Video (Tap to Pause / Play) */}
      <div
        onClick={handleVideoTap}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === ' ' || e.key === 'Enter') {
            e.preventDefault()
            handleVideoTap(e as unknown as React.MouseEvent<HTMLDivElement>)
          }
        }}
        aria-label={isPlaying ? 'Tap video to pause' : 'Tap video to play'}
        className="relative z-10 flex-1 w-full h-full flex items-center justify-center overflow-hidden soft-cloud-video-blend cursor-pointer select-none"
      >
        <video
          ref={videoRef}
          src={videoSrc}
          playsInline
          preload="auto"
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onEnded={handleVideoEnded}
          className="w-full h-full object-cover"
        />

        {/* Soft green & cloud edge wash so borders blend smoothly into the page */}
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

      {/* Santa Dancing to the Song Tone */}
      <SongRhythmDancingSanta isPlaying={isPlaying} />
    </div>
  )
}

/**
 * 1. Falling Glowing Light Trails (Inspired by Image 1)
 */
function FallingChristmasLights() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || 280)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth
      height = canvas.height = canvas.parentElement?.clientHeight || 280
    }

    window.addEventListener('resize', handleResize)

    const colors = [
      { head: '#60a5fa', tail: 'rgba(59, 130, 246, 0)' },
      { head: '#fbbf24', tail: 'rgba(245, 158, 11, 0)' },
      { head: '#34d399', tail: 'rgba(16, 185, 129, 0)' },
      { head: '#f87171', tail: 'rgba(239, 68, 68, 0)' },
      { head: '#ffffff', tail: 'rgba(255, 255, 255, 0)' },
    ]

    interface Streak {
      x: number
      y: number
      length: number
      speed: number
      width: number
      color: { head: string; tail: string }
    }

    interface Star {
      x: number
      y: number
      radius: number
      alpha: number
      delta: number
    }

    const streakCount = Math.min(28, Math.floor(width / 16))
    const streaks: Streak[] = Array.from({ length: streakCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      length: 28 + Math.random() * 65,
      speed: 1.0 + Math.random() * 1.8,
      width: 1.2 + Math.random() * 1.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    const stars: Star[] = Array.from({ length: 36 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.2,
      alpha: Math.random(),
      delta: 0.015 + Math.random() * 0.02,
    }))

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      stars.forEach((star) => {
        star.alpha += star.delta
        if (star.alpha >= 1 || star.alpha <= 0.15) {
          star.delta = -star.delta
        }
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.75})`
        ctx.fill()
      })

      streaks.forEach((s) => {
        s.y += s.speed
        if (s.y - s.length > height) {
          s.y = -15
          s.x = Math.random() * width
          s.color = colors[Math.floor(Math.random() * colors.length)]
        }

        const gradient = ctx.createLinearGradient(s.x, s.y - s.length, s.x, s.y)
        gradient.addColorStop(0, s.color.tail)
        gradient.addColorStop(0.75, s.color.head)
        gradient.addColorStop(1, '#ffffff')

        ctx.beginPath()
        ctx.strokeStyle = gradient
        ctx.lineWidth = s.width
        ctx.lineCap = 'round'
        ctx.moveTo(s.x, s.y - s.length)
        ctx.lineTo(s.x, s.y)
        ctx.stroke()

        ctx.save()
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.width * 1.6, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
        ctx.shadowColor = s.color.head
        ctx.shadowBlur = 10
        ctx.fill()
        ctx.restore()
      })

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-[1]"
      aria-hidden="true"
    />
  )
}

/**
 * 2. Static Standing Spiral Tree with Circular Blinking Lights (Inspired by Image 2)
 */
function GlowingSpiralTree() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    const width = (canvas.width = 180)
    const height = (canvas.height = 220)

    const totalDots = 120
    const turns = 5.0
    const topY = 22
    const bottomY = 200
    const maxRadius = 68
    const centerX = width / 2

    let phase = 0

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      phase -= 0.08

      const starPulse = 0.8 + Math.sin(phase * 1.5) * 0.2
      ctx.save()
      ctx.beginPath()
      ctx.arc(centerX, topY - 7, 3 * starPulse, 0, Math.PI * 2)
      ctx.fillStyle = '#fef08a'
      ctx.shadowColor = '#facc15'
      ctx.shadowBlur = 14
      ctx.fill()
      ctx.restore()

      for (let strand = 0; strand < 2; strand++) {
        const strandOffset = strand * Math.PI
        const isGreen = strand === 0

        for (let i = 0; i < totalDots; i++) {
          const progress = i / totalDots
          const angle = progress * turns * Math.PI * 2 + strandOffset
          const radius = Math.pow(progress, 0.92) * maxRadius

          const x = centerX + Math.cos(angle) * radius
          const y = topY + progress * (bottomY - topY) + Math.sin(angle) * (radius * 0.16)
          const depth = Math.sin(angle)

          const wave = Math.sin(i * 0.28 + phase)
          const blinkIntensity = Math.max(0.15, (wave + 1) / 2)
          const depthScale = 0.65 + ((depth + 1) / 2) * 0.55

          const dotRadius = (1.2 + blinkIntensity * 1.4) * depthScale
          const alpha = (0.25 + blinkIntensity * 0.75) * (depth < 0 ? 0.55 : 1)

          ctx.save()
          ctx.beginPath()
          ctx.arc(x, y, dotRadius, 0, Math.PI * 2)

          if (isGreen) {
            ctx.fillStyle =
              blinkIntensity > 0.78
                ? `rgba(167, 243, 208, ${alpha})`
                : `rgba(16, 185, 129, ${alpha})`
            ctx.shadowColor = '#10b981'
          } else {
            ctx.fillStyle =
              blinkIntensity > 0.78
                ? `rgba(254, 202, 202, ${alpha})`
                : `rgba(239, 68, 68, ${alpha})`
            ctx.shadowColor = '#ef4444'
          }

          ctx.shadowBlur = blinkIntensity > 0.65 ? 10 : 3
          ctx.fill()
          ctx.restore()
        }
      }

      animationFrameId = requestAnimationFrame(render)
    }

    render()

    return () => cancelAnimationFrame(animationFrameId)
  }, [])

  return (
    <div className="relative flex items-center justify-center select-none pointer-events-none">
      <div className="absolute w-28 h-28 bg-emerald-500/15 rounded-full blur-2xl" />
      <div className="absolute w-24 h-24 bg-red-500/15 rounded-full blur-xl translate-y-4" />
      <canvas
        ref={canvasRef}
        className="w-[155px] h-auto relative z-10 drop-shadow-[0_0_12px_rgba(16,185,129,0.25)]"
        aria-label="Glowing Spiral Christmas Tree"
      />
    </div>
  )
}

interface BurstGiftItem {
  id: number
  dx: number
  dy: number
  rot: number
  boxColor: string
  ribbonColor: string
}

interface BurstFlowerBubbleItem {
  id: number
  dx: number
  dy: number
  petalColor: string
  centerColor: string
}

/**
 * 3. Larger, Hand-Draggable & Scroll-Walking Santa Claus with Tap Dance, Wave, Gift Boxes & Flower Bubbles
 */
function WalkingSantaCompanion() {
  const santaGroupRef = useRef<SVGGElement | null>(null)
  const leftLegRef = useRef<SVGGElement | null>(null)
  const rightLegRef = useRef<SVGGElement | null>(null)
  const leftArmRef = useRef<SVGGElement | null>(null)
  const rightArmRef = useRef<SVGGElement | null>(null)

  const lastScrollYRef = useRef<number>(0)
  const walkEnergyRef = useRef<number>(0)
  const danceTimerRef = useRef<number>(0)
  const burstIdCounterRef = useRef<number>(1)

  const dragStateRef = useRef<{
    active: boolean
    moved: boolean
    startX: number
    startY: number
    originLeft: number
    originTop: number
  }>({
    active: false,
    moved: false,
    startX: 0,
    startY: 0,
    originLeft: 0,
    originTop: 0,
  })

  const [pos, setPos] = useState<{ left: number; top: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [giftBurst, setGiftBurst] = useState<BurstGiftItem[]>([])
  const [flowerBurst, setFlowerBurst] = useState<BurstFlowerBubbleItem[]>([])

  const BOX_W = 144
  const BOX_H = 148

  useEffect(() => {
    const clampPos = (left: number, top: number) => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 390
      const vh = typeof window !== 'undefined' ? window.innerHeight : 844
      const maxLeft = Math.max(8, vw - BOX_W - 8)
      const maxTop = Math.max(88, vh - BOX_H - 16)
      return {
        left: Math.min(Math.max(8, left), maxLeft),
        top: Math.min(Math.max(88, top), maxTop),
      }
    }

    setPos((prev) => {
      if (prev) return clampPos(prev.left, prev.top)
      return clampPos(window.innerWidth - BOX_W - 10, window.innerHeight - BOX_H - 135)
    })

    const onResize = () => {
      setPos((prev) => {
        if (!prev) return null
        return clampPos(prev.left, prev.top)
      })
    }

    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const triggerCelebration = () => {
    danceTimerRef.current = 1.0

    const boxPalette = [
      { box: '#ef4444', ribbon: '#facc15' },
      { box: '#10b981', ribbon: '#fef08a' },
      { box: '#3b82f6', ribbon: '#f8fafc' },
      { box: '#f59e0b', ribbon: '#dc2626' },
    ]
    const flowerPalette = [
      { petal: '#f472b6', center: '#fde047' },
      { petal: '#c084fc', center: '#fef08a' },
      { petal: '#fb7185', center: '#fef9c3' },
      { petal: '#38bdf8', center: '#fef08a' },
      { petal: '#fbbf24', center: '#ffffff' },
    ]

    const baseId = burstIdCounterRef.current
    burstIdCounterRef.current += 20

    const newGifts: BurstGiftItem[] = Array.from({ length: 4 }, (_, idx) => {
      const palette = boxPalette[idx % boxPalette.length]
      return {
        id: baseId + idx,
        dx: -28 - idx * 14 - Math.random() * 10,
        dy: -24 - Math.random() * 28,
        rot: -25 - Math.random() * 35,
        boxColor: palette.box,
        ribbonColor: palette.ribbon,
      }
    })

    const newFlowers: BurstFlowerBubbleItem[] = Array.from({ length: 6 }, (_, idx) => {
      const palette = flowerPalette[idx % flowerPalette.length]
      return {
        id: baseId + 10 + idx,
        dx: -16 - (idx % 3) * 18 + (Math.random() - 0.5) * 14,
        dy: -48 - idx * 8 - Math.random() * 14,
        petalColor: palette.petal,
        centerColor: palette.center,
      }
    })

    setGiftBurst(newGifts)
    setFlowerBurst(newFlowers)

    window.setTimeout(() => {
      setGiftBurst((prev) => prev.filter((item) => !newGifts.some((g) => g.id === item.id)))
      setFlowerBurst((prev) => prev.filter((item) => !newFlowers.some((f) => f.id === item.id)))
    }, 1450)
  }

  useEffect(() => {
    let animationFrameId: number
    let stepCycle = 0

    const handleScroll = () => {
      const currentY = window.scrollY || window.pageYOffset || 0
      const delta = Math.abs(currentY - lastScrollYRef.current)
      lastScrollYRef.current = currentY
      walkEnergyRef.current = Math.min(2.0, walkEnergyRef.current + Math.min(1.0, delta * 0.025))
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    const animate = () => {
      walkEnergyRef.current *= 0.92
      if (danceTimerRef.current > 0) {
        danceTimerRef.current = Math.max(0, danceTimerRef.current - 0.0065)
      }

      const isDancing = danceTimerRef.current > 0
      const speed = 0.055 + walkEnergyRef.current * 0.14 + (isDancing ? 0.16 : 0)
      stepCycle += speed

      const bobY =
        Math.abs(Math.sin(stepCycle * 2)) * (2.6 + walkEnergyRef.current * 2.2 + (isDancing ? 4.5 : 0))
      const swayX = isDancing ? Math.sin(stepCycle * 1.5) * 5 : 0
      const tilt = isDancing
        ? Math.sin(stepCycle * 2) * 5.5
        : Math.sin(stepCycle) * (1.8 + walkEnergyRef.current * 1.5)
      const legOffset = Math.sin(stepCycle * 2) * (3.2 + walkEnergyRef.current * 2.6 + (isDancing ? 3 : 0))

      if (santaGroupRef.current) {
        santaGroupRef.current.setAttribute(
          'transform',
          `translate(${72 + swayX}, ${112 - bobY}) rotate(${tilt})`
        )
      }

      if (leftLegRef.current) {
        leftLegRef.current.setAttribute('transform', `translate(0, ${legOffset})`)
      }
      if (rightLegRef.current) {
        rightLegRef.current.setAttribute('transform', `translate(0, ${-legOffset})`)
      }

      if (leftArmRef.current && rightArmRef.current) {
        if (isDancing) {
          const wave = Math.sin(stepCycle * 5) * 20
          leftArmRef.current.setAttribute('transform', `rotate(${-26 - wave}, -12, -23)`)
          rightArmRef.current.setAttribute('transform', `rotate(${26 + wave}, 12, -23)`)
        } else {
          leftArmRef.current.setAttribute('transform', 'rotate(0, -12, -23)')
          rightArmRef.current.setAttribute('transform', 'rotate(0, 12, -23)')
        }
      }

      animationFrameId = requestAnimationFrame(animate)
    }

    animate()

    return () => {
      cancelAnimationFrame(animationFrameId)
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  useEffect(() => {
    const onWindowPointerMove = (e: PointerEvent) => {
      const ds = dragStateRef.current
      if (!ds.active) return

      const dx = e.clientX - ds.startX
      const dy = e.clientY - ds.startY

      if (Math.abs(dx) > 6 || Math.abs(dy) > 6) {
        ds.moved = true
      }

      const vw = window.innerWidth
      const vh = window.innerHeight
      const nextLeft = Math.min(Math.max(8, ds.originLeft + dx), Math.max(8, vw - BOX_W - 8))
      const nextTop = Math.min(Math.max(88, ds.originTop + dy), Math.max(88, vh - BOX_H - 16))

      setPos({ left: nextLeft, top: nextTop })
    }

    const onWindowPointerUp = () => {
      const ds = dragStateRef.current
      if (!ds.active) return

      const wasTap = !ds.moved
      ds.active = false
      setIsDragging(false)

      if (wasTap) {
        triggerCelebration()
      }
    }

    window.addEventListener('pointermove', onWindowPointerMove)
    window.addEventListener('pointerup', onWindowPointerUp)
    window.addEventListener('pointercancel', onWindowPointerUp)

    return () => {
      window.removeEventListener('pointermove', onWindowPointerMove)
      window.removeEventListener('pointerup', onWindowPointerUp)
      window.removeEventListener('pointercancel', onWindowPointerUp)
    }
  }, [])

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pos) return
    dragStateRef.current = {
      active: true,
      moved: false,
      startX: e.clientX,
      startY: e.clientY,
      originLeft: pos.left,
      originTop: pos.top,
    }
    setIsDragging(true)
  }

  if (!pos) return null

  return (
    <div
      onPointerDown={handlePointerDown}
      style={{
        left: `${pos.left}px`,
        top: `${pos.top}px`,
        touchAction: 'none',
      }}
      role="button"
      tabIndex={0}
      aria-label="Drag Santa or tap for Christmas gifts and flowers"
      className={`fixed z-30 select-none flex flex-col items-center cursor-grab active:cursor-grabbing transition-transform duration-150 ${
        isDragging ? 'scale-105' : 'hover:scale-[1.03]'
      }`}
    >
      <div className="bg-[#072d1d]/95 text-amber-300 border border-amber-400/50 backdrop-blur-sm text-[9px] font-extrabold px-2 py-0.5 rounded-full shadow-md -mb-2.5 tracking-wide whitespace-nowrap relative z-20">
        Merry Christmas • Tap me!
      </div>

      <div className="relative w-[144px] h-[126px]">
        <svg
          viewBox="0 0 144 126"
          width={144}
          height={126}
          className="w-full h-full drop-shadow-xl overflow-visible"
          aria-hidden="true"
        >
          <ellipse cx="72" cy="119" rx="22" ry="4.2" fill="rgba(7, 45, 29, 0.28)" />

          <g ref={santaGroupRef} transform="translate(72, 112)">
            <g ref={leftLegRef}>
              <rect x="-11" y="-8" width="9" height="10" rx="3" fill="#4a2511" />
              <rect x="-11.5" y="-10" width="10" height="3" rx="1.5" fill="#f8fafc" />
            </g>
            <g ref={rightLegRef}>
              <rect x="2" y="-8" width="9" height="10" rx="3" fill="#4a2511" />
              <rect x="1.5" y="-10" width="10" height="3" rx="1.5" fill="#f8fafc" />
            </g>

            <rect x="-14.5" y="-31" width="29" height="23" rx="9.5" fill="#dc2626" />
            <rect x="-1.8" y="-30" width="3.6" height="21.5" fill="#f8fafc" />
            <rect x="-15.8" y="-11" width="31.6" height="4.2" rx="2.1" fill="#f8fafc" />

            <rect x="-14.8" y="-19" width="29.6" height="4.8" fill="#3f1d0b" />
            <rect x="-4" y="-19.5" width="8" height="5.8" rx="1" fill="none" stroke="#facc15" strokeWidth="1.9" />

            <g ref={leftArmRef}>
              <path
                d="M -12 -25 Q -19 -17 -6 -20"
                fill="none"
                stroke="#dc2626"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle cx="-6" cy="-20" r="3.2" fill="#fbcfe8" />
            </g>

            <g ref={rightArmRef}>
              <path
                d="M 12 -25 Q 19 -17 6 -20"
                fill="none"
                stroke="#dc2626"
                strokeWidth="5.5"
                strokeLinecap="round"
              />
              <circle cx="6" cy="-20" r="3.2" fill="#fbcfe8" />
            </g>

            <circle cx="0" cy="-20.5" r="2.5" fill="#fb7185" />

            <circle cx="0" cy="-39.5" r="11" fill="#fbcfe8" />
            <circle cx="-6.2" cy="-37.8" r="2.6" fill="rgba(244, 114, 182, 0.55)" />
            <circle cx="6.2" cy="-37.8" r="2.6" fill="rgba(244, 114, 182, 0.55)" />
            <circle cx="0" cy="-38.5" r="2.5" fill="#fda4af" />

            <circle cx="-4" cy="-41.2" r="1.7" fill="#1e293b" />
            <circle cx="4" cy="-41.2" r="1.7" fill="#1e293b" />

            <path d="M -10.5 -34 A 10.5 10.5 0 0 0 10.5 -34 Z" fill="#ffffff" />
            <circle cx="-5" cy="-35.2" r="4.8" fill="#ffffff" />
            <circle cx="5" cy="-35.2" r="4.8" fill="#ffffff" />

            <path d="M -11 -46.5 Q 0 -65 16 -48.5 L 11 -45 Z" fill="#dc2626" />
            <rect x="-12.2" y="-49" width="24.4" height="4.8" rx="2.4" fill="#f8fafc" />
            <circle cx="17" cy="-48" r="4" fill="#f8fafc" />
          </g>
        </svg>

        {giftBurst.map((gift) => (
          <div
            key={gift.id}
            style={
              {
                '--dx': `${gift.dx}px`,
                '--dy': `${gift.dy}px`,
                '--rot': `${gift.rot}deg`,
              } as React.CSSProperties
            }
            className="santa-gift-fly pointer-events-none absolute right-6 top-14 z-30"
          >
            <svg viewBox="0 0 28 28" width={26} height={26} className="drop-shadow-md">
              <rect x="4" y="8" width="20" height="17" rx="3" fill={gift.boxColor} />
              <rect x="12.5" y="8" width="3" height="17" fill={gift.ribbonColor} />
              <rect x="4" y="14.5" width="20" height="3" fill={gift.ribbonColor} />
              <circle cx="10.5" cy="6.5" r="3" fill="none" stroke={gift.ribbonColor} strokeWidth="2" />
              <circle cx="17.5" cy="6.5" r="3" fill="none" stroke={gift.ribbonColor} strokeWidth="2" />
            </svg>
          </div>
        ))}

        {flowerBurst.map((bubble) => (
          <div
            key={bubble.id}
            style={
              {
                '--dx': `${bubble.dx}px`,
                '--dy': `${bubble.dy}px`,
              } as React.CSSProperties
            }
            className="santa-flower-bubble pointer-events-none absolute right-5 top-10 z-30"
          >
            <svg viewBox="0 0 32 32" width={28} height={28} className="drop-shadow-sm">
              <circle cx="16" cy="16" r="13.5" fill="rgba(255,255,255,0.35)" stroke="rgba(255,255,255,0.9)" strokeWidth="1.5" />
              <circle cx="11.5" cy="11.5" r="3" fill="rgba(255,255,255,0.85)" />
              <circle cx="16" cy="10.5" r="3.2" fill={bubble.petalColor} />
              <circle cx="21" cy="14" r="3.2" fill={bubble.petalColor} />
              <circle cx="19" cy="20" r="3.2" fill={bubble.petalColor} />
              <circle cx="13" cy="20" r="3.2" fill={bubble.petalColor} />
              <circle cx="11" cy="14" r="3.2" fill={bubble.petalColor} />
              <circle cx="16" cy="16" r="3" fill={bubble.centerColor} />
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function MobileHomePage() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [showCloudWelcome, setShowCloudWelcome] = useState(true)

  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [activeFilterLabel, setActiveFilterLabel] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0)
  const [isSocialOpen, setIsSocialOpen] = useState(false)

  // Storefront Pre-Order Status State
  const [isStoreLive, setIsStoreLive] = useState(true)

  // Kitchen Maintenance Mode State
  const [kitchenMaintenanceActive, setKitchenMaintenanceActive] = useState(false)
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false)

  const [mounted, setMounted] = useState(false)

  // Mr. Tell AI State
  const [aiSearching, setAiSearching] = useState(false)
  const [mrTellAnswer, setMrTellAnswer] = useState<{
    message: string
    action?: string
    questionType?: string
  } | null>(null)

  const autoDismissTimerRef = useRef<NodeJS.Timeout | null>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const supabase = createClient()

  useEffect(() => {
    setMounted(true)

    const checkStoreStatus = () => {
      const storeStatus = localStorage.getItem('deechoi_storefront_active')
      if (storeStatus !== null) {
        setIsStoreLive(storeStatus === 'true')
      }
      const maintenanceStatus = localStorage.getItem('deechoi_kitchen_maintenance')
      if (maintenanceStatus !== null) {
        setKitchenMaintenanceActive(maintenanceStatus === 'true')
      }
    }

    checkStoreStatus()

    window.addEventListener('storage', checkStoreStatus)
    window.addEventListener('deechoi_store_status_change', checkStoreStatus)

    const statusInterval = setInterval(checkStoreStatus, 2000)

    fetchProducts()

    return () => {
      if (autoDismissTimerRef.current) clearTimeout(autoDismissTimerRef.current)
      window.removeEventListener('storage', checkStoreStatus)
      window.removeEventListener('deechoi_store_status_change', checkStoreStatus)
      clearInterval(statusInterval)
    }
  }, [])

  useEffect(() => {
    const search = searchParams.get('search')
    if (search) {
      handleManualFilter(search)
    }
  }, [searchParams])

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex(prevIndex => (prevIndex + 1) % HERO_IMAGES.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const fetchProducts = async () => {
    try {
      setLoading(true)

      const [storeRes, generalRes] = await Promise.all([
        supabase.from('store_products').select('*').order('created_at', { ascending: false }),
        supabase.from('products').select('*').order('created_at', { ascending: false }),
      ])

      const storeProductsList = storeRes.data || []
      const generalProductsList = generalRes.data || []

      const combinedMap = new Map<string, Product>()
      ;[...storeProductsList, ...generalProductsList].forEach((p) => {
        if (p && p.id) {
          combinedMap.set(p.id, {
            id: p.id,
            name: p.name || 'Untitled Product',
            description: p.description || '',
            price: Number(p.price || 0),
            image_url: p.image_url || p.imageUrl || null,
            in_stock: p.in_stock ?? p.inStock ?? true,
            category: p.category || 'Specialty',
            is_time_bound: p.is_time_bound ?? p.isTimeBound ?? false,
            available_from: p.available_from || p.availableFrom || null,
            available_to: p.available_to || p.availableTo || null,
            menu_section: p.menu_section || p.menuSection || null,
          })
        }
      })

      const productList = Array.from(combinedMap.values()).filter(
        (p) => {
          const cat = p.category?.toLowerCase().trim() || ''
          return cat !== 'cakes' && cat !== 'cake'
        }
      )

      setProducts(productList)
      setFilteredProducts(productList)
    } catch (error) {
      console.error('Failed to fetch products:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleManualFilter = (categoryOrKeyword: string) => {
    if (!categoryOrKeyword || !categoryOrKeyword.trim()) {
      setFilteredProducts(products)
      setActiveFilterLabel(null)
      return
    }

    const raw = categoryOrKeyword.toLowerCase().trim()

    const categoryDictionary: Record<string, string[]> = {
      meals: ['meal', 'rice', 'soup', 'stew', 'catfish', 'pepper soup', 'jollof', 'fried rice', 'chicken'],
      rice: ['rice', 'jollof', 'fried rice', 'smokey jollof', 'grain', 'meal'],
      'jollof rice': ['jollof', 'rice', 'smokey jollof'],
      'fried rice': ['fried rice', 'rice'],
      parfait: ['parfait', 'yogurt', 'fruit parfait', 'dessert', 'cakeloaf', 'loaf', 'granola'],
      cakeloaf: ['cakeloaf', 'loaf', 'mini cake', 'mini cakeloaf'],
      shawarma: ['shawarma', 'wrap', 'roll', 'sausage', 'beef shawarma', 'chicken shawarma'],
      pasta: ['pasta', 'spaghetti', 'macaroni', 'alfredo', 'bolognese', 'seafood pasta'],
      noodles: ['noodle', 'noodles', 'indomie', 'pasta', 'stir fry', 'spiced noodles', 'stir-fry', 'turkey'],
      corndogs: ['corndog', 'corn dog', 'hotdog', 'snack', 'cheese corndog', 'sausage corndog'],
      'puff & cream': ['puff', 'cream', 'doughnut', 'donut', 'pastry', 'snack', 'puff puff'],
      'milky doughnut': ['milky', 'doughnut', 'donut', 'glazed', 'pastry', 'sweet', 'ring'],
      'fresh juice': ['juice', 'drink', 'beverage', 'citrus', 'fruit', 'pineapple', 'watermelon', 'fresh'],
      zobo: ['zobo', 'hibiscus', 'ginger', 'drink', 'beverage', 'juice'],
      'food kombos': ['kombo', 'combo', 'pack', 'set', 'meal', 'feast', 'party pack', 'box']
    }

    const keywords = categoryDictionary[raw] || [raw]

    const matched = products.filter(product => {
      const pName = (product.name || '').toLowerCase()
      const pDesc = (product.description || '').toLowerCase()
      const pCat = (product.category || '').toLowerCase()

      return keywords.some(
        kw => pName.includes(kw) || pDesc.includes(kw) || pCat.includes(kw) || pCat === raw
      )
    })

    setFilteredProducts(matched.length > 0 ? matched : products)
    setActiveFilterLabel(categoryOrKeyword)
  }

  const handleAiSmartSearch = async (customPrompt?: string) => {
    const queryToUse = (typeof customPrompt === 'string' ? customPrompt : searchQuery).trim()

    if (!queryToUse) return

    if (autoDismissTimerRef.current) {
      clearTimeout(autoDismissTimerRef.current)
    }

    try {
      setAiSearching(true)
      setMrTellAnswer(null)

      const res = await fetch('/api/ai/store-order-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: queryToUse })
      })

      const data = await res.json()

      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Failed to generate response.')
      }

      const result = data.result

      setMrTellAnswer({
        message: result.summaryMessage,
        action: result.action,
        questionType: result.questionType
      })

      setSearchQuery('')

      autoDismissTimerRef.current = setTimeout(() => {
        setMrTellAnswer(null)
      }, 20000)

      if (result.matchedProductIds && result.matchedProductIds.length > 0) {
        const matched = products.filter(p => result.matchedProductIds.includes(p.id))
        if (matched.length > 0) {
          setFilteredProducts(matched)
          setActiveFilterLabel(queryToUse)
        } else {
          setFilteredProducts(products)
          setActiveFilterLabel(null)
        }
      } else if (result.action === 'filter' && result.keywordFilter) {
        handleManualFilter(result.keywordFilter)
      } else {
        setFilteredProducts(products)
        setActiveFilterLabel(null)
      }

      scrollToMenu()
    } catch (err: unknown) {
      console.warn('[AI Search Notice]:', err)

      setMrTellAnswer({
        message: `I'm happy to help! De-echoi is located at Eze Nvuigwe Avenue, Woji, Port Harcourt. We deliver freshly cooked Smokey Jollof & Fried Rice, Catfish Pepper Soup, Parfaits, Shawarma, and Celebration Cakes across Port Harcourt.`,
        action: 'general'
      })

      setSearchQuery('')
      setFilteredProducts(products)
      setActiveFilterLabel(null)
      scrollToMenu()
    } finally {
      setAiSearching(false)
    }
  }

  const handleCategoryClick = (categoryName: string) => {
    if (categoryName.toLowerCase() === 'cakes') {
      router.push('/cakes')
    } else {
      handleManualFilter(categoryName)
      scrollToMenu()
    }
  }

  const handleViewDetails = (productId: string) => {
    if (kitchenMaintenanceActive) {
      setMaintenanceModalOpen(true)
      return
    }
    setSelectedProductId(productId)
    setShowModal(true)
  }

  const scrollToMenu = () => {
    setTimeout(() => {
      const menuElement = document.getElementById('our-menu-section')
      if (menuElement) {
        menuElement.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }

  const dismissMrTellAnswer = () => {
    if (autoDismissTimerRef.current) {
      clearTimeout(autoDismissTimerRef.current)
    }
    setMrTellAnswer(null)
  }

  const clearFilter = () => {
    setFilteredProducts(products)
    setActiveFilterLabel(null)
  }

  const categories = [
    { name: 'Rice', icon: <span className="text-xs font-bold">🍚</span>, image: '/jollof.jpeg' },
    { name: 'Parfait', icon: <span className="text-xs font-bold">🍓</span>, image: '/parfait.jpeg' },
    { name: 'Meals', icon: <Utensils className="w-4 h-4" />, image: '/Recipe2.jpg' },
    { name: 'Cakes', icon: <Cake className="w-4 h-4 text-amber-400" />, image: '/cakes.jpg' },
    { name: 'Shawarma', icon: <span className="text-xs font-bold">🫔</span>, image: '/shawarma.jpeg' },
    { name: 'Pasta', icon: <span className="text-xs font-bold">🍝</span>, image: '/pasta.jpeg' },
    { name: 'Noodles', icon: <Drumstick className="w-4 h-4" />, image: '/noodles.jpeg' },
    { name: 'Corndogs', icon: <Pizza className="w-4 h-4" />, image: '/corndog.webp' },
    { name: 'Puff & Cream', icon: <span className="text-xs font-bold">🍩</span>, image: '/puff_cream.jpeg' },
    { name: 'Milky Doughnut', icon: <Drumstick className="w-4 h-4" />, image: '/milky_d.jpg.webp' },
    { name: 'Fresh Juice', icon: <Pizza className="w-4 h-4" />, image: '/fresh_juice.png' },
    { name: 'Zobo', icon: <span className="text-xs font-bold">🍷</span>, image: '/zobo.jpeg' },
    { name: 'Food Kombos', icon: <Drumstick className="w-4 h-4" />, image: '/kombos.jpeg' }
  ]

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative">
      <EventPromoModal />

      {/* Full-Screen Soft Green & Cloud Blended Christmas Welcome */}
      <ChristmasCloudTinnyWelcome
        isOpen={showCloudWelcome}
        onClose={() => setShowCloudWelcome(false)}
      />

      {/* 1. STICKY TOP APP HEADER & MR. TELL SMART SEARCH */}
      <div className="sticky top-0 z-40 w-full bg-[#072d1d] shadow-md border-b border-[#EAA823]/25">
        <StorefrontHeader />

        {kitchenMaintenanceActive && mounted && (
          <div className="bg-amber-500 text-[#072d1d] px-4 py-2 text-center text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm border-b border-amber-600 animate-pulse">
            <Plane className="w-4 h-4" />
            <span>Kitchen Maintenance Mode Active: Our kitchen is currently on maintenance. You can view products and register for courses!</span>
          </div>
        )}

        {!kitchenMaintenanceActive && !isStoreLive && mounted && (
          <div className="bg-amber-600 text-white px-4 py-2 text-center text-[10px] sm:text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 shadow-sm border-b border-amber-500 animate-in slide-in-from-top-2">
            <AlertTriangle className="w-3.5 h-3.5 animate-bounce" />
            <span>Storefront is in <span className="underline">Pre-Order Mode</span></span>
          </div>
        )}

        <div className="w-full bg-gradient-to-b from-[#072d1d] to-[#041a11] px-3.5 pt-2 pb-3.5 relative z-30">
          <div className="max-w-md mx-auto space-y-2.5">
            <form
              onSubmit={e => {
                e.preventDefault()
                e.stopPropagation()
                handleAiSmartSearch()
              }}
              className="relative flex items-center w-full z-30 pointer-events-auto"
            >
              <div className="absolute left-3.5 flex items-center pointer-events-none text-amber-400 z-10">
                {aiSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin text-amber-400" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </div>

              <input
                ref={searchInputRef}
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                spellCheck="false"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onClick={e => e.stopPropagation()}
                placeholder="Ask Mr. Tell (e.g. 'Smokey Jollof', 'Parfait prices', 'Pickup')..."
                className="w-full bg-[#0a3a26] text-white placeholder-emerald-200/60 text-xs sm:text-sm pl-10 pr-24 py-3 rounded-xl border border-emerald-500/40 focus:border-[#EAA823] focus:ring-2 focus:ring-[#EAA823]/30 outline-none shadow-inner transition cursor-text pointer-events-auto z-20"
              />

              <div className="absolute right-1.5 flex items-center gap-1 z-30">
                {searchQuery && (
                  <button
                    type="button"
                    onClick={e => {
                      e.preventDefault()
                      e.stopPropagation()
                      setSearchQuery('')
                      searchInputRef.current?.focus()
                    }}
                    className="p-1.5 text-gray-300 hover:text-white rounded-full transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={aiSearching || !searchQuery.trim()}
                  className="bg-[#EAA823] hover:bg-white text-[#072d1d] text-[11px] font-black px-3.5 py-1.5 rounded-lg flex items-center gap-1 shadow-md transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <span>Mr. Tell</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </form>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5 text-[10px] relative z-20">
              <span className="text-amber-400 font-bold flex-shrink-0 flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>Ask:</span>
              </span>

              <button
                type="button"
                onClick={() => setShowCloudWelcome(true)}
                className="bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 px-2.5 py-1 rounded-full border border-sky-400/30 flex-shrink-0 cursor-pointer whitespace-nowrap transition flex items-center gap-1 active:scale-95"
              >
                <Cloud className="w-2.5 h-2.5 text-sky-300" />
                <span>Cloud Song</span>
              </button>

              <button
                type="button"
                onClick={() => handleAiSmartSearch('Tell me about your Smokey Jollof and Fried Rice options')}
                className="bg-white/10 hover:bg-white/20 text-emerald-100 px-2.5 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition active:scale-95"
              >
                🍚 Jollof &amp; Fried Rice
              </button>

              <button
                type="button"
                onClick={() => handleAiSmartSearch('What parfait flavors and mini cakeloaves do you have?')}
                className="bg-white/10 hover:bg-white/20 text-emerald-100 px-2.5 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition active:scale-95"
              >
                🍓 Parfaits &amp; Cakeloaf
              </button>

              <button
                type="button"
                onClick={() => handleAiSmartSearch('Where are your pickup locations and delivery points in Port Harcourt?')}
                className="bg-white/10 hover:bg-white/20 text-emerald-100 px-2.5 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition flex items-center gap-1 active:scale-95"
              >
                <Truck className="w-2.5 h-2.5 text-amber-400" />
                <span>Pickup &amp; Delivery Hubs</span>
              </button>

              <button
                type="button"
                onClick={() => handleAiSmartSearch('When do you open and close?')}
                className="bg-white/10 hover:bg-white/20 text-emerald-100 px-2.5 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition flex items-center gap-1 active:scale-95"
              >
                <Clock className="w-2.5 h-2.5 text-amber-400" />
                <span>Opening Hours</span>
              </button>

              <button
                type="button"
                onClick={() => handleAiSmartSearch('Tell me the health benefits of Hibiscus Zobo and ginger')}
                className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-2.5 py-1 rounded-full border border-amber-400/30 flex-shrink-0 cursor-pointer whitespace-nowrap transition flex items-center gap-1 active:scale-95"
              >
                <HelpCircle className="w-2.5 h-2.5" />
                <span>Zobo Health Benefits</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. TOP BRAND HERO WITH CHRISTMAS DESIGN */}
      <div className="bg-gradient-to-b from-[#072d1d] via-[#052115] to-[#03140d] relative overflow-hidden">
        <WaitlistCountdownSection />

        <section className="relative px-5 pt-4 pb-5 max-w-md mx-auto overflow-hidden min-h-[250px]">
          <FallingChristmasLights />

          <div className="relative z-10 space-y-2.5 max-w-[58%]">
            <div className="inline-flex items-center gap-1.5 bg-red-600/30 border border-red-400/40 backdrop-blur-sm rounded-full px-2.5 py-0.5 w-fit">
              <Sparkles className="w-3 h-3 text-amber-300" />
              <span className="text-[10px] font-semibold text-amber-100">Christmas Special</span>
            </div>

            <h1 className="text-3xl font-extrabold text-white leading-tight">
              Good Food.
              <br />
              <span className="text-amber-500">Great Experience.</span>
              <br />
              Delivered to
              <br />
              <span className="font-serif italic font-normal underline decoration-amber-500">You.</span>
            </h1>

            <p className="text-xs text-emerald-100/85 leading-relaxed pr-1">
              Celebrate Christmas with delicious meals delivered fast and fresh across Port Harcourt.
            </p>
          </div>

          <div className="absolute right-[-6px] top-1 w-[46%] h-full pointer-events-none z-10 flex flex-col items-center justify-center">
            <GlowingSpiralTree />

            <div className="relative w-24 h-14 -mt-4">
              {HERO_IMAGES.map((item, index) => (
                <div
                  key={item.src}
                  className={`absolute inset-0 transition-opacity duration-500 ease-in-out ${
                    index === currentHeroIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`}
                >
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    className="object-contain object-center drop-shadow-lg"
                    priority={index === 0}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 bg-[#0a3a26]/90 border border-emerald-600/30 backdrop-blur-md rounded-2xl p-2.5 flex items-center gap-3 w-fit ml-auto shadow-lg relative z-10">
            <div className="bg-amber-500 p-1.5 rounded-lg text-[#072d1d]">
              <Zap className="w-4 h-4 fill-current" />
            </div>

            <div>
              <p className="text-[11px] font-bold text-amber-400 leading-none">Fast Delivery</p>
              <p className="text-[9px] text-white/80">At Your Doorstep</p>
            </div>
          </div>
        </section>
      </div>

      {/* 3. MAIN BODY & POPULAR CATEGORIES */}
      <main className="bg-slate-50 pt-5 px-4 pb-32 space-y-6 max-w-md mx-auto min-h-screen relative z-10 shadow-sm">
        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-base font-bold text-slate-900">Popular Categories</h2>
            <button
              onClick={scrollToMenu}
              className="text-xs font-semibold text-amber-600 flex items-center gap-0.5 hover:underline cursor-pointer"
            >
              See all
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar pb-2 pt-1">
            {categories.map((cat, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleCategoryClick(cat.name)}
                className="flex-shrink-0 flex flex-col items-center focus:outline-none group cursor-pointer active:scale-95 transition-transform"
              >
                <div className="relative w-20 h-24 rounded-2xl overflow-hidden shadow-sm border border-slate-200/60 bg-white">
                  <Image src={cat.image} alt={cat.name} fill className="object-cover group-hover:scale-105 transition duration-300" />
                  <div className="absolute inset-x-0 bottom-1 flex justify-center">
                    <div className="bg-[#072d1d] text-white p-1.5 rounded-full shadow-md">{cat.icon}</div>
                  </div>
                </div>
                <span className="text-xs font-medium text-slate-800 mt-2 flex items-center gap-1">
                  {cat.name}
                  {cat.name === 'Cakes' && <span className="w-1.5 h-1.5 rounded-full bg-amber-500 inline-block" />}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Live Route Tracking Card */}
        <section className="bg-gradient-to-br from-[#072d1d] via-[#0a3a26] to-[#041a11] rounded-3xl p-4 text-white relative overflow-hidden shadow-xl border border-emerald-600/30">
          <div className="grid grid-cols-12 gap-3 items-center relative z-10">
            <div className="col-span-6 space-y-2.5">
              <div className="inline-flex items-center gap-1.5 bg-amber-500/20 border border-amber-400/40 text-amber-300 font-bold text-[9px] uppercase px-2.5 py-1 rounded-full shadow-sm backdrop-blur-sm">
                <Navigation className="w-3 h-3 text-amber-400 animate-pulse" />
                <span>Live Route Tracking</span>
              </div>
              <h3 className="text-sm font-extrabold leading-snug tracking-tight text-white">
                Live Order<br /><span className="text-amber-400 italic">Fast Pickup &amp; Delivery</span>
              </h3>
              <p className="text-[10px] text-emerald-100/80 leading-relaxed font-medium">
                Track your order in real-time from our kitchen directly to your doorstep.
              </p>
              <button
                onClick={scrollToMenu}
                className="mt-1 bg-amber-500 hover:bg-amber-400 text-[#072d1d] text-[11px] font-bold py-2 px-3.5 rounded-full flex items-center gap-1.5 shadow-md transition active:scale-95 group cursor-pointer"
              >
                Browse Menu
                <span className="bg-[#072d1d] text-amber-400 rounded-full p-0.5 group-hover:translate-x-0.5 transition-transform">
                  <ArrowRight className="w-2.5 h-2.5" />
                </span>
              </button>
            </div>
            <div className="col-span-6 relative flex justify-end">
              <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-emerald-500/30 shadow-2xl group bg-[#041a11]">
                <video autoPlay loop muted playsInline className="w-full h-full object-cover rounded-2xl scale-105 filter brightness-105 contrast-105">
                  <source src="/pickup.mp4" type="video/mp4" />
                </video>
                <div className="absolute top-2 left-2 z-20 flex items-center gap-1 bg-[#072d1d]/90 backdrop-blur-md px-2 py-0.5 rounded-full border border-emerald-500/40 shadow-sm">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
                  <MapPin className="w-2.5 h-2.5 text-amber-400" />
                  <span className="text-[8px] font-bold text-emerald-100">Woji Delivery Hub</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Cakes Feature */}
        <section
          onClick={() => router.push('/cakes')}
          className="bg-gradient-to-r from-[#072d1d] via-[#0a3a26] to-[#072d1d] rounded-2xl p-4 text-white border border-amber-400/30 shadow-md flex items-center justify-between cursor-pointer active:scale-95 transition"
        >
          <div className="space-y-1">
            <span className="bg-amber-500 text-[#072d1d] font-bold text-[9px] px-2 py-0.5 rounded-full">Bespoke Bakes</span>
            <h4 className="text-sm font-extrabold text-white">Looking for Cakes?</h4>
            <p className="text-[10px] text-emerald-100/80">Customize 6&quot; &amp; 7&quot; tiered flavors on our dedicated Cake page.</p>
          </div>
          <div className="bg-amber-500 text-[#072d1d] p-2.5 rounded-full">
            <Cake className="w-5 h-5" />
          </div>
        </section>

        {/* Community Customer Reviews Section */}
        <section className="py-2">
          <CustomerReviewsSection />
        </section>

        {/* 4. MENU & DYNAMIC MR. TELL INTELLIGENCE CARD */}
        <section id="our-menu-section" className="pt-4 scroll-mt-52 space-y-4">
          {mrTellAnswer && (
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072d1d] via-[#0a3a26] to-[#041a11] text-white p-4 sm:p-5 rounded-3xl border-2 border-amber-400/50 shadow-2xl space-y-3 animate-in fade-in slide-in-from-top-3 duration-300">
              <div className="absolute top-0 left-0 right-0 h-1 bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-amber-400 to-[#EAA823]" style={{ animation: 'shrink 20s linear forwards' }} />
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-xl bg-amber-400 text-[#072d1d] flex items-center justify-center font-black shadow-md">
                    <Sparkles className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider">Mr. Tell&apos;s Knowledge &amp; Guidance</h3>
                    <p className="text-[10px] text-emerald-200/70">Live Store Intelligence &bull; De-echoi AI Concierge</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={dismissMrTellAnswer}
                  className="p-1.5 text-gray-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="bg-black/30 rounded-2xl p-3.5 border border-white/10 text-xs sm:text-sm text-emerald-50 leading-relaxed whitespace-pre-line font-medium">
                {mrTellAnswer.message}
              </div>
              {mrTellAnswer.action === 'chat_order' && (
                <Link href="/my-messages" className="block pt-1">
                  <Button className="w-full bg-[#EAA823] hover:bg-white text-[#072d1d] font-black text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md">
                    <MessageCircle className="w-4 h-4" />
                    <span>Open Custom Order &amp; Invoice Chat</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
              {mrTellAnswer.action === 'checkout' && (
                <Link href="/cart" className="block pt-1">
                  <Button className="w-full bg-[#EAA823] hover:bg-white text-[#072d1d] font-black text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Proceed to Cart &amp; Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          )}

          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Food Menu</h2>
              <p className="text-xs text-slate-500">
                {filteredProducts.length} meal{filteredProducts.length !== 1 ? 's' : ''} available
                {activeFilterLabel && <span className="text-amber-600 font-semibold ml-1">matching &ldquo;{activeFilterLabel}&rdquo;</span>}
              </p>
            </div>
            {activeFilterLabel && (
              <button onClick={clearFilter} className="text-xs text-amber-600 font-medium hover:underline cursor-pointer">
                Show All Menu
              </button>
            )}
          </div>

          {loading ? (
            <div className="flex justify-center items-center py-12">
              <p className="text-xs text-slate-500">Loading catalog...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center bg-white rounded-2xl p-6 border border-slate-100">
              <p className="text-sm text-slate-600 mb-3">
                {activeFilterLabel ? `No meals found matching "${activeFilterLabel}".` : 'No food products available yet.'}
              </p>
              {activeFilterLabel && <Button variant="outline" size="sm" onClick={clearFilter} className="cursor-pointer">Show Full Menu</Button>}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              {filteredProducts.map(product => (
                <div
                  key={product.id}
                  onClick={(e) => {
                    e.stopPropagation()
                    if (kitchenMaintenanceActive) {
                      setMaintenanceModalOpen(true)
                    }
                  }}
                  className="relative group"
                >
                  {kitchenMaintenanceActive && (
                    <div className="absolute inset-0 z-20 cursor-pointer bg-transparent" />
                  )}
                  <ProductCard
                    id={product.id}
                    name={product.name}
                    description={product.description || ''}
                    price={Number(product.price)}
                    imageUrl={product.image_url ?? undefined}
                    inStock={product.in_stock}
                    category={product.category}
                    isTimeBound={product.is_time_bound}
                    availableFrom={product.available_from}
                    availableTo={product.available_to}
                    menuSection={product.menu_section}
                    onViewDetails={handleViewDetails}
                  />
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Draggable & Scroll-Walking Santa Companion with Tap Celebration */}
      <WalkingSantaCompanion />

      {/* Floating Action Social Bar */}
      <div className="fixed right-4 bottom-4 z-40 flex flex-col items-end gap-2.5 pointer-events-none">
        <div className={`flex flex-col gap-2.5 items-end transition-all duration-300 ease-in-out pointer-events-auto ${isSocialOpen ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-90 pointer-events-none'}`}>
          {SOCIAL_HANDLES.map((handle, idx) => (
            <a
              key={handle.name}
              href={handle.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={handle.name}
              style={{ transitionDelay: `${isSocialOpen ? idx * 50 : 0}ms` }}
              className={`group relative flex items-center justify-center w-11 h-11 rounded-full shadow-lg border border-white/20 transition-all duration-300 hover:scale-110 active:scale-95 ${handle.color}`}
            >
              {handle.icon}
              <span className="absolute right-14 bg-slate-900/90 text-white text-[10px] font-bold py-1 px-2.5 rounded-md backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap shadow-md border border-slate-700 pointer-events-none">
                {handle.name}
              </span>
            </a>
          ))}
        </div>

        <button
          onClick={() => setIsSocialOpen(!isSocialOpen)}
          aria-label="Toggle Social Handles"
          className="pointer-events-auto relative flex items-center justify-center w-13 h-13 rounded-full bg-amber-500 hover:bg-amber-400 text-[#072d1d] shadow-xl border-2 border-white transition-transform duration-300 active:scale-90 hover:scale-105 cursor-pointer"
        >
          <div className={`transition-transform duration-300 ${isSocialOpen ? 'rotate-90' : 'rotate-0'}`}>
            {isSocialOpen ? <X className="w-6 h-6 stroke-[2.5]" /> : <Share2 className="w-5 h-5 stroke-[2.5]" />}
          </div>
          {!isSocialOpen && (
            <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-600 border-2 border-white" />
            </span>
          )}
        </button>
      </div>

      {/* PRODUCT DETAIL MODAL (Only renders if maintenance mode is OFF) */}
      {selectedProductId && !kitchenMaintenanceActive && (
        <ProductDetailModal
          productId={selectedProductId}
          isOpen={showModal}
          onClose={() => setShowModal(false)}
        />
      )}

      {/* KITCHEN MAINTENANCE NOTICE MODAL */}
      {maintenanceModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-3xl bg-[#0A2E1D] border-2 border-[#EAA823]/40 p-6 text-white shadow-2xl space-y-4 text-center">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 text-[#EAA823] flex items-center justify-center mx-auto border border-[#EAA823]/30">
              <Plane className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-base font-black text-[#EAA823] uppercase tracking-wider">
                Kitchen Maintenance Mode
              </h3>
              <p className="text-xs sm:text-sm text-gray-200 leading-relaxed">
                Sorry our kitchen is currently on maintenance, you can go through our products, register for courses and have full experience until we resume back soon.
              </p>
            </div>

            <button
              type="button"
              onClick={() => setMaintenanceModalOpen(false)}
              className="w-full bg-[#EAA823] hover:bg-amber-400 text-[#0A2E1D] font-black text-xs sm:text-sm py-3 rounded-xl shadow-lg transition active:scale-95 cursor-pointer"
            >
              OK, Understood
            </button>
          </div>
        </div>
      )}

      <style jsx global>{`
        @keyframes shrink {
          from { width: 100%; }
          to { width: 0%; }
        }
        @keyframes santaGiftFly {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.6) rotate(0deg);
          }
          65% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx, -40px), var(--dy, -35px)) scale(1.1) rotate(var(--rot, -35deg));
          }
        }
        @keyframes santaFlowerBubble {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.55);
          }
          60% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx, -22px), var(--dy, -68px)) scale(1.15);
          }
        }
        .santa-gift-fly {
          animation: santaGiftFly 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .santa-flower-bubble {
          animation: santaFlowerBubble 1.45s ease-out forwards;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        html,
        body {
          overscroll-behavior-x: none;
        }
      `}</style>
    </div>
  )
}