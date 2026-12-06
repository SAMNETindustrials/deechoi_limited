'use client'

import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import Link from 'next/link'
import { Zap, Shield, Leaf, Phone, Sparkles } from 'lucide-react'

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
    let height = (canvas.height = canvas.parentElement?.clientHeight || 700)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth
      height = canvas.height = canvas.parentElement?.clientHeight || 700
    }

    window.addEventListener('resize', handleResize)

    const colors = [
      { head: '#60a5fa', tail: 'rgba(59, 130, 246, 0)' }, // Electric Blue
      { head: '#fbbf24', tail: 'rgba(245, 158, 11, 0)' }, // Warm Gold
      { head: '#34d399', tail: 'rgba(16, 185, 129, 0)' }, // Emerald Green
      { head: '#f87171', tail: 'rgba(239, 68, 68, 0)' },  // Festive Red
      { head: '#ffffff', tail: 'rgba(255, 255, 255, 0)' }, // Starlight White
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

    const streakCount = Math.min(55, Math.floor(width / 22))
    const streaks: Streak[] = Array.from({ length: streakCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      length: 50 + Math.random() * 130,
      speed: 1.2 + Math.random() * 2.4,
      width: 1.5 + Math.random() * 1.5,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    const stars: Star[] = Array.from({ length: 70 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.6 + Math.random() * 1.4,
      alpha: Math.random(),
      delta: 0.01 + Math.random() * 0.02,
    }))

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Draw subtle twinkling background stars
      stars.forEach((star) => {
        star.alpha += star.delta
        if (star.alpha >= 1 || star.alpha <= 0.15) {
          star.delta = -star.delta
        }
        ctx.beginPath()
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255, 255, 255, ${star.alpha * 0.7})`
        ctx.fill()
      })

      // Draw falling light trails
      streaks.forEach((s) => {
        s.y += s.speed
        if (s.y - s.length > height) {
          s.y = -20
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

        // Glowing tip flare
        ctx.save()
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.width * 1.8, 0, Math.PI * 2)
        ctx.fillStyle = '#ffffff'
        ctx.shadowColor = s.color.head
        ctx.shadowBlur = 14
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
 * 2. Static Spiral Tree with Circular Chasing Blinking Lights (Inspired by Image 2)
 */
function GlowingSpiralTree() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    const width = (canvas.width = 380)
    const height = (canvas.height = 460)

    const totalDots = 175
    const turns = 5.2
    const topY = 48
    const bottomY = 420
    const maxRadius = 150
    const centerX = width / 2

    let phase = 0

    const render = () => {
      ctx.clearRect(0, 0, width, height)

      // Advance phase for circular chasing motion around the static cone
      phase -= 0.08

      // Draw top glowing star
      const starPulse = 0.8 + Math.sin(phase * 1.5) * 0.2
      ctx.save()
      ctx.beginPath()
      ctx.arc(centerX, topY - 14, 4.5 * starPulse, 0, Math.PI * 2)
      ctx.fillStyle = '#fef08a'
      ctx.shadowColor = '#facc15'
      ctx.shadowBlur = 20
      ctx.fill()
      ctx.restore()

      // Draw two intertwined spirals (Emerald Green & Ruby Red)
      for (let strand = 0; strand < 2; strand++) {
        const strandOffset = strand * Math.PI
        const isGreen = strand === 0

        for (let i = 0; i < totalDots; i++) {
          const progress = i / totalDots // 0 (top) to 1 (bottom)
          const angle = progress * turns * Math.PI * 2 + strandOffset
          const radius = Math.pow(progress, 0.92) * maxRadius

          // Static 3D projected coordinates on the page
          const x = centerX + Math.cos(angle) * radius
          const y = topY + progress * (bottomY - topY) + Math.sin(angle) * (radius * 0.16)
          const depth = Math.sin(angle) // -1 (back of tree) to +1 (front of tree)

          // Circular blinking wave traveling around the spiral
          const wave = Math.sin(i * 0.28 + phase)
          const blinkIntensity = Math.max(0.15, (wave + 1) / 2)
          const depthScale = 0.65 + ((depth + 1) / 2) * 0.55

          const dotRadius = (1.8 + blinkIntensity * 2.1) * depthScale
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

          ctx.shadowBlur = blinkIntensity > 0.65 ? 14 : 4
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
      {/* Subtle ambient glow behind the static tree */}
      <div className="absolute w-64 h-64 bg-emerald-500/15 rounded-full blur-3xl" />
      <div className="absolute w-48 h-48 bg-red-500/15 rounded-full blur-2xl translate-y-8" />
      <canvas
        ref={canvasRef}
        className="w-[290px] sm:w-[340px] lg:w-[380px] h-auto relative z-10 drop-shadow-[0_0_20px_rgba(16,185,129,0.25)]"
        aria-label="Glowing Spiral Christmas Tree"
      />
    </div>
  )
}

export function HeroSection() {
  return (
    <section className="relative text-background pt-8 pb-0 min-h-[500px] md:min-h-[700px] flex flex-col justify-between overflow-hidden">
      {/* Desktop Background Image */}
      <div
        className="absolute inset-0 hidden md:block"
        style={{
          backgroundImage:
            'url(https://hebbkx1anhila5yf.public.blob.vercel-storage.com/bg1-AjmQXmpaFmrsaEdSaER5lu9y3XuYOt.jpeg)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundAttachment: 'fixed',
        }}
      >
        {/* Darker festive night overlay so the falling lights & glowing tree pop */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/55 to-black/70"></div>
      </div>

      {/* Mobile Gradient Background */}
      <div className="absolute inset-0 md:hidden bg-gradient-to-b from-slate-950 via-primary to-primary/95"></div>

      {/* Falling Christmas Light Streaks Overlay (Image 1 Effect) */}
      <FallingChristmasLights />

      {/* Content Container */}
      <div className="relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Main Hero Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center py-4 md:py-12">
            {/* Left Content */}
            <div className="space-y-6 order-2 lg:order-1">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 bg-red-600/30 border border-red-400/40 backdrop-blur-sm rounded-full px-4 py-2 w-fit">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span className="text-sm font-medium text-amber-100">
                    Festive Season • Fast Delivery
                  </span>
                </div>

                <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
                  <span className="text-background">Good Food.</span>
                  <br />
                  <span className="text-accent">Great Experience.</span>
                  <br />
                  <span className="text-background">Delivered to</span>
                  <br />
                  <span className="italic text-accent">You.</span>
                </h1>

                <p className="text-lg text-background/90 max-w-md">
                  Celebrate the season with delicious meals delivered fast and fresh to your door.
                  Order now and enjoy the De-echoi Christmas experience.
                </p>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 pt-4">
                <Link href="/menu">
                  <Button className="bg-primary border-2 border-background text-background hover:bg-background hover:text-primary font-bold text-lg px-8 py-6 rounded-full w-full sm:w-auto gap-2 shadow-lg shadow-primary/30">
                    Order Now
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7l5 5m0 0l-5 5m5-5H6"
                      />
                    </svg>
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  className="border-2 border-background bg-black/20 backdrop-blur-sm text-background hover:bg-background/20 font-bold text-lg px-8 py-6 rounded-full w-full sm:w-auto gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 20a2 2 0 100-4 2 2 0 000 4zm10 0a2 2 0 100-4 2 2 0 000 4z"
                    />
                  </svg>
                  Order Process
                </Button>
              </div>
            </div>

            {/* Right Side - Standing Static Glowing Spiral Tree (Desktop & Mobile) */}
            <div className="order-1 lg:order-2 relative flex flex-col items-center justify-center">
              <GlowingSpiralTree />

              {/* Mobile Delivery Bike Accent Badge */}
              <div className="md:hidden mt-2 flex items-center gap-3 bg-black/40 backdrop-blur-md border border-white/15 rounded-full px-4 py-2">
                <Image
                  src="/delivery-bike.png"
                  alt="Delivery bike"
                  width={36}
                  height={36}
                  className="w-9 h-9 object-contain"
                  priority
                />
                <div className="flex items-center gap-1.5 text-accent font-bold text-sm">
                  <Zap className="w-4 h-4" />
                  <span>Holiday Express Delivery</span>
                </div>
              </div>
            </div>
          </div>

          {/* Wave divider */}
          <div className="mt-8 lg:mt-12">
            <svg viewBox="0 0 1200 60" preserveAspectRatio="none" className="w-full h-auto fill-background">
              <path d="M0,30 Q300,0 600,30 T1200,30 L1200,60 L0,60 Z"></path>
            </svg>
          </div>
        </div>
      </div>

      {/* Features Section - Below Wave */}
      <div className="relative z-10 bg-background py-8 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-8">
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-background">
                <Zap className="w-8 h-8" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm md:text-base">Lightning Fast</p>
                <p className="text-xs md:text-sm text-muted-foreground">Delivery</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-background">
                <Shield className="w-8 h-8" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm md:text-base">Safe & Secure</p>
                <p className="text-xs md:text-sm text-muted-foreground">Payments</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-background">
                <Leaf className="w-8 h-8" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm md:text-base">Fresh</p>
                <p className="text-xs md:text-sm text-muted-foreground">Ingredients</p>
              </div>
            </div>
            <div className="flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-background">
                <Phone className="w-8 h-8" />
              </div>
              <div>
                <p className="font-bold text-foreground text-sm md:text-base">24/7</p>
                <p className="text-xs md:text-sm text-muted-foreground">Support</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}