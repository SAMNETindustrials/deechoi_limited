'use client'

import React, { useEffect, useRef, useState } from 'react'
import {
  Cloud,
  Play,
  RotateCcw,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react'

export interface ChristmasCloudWelcomeProps {
  isOpen: boolean
  onClose: () => void
  videoSrc?: string
}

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
          <g ref={leftLegRef}>
            <rect x="-12" y="-9" width="10" height="11" rx="3.5" fill="#4a2511" />
            <rect x="-12.5" y="-11" width="11" height="3" rx="1.5" fill="#ffffff" />
          </g>
          <g ref={rightLegRef}>
            <rect x="2" y="-9" width="10" height="11" rx="3.5" fill="#4a2511" />
            <rect x="1.5" y="-11" width="11" height="3" rx="1.5" fill="#ffffff" />
          </g>

          <rect x="-16" y="-34" width="32" height="25" rx="10" fill="#dc2626" />
          <rect x="-2" y="-33" width="4" height="23.5" fill="#ffffff" />
          <rect x="-17.5" y="-12" width="35" height="4.5" rx="2.2" fill="#ffffff" />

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

          <circle cx="0" cy="-43" r="12" fill="#fbcfe8" />
          <circle cx="-6.8" cy="-41" r="2.8" fill="rgba(244, 114, 182, 0.55)" />
          <circle cx="6.8" cy="-41" r="2.8" fill="rgba(244, 114, 182, 0.55)" />
          <circle cx="0" cy="-42" r="2.6" fill="#fda4af" />
          <circle cx="-4.3" cy="-44.8" r="1.8" fill="#1e293b" />
          <circle cx="4.3" cy="-44.8" r="1.8" fill="#1e293b" />

          <path d="M -11.5 -37 A 11.5 11.5 0 0 0 11.5 -37 Z" fill="#ffffff" />
          <circle cx="-5.5" cy="-38.5" r="5.2" fill="#ffffff" />
          <circle cx="5.5" cy="-38.5" r="5.2" fill="#ffffff" />

          <path d="M -12 -50.5 Q 0 -70 18 -52.5 L 12 -49 Z" fill="#dc2626" />
          <rect x="-13.5" y="-53" width="27" height="5" rx="2.5" fill="#ffffff" />
          <circle cx="19" cy="-52" r="4.3" fill="#ffffff" />
        </g>
      </svg>
    </div>
  )
}

interface SnowFlakeItem {
  x: number
  y: number
  radius: number
  speedY: number
  driftAmp: number
  driftSpeed: number
  phase: number
  opacity: number
  layer: 0 | 1 | 2 // 0: distant soft, 1: medium snow, 2: foreground bokeh snow
}

interface IceCrystalItem {
  x: number
  y: number
  size: number
  speedY: number
  driftVx: number
  rotation: number
  spinSpeed: number
  glintPhase: number
  opacity: number
}

/**
 * Realistic, dynamic Christmas snow & falling ice crystals layered smoothly over the video
 */
function RealisticChristmasSnowAndIce({ active }: { active: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    if (!active) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = canvas.clientWidth || window.innerWidth
    let height = canvas.clientHeight || window.innerHeight

    const resize = () => {
      if (!canvas) return
      width = canvas.clientWidth || window.innerWidth
      height = canvas.clientHeight || window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    window.addEventListener('resize', resize)

    const flakeCount = Math.min(95, Math.max(48, Math.floor((width * height) / 9500)))
    const flakes: SnowFlakeItem[] = Array.from({ length: flakeCount }, (_, idx) => {
      const layer: 0 | 1 | 2 = idx % 7 === 0 ? 2 : idx % 3 === 0 ? 0 : 1
      const radius =
        layer === 2
          ? 3.6 + Math.random() * 2.6
          : layer === 1
            ? 1.8 + Math.random() * 1.7
            : 0.9 + Math.random() * 1.0
      const speedY =
        layer === 2
          ? 1.55 + Math.random() * 1.15
          : layer === 1
            ? 0.95 + Math.random() * 0.85
            : 0.45 + Math.random() * 0.5
      const opacity =
        layer === 2
          ? 0.65 + Math.random() * 0.25
          : layer === 1
            ? 0.55 + Math.random() * 0.35
            : 0.28 + Math.random() * 0.25

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius,
        speedY,
        driftAmp: (layer === 2 ? 18 : layer === 1 ? 12 : 7) + Math.random() * 10,
        driftSpeed: 0.9 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        opacity,
        layer,
      }
    })

    const iceCount = Math.min(24, Math.max(12, Math.floor(width / 32)))
    const iceCrystals: IceCrystalItem[] = Array.from({ length: iceCount }, (_, idx) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: 4.5 + Math.random() * 4.5,
      speedY: 1.2 + Math.random() * 1.1,
      driftVx: (Math.random() - 0.5) * 0.55,
      rotation: Math.random() * Math.PI * 2,
      spinSpeed: (Math.random() - 0.5) * 0.035,
      glintPhase: idx * 0.7,
      opacity: 0.45 + Math.random() * 0.4,
    }))

    const startTime = performance.now()

    const drawIceCrystal = (ice: IceCrystalItem, elapsed: number) => {
      const glint = 0.65 + 0.35 * Math.sin(elapsed * 4.2 + ice.glintPhase)
      ctx.save()
      ctx.translate(ice.x, ice.y)
      ctx.rotate(ice.rotation)
      ctx.globalAlpha = ice.opacity * glint

      ctx.strokeStyle = '#e0f2fe'
      ctx.lineWidth = 1.2
      ctx.lineCap = 'round'

      // Delicate 6-point ice crystal / diamond shard
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3
        const dx = Math.cos(a) * ice.size
        const dy = Math.sin(a) * ice.size
        ctx.beginPath()
        ctx.moveTo(-dx, -dy)
        ctx.lineTo(dx, dy)
        ctx.stroke()

        // Tiny side branches near tips
        const bx = Math.cos(a) * ice.size * 0.58
        const by = Math.sin(a) * ice.size * 0.58
        const perp = a + Math.PI / 2
        const branchLen = ice.size * 0.26
        ctx.beginPath()
        ctx.moveTo(bx - Math.cos(perp) * branchLen, by - Math.sin(perp) * branchLen)
        ctx.lineTo(bx + Math.cos(perp) * branchLen, by + Math.sin(perp) * branchLen)
        ctx.stroke()
      }

      ctx.fillStyle = '#ffffff'
      ctx.beginPath()
      ctx.arc(0, 0, Math.max(1.2, ice.size * 0.22), 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000
      const breeze = Math.sin(elapsed * 0.65) * 0.35

      ctx.clearRect(0, 0, width, height)

      // Draw snowflakes across depth layers
      flakes.forEach((f) => {
        f.y += f.speedY
        const swayX = Math.sin(elapsed * f.driftSpeed + f.phase) * f.driftAmp * 0.025 + breeze * (f.layer * 0.45 + 0.3)
        f.x += swayX

        if (f.y - f.radius > height + 10) {
          f.y = -f.radius - 10
          f.x = Math.random() * width
        }
        if (f.x < -20) f.x = width + 15
        if (f.x > width + 20) f.x = -15

        ctx.save()
        ctx.globalAlpha = f.opacity

        if (f.layer === 2) {
          const grad = ctx.createRadialGradient(
            f.x - f.radius * 0.25,
            f.y - f.radius * 0.25,
            0.4,
            f.x,
            f.y,
            f.radius
          )
          grad.addColorStop(0, '#ffffff')
          grad.addColorStop(0.7, 'rgba(240, 253, 250, 0.85)')
          grad.addColorStop(1, 'rgba(204, 251, 241, 0)')
          ctx.fillStyle = grad
        } else {
          ctx.fillStyle = '#ffffff'
        }

        ctx.beginPath()
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      // Draw falling ice crystals
      iceCrystals.forEach((ice) => {
        ice.y += ice.speedY
        ice.x += ice.driftVx + Math.cos(elapsed * 1.4 + ice.glintPhase) * 0.28 + breeze * 0.5
        ice.rotation += ice.spinSpeed

        if (ice.y - ice.size > height + 12) {
          ice.y = -ice.size - 12
          ice.x = Math.random() * width
        }
        if (ice.x < -24) ice.x = width + 20
        if (ice.x > width + 24) ice.x = -20

        drawIceCrystal(ice, elapsed)
      })

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      window.removeEventListener('resize', resize)
      cancelAnimationFrame(rafId)
    }
  }, [active])

  if (!active) return null

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-20 w-full h-full"
      aria-hidden="true"
    />
  )
}

interface DriftingPetal {
  x: number
  y: number
  vx: number
  vy: number
  rx: number
  ry: number
  angle: number
  spin: number
  swayPhase: number
  alpha: number
  hueShift: number
}

interface TwinkleSpark {
  x: number
  y: number
  radius: number
  phase: number
  speed: number
  color: string
}

/**
 * Realistic, lively full-bloom celebration flower with organic layered petals,
 * subtle veins, floating petals/sparkles, and borderless native festive text
 */
function RealisticCelebrationFlowerFinale({ visible }: { visible: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [textVisible, setTextVisible] = useState(false)

  useEffect(() => {
    if (!visible) {
      setTextVisible(false)
      return
    }

    const showTimer = window.setTimeout(() => {
      setTextVisible(true)
    }, 180)

    const canvas = canvasRef.current
    if (!canvas) {
      return () => window.clearTimeout(showTimer)
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return () => window.clearTimeout(showTimer)
    }

    let rafId = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    let width = window.innerWidth
    let height = window.innerHeight

    const updateSize = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    updateSize()
    window.addEventListener('resize', updateSize)

    const startTime = performance.now()

    const petals: DriftingPetal[] = Array.from({ length: 22 }, (_, i) => ({
      x: Math.random() * width,
      y: height * 0.15 + Math.random() * height * 0.85,
      vx: (Math.random() - 0.5) * 0.7,
      vy: -(0.55 + Math.random() * 1.15),
      rx: 7 + Math.random() * 6,
      ry: 3.5 + Math.random() * 3,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.045,
      swayPhase: i * 0.65,
      alpha: 0.55 + Math.random() * 0.35,
      hueShift: i % 3,
    }))

    const sparks: TwinkleSpark[] = Array.from({ length: 28 }, (_, i) => ({
      x: width * 0.1 + Math.random() * width * 0.8,
      y: height * 0.14 + Math.random() * height * 0.72,
      radius: 1.5 + Math.random() * 2.4,
      phase: i * 0.45,
      speed: 0.04 + Math.random() * 0.04,
      color: i % 3 === 0 ? '#fde047' : i % 3 === 1 ? '#fda4af' : '#ffffff',
    }))

    const drawOrganicPetal = (
      cx: number,
      cy: number,
      angle: number,
      length: number,
      halfWidth: number,
      bloomProgress: number,
      layerIndex: number
    ) => {
      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)

      const scale = Math.max(0.05, bloomProgress)
      ctx.scale(scale, scale)

      ctx.shadowColor = 'rgba(127, 29, 29, 0.22)'
      ctx.shadowBlur = 10
      ctx.shadowOffsetX = 0
      ctx.shadowOffsetY = 4

      const grad = ctx.createLinearGradient(0, 0, 0, -length)
      if (layerIndex === 0) {
        grad.addColorStop(0, '#9f1239')
        grad.addColorStop(0.45, '#e11d48')
        grad.addColorStop(0.85, '#fb7185')
        grad.addColorStop(1, '#ffe4e6')
      } else if (layerIndex === 1) {
        grad.addColorStop(0, '#991b1b')
        grad.addColorStop(0.5, '#dc2626')
        grad.addColorStop(0.88, '#f87171')
        grad.addColorStop(1, '#fef2f2')
      } else {
        grad.addColorStop(0, '#b45309')
        grad.addColorStop(0.45, '#e11d48')
        grad.addColorStop(0.85, '#fda4af')
        grad.addColorStop(1, '#fff1f2')
      }

      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.bezierCurveTo(
        -halfWidth * 1.15,
        -length * 0.28,
        -halfWidth * 0.95,
        -length * 0.85,
        0,
        -length
      )
      ctx.bezierCurveTo(
        halfWidth * 0.95,
        -length * 0.85,
        halfWidth * 1.15,
        -length * 0.28,
        0,
        0
      )
      ctx.closePath()

      ctx.fillStyle = grad
      ctx.fill()

      ctx.shadowColor = 'transparent'
      ctx.shadowBlur = 0
      ctx.shadowOffsetY = 0

      ctx.strokeStyle = 'rgba(255, 241, 242, 0.35)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.moveTo(0, -4)
      ctx.quadraticCurveTo(2, -length * 0.5, 0, -length * 0.86)
      ctx.stroke()

      ctx.restore()
    }

    const render = (now: number) => {
      const elapsed = (now - startTime) / 1000
      ctx.clearRect(0, 0, width, height)

      const aura = ctx.createRadialGradient(
        width * 0.5,
        height * 0.44,
        12,
        width * 0.5,
        height * 0.44,
        Math.min(width, height) * 0.46
      )
      aura.addColorStop(0, 'rgba(254, 240, 138, 0.38)')
      aura.addColorStop(0.55, 'rgba(253, 164, 175, 0.16)')
      aura.addColorStop(1, 'rgba(255, 255, 255, 0)')
      ctx.fillStyle = aura
      ctx.fillRect(0, 0, width, height)

      petals.forEach((p) => {
        p.x += p.vx + Math.sin(elapsed * 2 + p.swayPhase) * 0.45
        p.y += p.vy
        p.angle += p.spin

        if (p.y < -30) {
          p.y = height + 24
          p.x = Math.random() * width
        }

        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate(p.angle)
        ctx.globalAlpha = p.alpha

        const pGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, p.rx)
        if (p.hueShift === 0) {
          pGrad.addColorStop(0, '#fb7185')
          pGrad.addColorStop(1, '#e11d48')
        } else if (p.hueShift === 1) {
          pGrad.addColorStop(0, '#fde047')
          pGrad.addColorStop(1, '#f59e0b')
        } else {
          pGrad.addColorStop(0, '#fbcfe8')
          pGrad.addColorStop(1, '#f43f5e')
        }

        ctx.beginPath()
        ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2)
        ctx.fillStyle = pGrad
        ctx.fill()
        ctx.restore()
      })

      sparks.forEach((s) => {
        s.phase += s.speed
        const pulse = (Math.sin(s.phase) + 1) * 0.5
        ctx.save()
        ctx.globalAlpha = 0.25 + pulse * 0.75
        ctx.fillStyle = s.color
        ctx.shadowColor = s.color
        ctx.shadowBlur = 8
        ctx.beginPath()
        ctx.arc(s.x, s.y, s.radius * (0.65 + pulse * 0.6), 0, Math.PI * 2)
        ctx.fill()
        ctx.restore()
      })

      const flowerX = width * 0.5
      const flowerY = height * 0.39
      const baseRadius = Math.min(width, height) * 0.19
      const breathe = 1 + Math.sin(elapsed * 3.1) * 0.035
      const gentleSway = Math.sin(elapsed * 2.1) * 0.05

      ctx.save()
      ctx.translate(flowerX, flowerY)
      ctx.rotate(gentleSway)

      const outerBloom = Math.min(1, Math.max(0, elapsed / 0.65))
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + Math.sin(elapsed * 1.4 + i) * 0.025
        drawOrganicPetal(
          0,
          0,
          a,
          baseRadius * 1.05 * breathe,
          baseRadius * 0.36,
          outerBloom,
          0
        )
      }

      const midBloom = Math.min(1, Math.max(0, (elapsed - 0.14) / 0.65))
      for (let i = 0; i < 8; i++) {
        const a = ((i + 0.5) / 8) * Math.PI * 2 - Math.sin(elapsed * 1.6 + i) * 0.025
        drawOrganicPetal(
          0,
          0,
          a,
          baseRadius * 0.82 * breathe,
          baseRadius * 0.31,
          midBloom,
          1
        )
      }

      const innerBloom = Math.min(1, Math.max(0, (elapsed - 0.28) / 0.6))
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + elapsed * 0.12
        drawOrganicPetal(
          0,
          0,
          a,
          baseRadius * 0.56 * breathe,
          baseRadius * 0.24,
          innerBloom,
          2
        )
      }

      const centerScale = Math.min(1, Math.max(0, (elapsed - 0.2) / 0.5))
      ctx.save()
      ctx.scale(centerScale, centerScale)

      const coreGrad = ctx.createRadialGradient(
        -baseRadius * 0.04,
        -baseRadius * 0.04,
        2,
        0,
        0,
        baseRadius * 0.26
      )
      coreGrad.addColorStop(0, '#fef08a')
      coreGrad.addColorStop(0.55, '#facc15')
      coreGrad.addColorStop(1, '#ca8a04')

      ctx.beginPath()
      ctx.arc(0, 0, baseRadius * 0.24, 0, Math.PI * 2)
      ctx.fillStyle = coreGrad
      ctx.fill()

      const stamenCount = 16
      for (let s = 0; s < stamenCount; s++) {
        const sa = (s / stamenCount) * Math.PI * 2 + elapsed * 0.35
        const tipDist = baseRadius * (0.27 + 0.04 * Math.sin(elapsed * 5 + s))
        const tx = Math.cos(sa) * tipDist
        const ty = Math.sin(sa) * tipDist

        ctx.strokeStyle = 'rgba(254, 249, 195, 0.85)'
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.moveTo(Math.cos(sa) * baseRadius * 0.14, Math.sin(sa) * baseRadius * 0.14)
        ctx.lineTo(tx, ty)
        ctx.stroke()

        ctx.fillStyle = '#fffbeb'
        ctx.beginPath()
        ctx.arc(tx, ty, 2, 0, Math.PI * 2)
        ctx.fill()
      }

      ctx.restore()
      ctx.restore()

      rafId = requestAnimationFrame(render)
    }

    rafId = requestAnimationFrame(render)

    return () => {
      window.clearTimeout(showTimer)
      window.removeEventListener('resize', updateSize)
      cancelAnimationFrame(rafId)
    }
  }, [visible])

  if (!visible) return null

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-end pb-24 sm:pb-28 px-6"
      style={{
        background:
          'linear-gradient(180deg, rgba(205, 231, 218, 0.88) 0%, rgba(227, 242, 234, 0.94) 55%, rgba(241, 247, 244, 0.97) 100%)',
      }}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 w-full h-full"
        aria-hidden="true"
      />

      {/* Borderless Native Greeting Text */}
      <p
        className={`relative z-10 max-w-sm sm:max-w-md text-center font-serif text-xl sm:text-2xl font-bold tracking-wide text-[#064e3b] transition-all duration-700 ${
          textVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
        }`}
        style={{
          textShadow: '0 2px 14px rgba(255, 255, 255, 0.92)',
        }}
      >
        Merry Christmas from all of us @ De-echoi Limited
      </p>
    </div>
  )
}

export default function ChristmasCloudWelcome({
  isOpen,
  onClose,
  videoSrc = '/video_1.mp4',
}: ChristmasCloudWelcomeProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const finaleTimeoutRef = useRef<number | null>(null)
  const fadeTimeoutRef = useRef<number | null>(null)

  const [fadingOut, setFadingOut] = useState(false)
  const [showFinale, setShowFinale] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [replayActive, setReplayActive] = useState(false)
  const [needsUserGesture, setNeedsUserGesture] = useState(false)

  const clearScheduledTimers = () => {
    if (finaleTimeoutRef.current !== null) {
      window.clearTimeout(finaleTimeoutRef.current)
      finaleTimeoutRef.current = null
    }
    if (fadeTimeoutRef.current !== null) {
      window.clearTimeout(fadeTimeoutRef.current)
      fadeTimeoutRef.current = null
    }
  }

  const dismissWelcome = () => {
    clearScheduledTimers()
    setFadingOut(true)
    fadeTimeoutRef.current = window.setTimeout(() => {
      setFadingOut(false)
      setShowFinale(false)
      onClose()
    }, 450)
  }

  const startFinaleBeforeSite = () => {
    clearScheduledTimers()
    setShowFinale(true)
    // Display celebration flower & borderless greeting for 3.2s (at least 3 seconds)
    finaleTimeoutRef.current = window.setTimeout(() => {
      dismissWelcome()
    }, 4200)
  }

  useEffect(() => {
    if (!isOpen) {
      clearScheduledTimers()
      setShowFinale(false)
      setFadingOut(false)
      return
    }

    clearScheduledTimers()
    setFadingOut(false)
    setShowFinale(false)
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
      clearScheduledTimers()
    }
  }, [isOpen])

  const handleVideoTap = async (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation()
    if (showFinale) return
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
      if (!nextMuted && !showFinale && (vid.paused || vid.ended)) {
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
    clearScheduledTimers()
    const vid = videoRef.current
    setFadingOut(false)
    setShowFinale(false)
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
    startFinaleBeforeSite()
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
          -webkit-mask-image:
            radial-gradient(
              ellipse 86% 84% at 50% 50%,
              rgba(0, 0, 0, 1) 46%,
              rgba(0, 0, 0, 0.72) 72%,
              rgba(0, 0, 0, 0) 100%
            ),
            linear-gradient(
              180deg,
              rgba(0, 0, 0, 0) 0%,
              rgba(0, 0, 0, 0.85) 14%,
              rgba(0, 0, 0, 1) 26%,
              rgba(0, 0, 0, 1) 82%,
              rgba(0, 0, 0, 0.45) 95%,
              rgba(0, 0, 0, 0) 100%
            );
          -webkit-mask-composite: source-in;
          mask-image:
            radial-gradient(
              ellipse 86% 84% at 50% 50%,
              rgba(0, 0, 0, 1) 46%,
              rgba(0, 0, 0, 0.72) 72%,
              rgba(0, 0, 0, 0) 100%
            ),
            linear-gradient(
              180deg,
              rgba(0, 0, 0, 0) 0%,
              rgba(0, 0, 0, 0.85) 14%,
              rgba(0, 0, 0, 1) 26%,
              rgba(0, 0, 0, 1) 82%,
              rgba(0, 0, 0, 0.45) 95%,
              rgba(0, 0, 0, 0) 100%
            );
          mask-composite: intersect;
        }
      `}</style>

      {/* Soft Green & Cloud Backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_48%,rgba(167,243,208,0.62),rgba(209,250,229,0.34)_62%,rgba(236,253,245,0.18)_100%)]" />
        <div className="cloud-drift absolute top-10 left-2 text-emerald-100/90">
          <Cloud className="w-40 h-24 fill-white/90" />
        </div>
        <div
          className="cloud-drift absolute top-14 right-2 text-emerald-200/85"
          style={{ animationDelay: '-6s' }}
        >
          <Cloud className="w-44 h-24 fill-emerald-50/90" />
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

      {/* Seamless Top Controls Aligned with Green Cloud Backdrop */}
      <div className="relative z-30 w-full px-4 pt-3.5 pb-1 flex items-center justify-between gap-2 bg-gradient-to-b from-[#cde7da]/95 via-[#cde7da]/55 to-transparent">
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

      {/* Full-Screen Green-Cloud-Faded Video + Dynamic Snow & Ice */}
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
        className="relative z-10 -mt-12 flex-1 w-full h-full flex items-center justify-center overflow-hidden cursor-pointer select-none"
      >
        <div className="relative w-full h-full flex items-center justify-center soft-cloud-video-blend">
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
        </div>

        {/* Seamless top, side & bottom green/cloud fade so edges melt into the backdrop */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `
              linear-gradient(180deg, rgba(205, 231, 218, 0.96) 0%, rgba(227, 242, 234, 0.52) 18%, rgba(227, 242, 234, 0.04) 38%, rgba(227, 242, 234, 0.04) 68%, rgba(227, 242, 234, 0.68) 88%, rgba(241, 247, 244, 0.96) 100%),
              radial-gradient(ellipse 84% 78% at 50% 50%, rgba(167, 243, 208, 0) 48%, rgba(167, 243, 208, 0.42) 76%, rgba(205, 231, 218, 0.88) 100%)
            `,
          }}
        />

        {/* Realistic Christmas Snow & Falling Ice Crystals over the Video */}
        <RealisticChristmasSnowAndIce active={!showFinale} />

        {needsUserGesture && !isPlaying && !showFinale && (
          <div className="pointer-events-none relative z-30 flex flex-col items-center gap-2">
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
      {!showFinale && <SongRhythmDancingSanta isPlaying={isPlaying} />}

      {/* Realistic Full-Bloom Celebration Flower & Borderless Native Text */}
      <RealisticCelebrationFlowerFinale visible={showFinale} />
    </div>
  )
}