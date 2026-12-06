'use client'

import { StorefrontHeader } from '@/components/storefront/header'
import { ProductCard } from '@/components/storefront/product-card'
import { ProductDetailModal } from '@/components/storefront/product-detail-modal'
import { CustomerReviewsSection } from '@/components/storefront/customer-reviews'
import { WaitlistCountdownSection } from '@/components/storefront/waitlist-hero'
import { EventPromoModal } from '@/components/storefront/event-promo-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import React, { useState, useEffect, useRef } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import Image from 'next/image'
import {
  Search,
  Clock,
  ShieldCheck,
  Headphones,
  Leaf,
  ChefHat,
  Truck,
  ArrowRight,
  Heart,
  Utensils,
  Pizza,
  Drumstick,
  ChevronDown,
  Sparkles,
  Send,
  Cake,
  X,
  Loader2,
  MessageCircle,
  ShoppingBag,
  ArrowUpRight,
  AlertTriangle,
  Plane
} from 'lucide-react'
import Link from 'next/link'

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

interface SubCategoryItem {
  label: string
  desc?: string
  isCustom?: boolean
}

interface SubCategoryGroup {
  groupTitle?: string
  items: SubCategoryItem[]
}

interface CategoryConfig {
  name: string
  icon: React.ReactNode
  image?: string
  isCakeRoute?: boolean
  groups?: SubCategoryGroup[]
}

const CATEGORIES: CategoryConfig[] = [
  { name: 'All', icon: <Utensils className="w-4 h-4" /> },
  {
    name: 'Meals',
    icon: <Utensils className="w-4 h-4" />,
    image: '/Recipe2.jpg',
    groups: [
      {
        groupTitle: 'Meal Types',
        items: [
          { label: 'Breakfast', desc: 'Light & morning delights' },
          { label: 'Lunch', desc: 'Hearty afternoon meals' },
          { label: 'Dinner', desc: 'Full evening platters' },
          { label: 'On-the-go', desc: 'Quick bite meals' },
        ]
      },
    ]
  },
  {
    name: 'Cakes',
    icon: <Cake className="w-4 h-4 text-[#EAA823]" />,
    image: '/cakes.jpg',
    isCakeRoute: true,
    groups: [
      {
        groupTitle: 'Celebration Cakes',
        items: [
          { label: 'View Cakes Collection', desc: '6" and 7" Tiered Flavors' },
          { label: 'Live Price Estimator', desc: 'Interactive pricing & custom layers' },
        ]
      }
    ]
  },
  {
    name: 'Shawarma',
    icon: <span className="text-xs font-bold">🫔</span>,
    image: '/shawarma.jpeg',
    groups: [
      {
        groupTitle: 'Sizes & Custom Orders',
        items: [
          { label: 'Jumbo Size', desc: 'Extra meat, double sausage' },
          { label: 'Small Size', desc: 'Classic single roll' },
          { label: 'Custom Order', desc: 'Tell us your exact custom mix', isCustom: true },
        ]
      }
    ]
  },
  {
    name: 'Pasta',
    icon: <span className="text-xs font-bold">🍝</span>,
    image: '/pasta.jpeg',
    groups: [
      {
        groupTitle: 'Varieties',
        items: [
          { label: 'Spaghetti Bolognese', desc: 'Savory minced meat sauce' },
          { label: 'Creamy Alfredo', desc: 'Rich parmesan sauce' },
          { label: 'Seafood Pasta', desc: 'Fresh local seafood' },
        ]
      }
    ]
  },
  {
    name: 'Noodles',
    icon: <Drumstick className="w-4 h-4" />,
    image: '/noodles.jpeg',
    groups: [
      {
        groupTitle: 'Options',
        items: [
          { label: 'Stir-Fry Noodles', desc: 'Loaded with veggies & egg' },
          { label: 'Special Seafood Noodles', desc: 'Prawns & calamari' },
        ]
      }
    ]
  },
  {
    name: 'Corndogs',
    icon: <Pizza className="w-4 h-4" />,
    image: '/corndog.webp',
    groups: [
      {
        groupTitle: 'Types',
        items: [
          { label: 'Cheese Corndog', desc: 'Melted mozzarella inside' },
          { label: 'Sausage Corndog', desc: 'Classic beef sausage' },
          { label: 'Half & Half', desc: 'Cheese and sausage mix' },
        ]
      }
    ]
  },
  {
    name: 'Puff & Cream',
    icon: <span className="text-xs font-bold">🍝</span>,
    image: '/puff_cream.jpeg',
    groups: [
      {
        groupTitle: 'Combos',
        items: [
          { label: 'Puff Puff Box', desc: 'Golden sweet dough balls' },
          { label: 'Whipped Cream Topping', desc: 'Sweet cream dip' },
        ]
      }
    ]
  },
  {
    name: 'Milky Doughnut',
    icon: <Drumstick className="w-4 h-4" />,
    image: '/milky_d.jpg.webp',
    groups: [
      {
        groupTitle: 'Types',
        items: [
          { label: 'Milky Cream Filled', desc: 'Rich milk center' },
          { label: 'Glazed Milky Ring', desc: 'Soft & fluffy' },
        ]
      }
    ]
  },
  {
    name: 'Fresh Juice',
    icon: <Pizza className="w-4 h-4" />,
    image: '/fresh_juice.png',
    groups: [
      {
        groupTitle: 'Flavors',
        items: [
          { label: 'Pineapple & Ginger', desc: '100% natural blend' },
          { label: 'Watermelon Burst', desc: 'Hydrating fresh juice' },
          { label: 'Citrus Blast', desc: 'Orange & passionfruit' },
        ]
      }
    ]
  },
  {
    name: 'Zobo',
    icon: <span className="text-xs font-bold">🍷</span>,
    image: '/zobo.jpeg',
    groups: [
      {
        groupTitle: 'Brew Styles',
        items: [
          { label: 'Classic Hibiscus Zobo', desc: 'Brewed with natural spices' },
          { label: 'Pineapple Infused Zobo', desc: 'Sweet fruity blend' },
        ]
      }
    ]
  },
  {
    name: 'Food Kombos',
    icon: <Drumstick className="w-4 h-4" />,
    image: '/kombos.jpeg',
    groups: [
      {
        groupTitle: 'Packs',
        items: [
          { label: 'Family Feast Combo', desc: 'Meals + drinks for 4' },
          { label: 'Solo Snack Kombo', desc: 'Shawarma + Fresh Juice' },
          { label: 'Mega Party Pack', desc: 'Variety box' },
        ]
      }
    ]
  },
]

function DesktopFallingChristmasLights() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth)
    let height = (canvas.height = canvas.parentElement?.clientHeight || 480)

    const handleResize = () => {
      if (!canvas) return
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth
      height = canvas.height = canvas.parentElement?.clientHeight || 480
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

    const streakCount = Math.min(44, Math.floor(width / 28))
    const streaks: Streak[] = Array.from({ length: streakCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      length: 34 + Math.random() * 75,
      speed: 1.0 + Math.random() * 1.8,
      width: 1.3 + Math.random() * 1.2,
      color: colors[Math.floor(Math.random() * colors.length)],
    }))

    const stars: Star[] = Array.from({ length: 56 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      radius: 0.7 + Math.random() * 1.3,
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

function DesktopGlowingSpiralTree() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number
    const width = (canvas.width = 210)
    const height = (canvas.height = 250)

    const totalDots = 132
    const turns = 5.2
    const topY = 24
    const bottomY = 226
    const maxRadius = 78
    const centerX = width / 2

    let phase = 0

    const render = () => {
      ctx.clearRect(0, 0, width, height)
      phase -= 0.08

      const starPulse = 0.8 + Math.sin(phase * 1.5) * 0.2
      ctx.save()
      ctx.beginPath()
      ctx.arc(centerX, topY - 8, 3.4 * starPulse, 0, Math.PI * 2)
      ctx.fillStyle = '#fef08a'
      ctx.shadowColor = '#facc15'
      ctx.shadowBlur = 16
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

          const dotRadius = (1.3 + blinkIntensity * 1.5) * depthScale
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

          ctx.shadowBlur = blinkIntensity > 0.65 ? 11 : 3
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
      <div className="absolute w-32 h-32 bg-emerald-500/15 rounded-full blur-2xl" />
      <div className="absolute w-28 h-28 bg-red-500/15 rounded-full blur-xl translate-y-4" />
      <canvas
        ref={canvasRef}
        className="w-[180px] h-auto relative z-10 drop-shadow-[0_0_14px_rgba(16,185,129,0.28)]"
        aria-label="Glowing Spiral Christmas Tree"
      />
    </div>
  )
}

interface DesktopGiftBurst {
  id: number
  dx: number
  dy: number
  rot: number
  boxColor: string
  ribbonColor: string
}

interface DesktopFlowerBubbleBurst {
  id: number
  dx: number
  dy: number
  petalColor: string
  centerColor: string
}

function DesktopWalkingSantaCompanion() {
  const santaGroupRef = useRef<SVGGElement | null>(null)
  const leftLegRef = useRef<SVGGElement | null>(null)
  const rightLegRef = useRef<SVGGElement | null>(null)
  const leftArmRef = useRef<SVGGElement | null>(null)
  const rightArmRef = useRef<SVGGElement | null>(null)

  const lastScrollYRef = useRef<number>(0)
  const walkEnergyRef = useRef<number>(0)
  const danceTimerRef = useRef<number>(0)
  const burstCounterRef = useRef<number>(1)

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
  const [giftBurst, setGiftBurst] = useState<DesktopGiftBurst[]>([])
  const [flowerBurst, setFlowerBurst] = useState<DesktopFlowerBubbleBurst[]>([])

  const BOX_W = 204
  const BOX_H = 212

  useEffect(() => {
    const clampPos = (left: number, top: number) => {
      const vw = typeof window !== 'undefined' ? window.innerWidth : 1280
      const vh = typeof window !== 'undefined' ? window.innerHeight : 800
      const maxLeft = Math.max(12, vw - BOX_W - 12)
      const maxTop = Math.max(96, vh - BOX_H - 20)
      return {
        left: Math.min(Math.max(12, left), maxLeft),
        top: Math.min(Math.max(96, top), maxTop),
      }
    }

    setPos((prev) => {
      if (prev) return clampPos(prev.left, prev.top)
      return clampPos(window.innerWidth - BOX_W - 28, window.innerHeight - BOX_H - 32)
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

  const triggerChampionSplash = () => {
    danceTimerRef.current = 1.25

    const boxPalette = [
      { box: '#ef4444', ribbon: '#facc15' },
      { box: '#10b981', ribbon: '#fef08a' },
      { box: '#3b82f6', ribbon: '#f8fafc' },
      { box: '#f59e0b', ribbon: '#dc2626' },
      { box: '#ec4899', ribbon: '#fde047' },
    ]
    const flowerPalette = [
      { petal: '#f472b6', center: '#fde047' },
      { petal: '#c084fc', center: '#fef08a' },
      { petal: '#fb7185', center: '#fef9c3' },
      { petal: '#38bdf8', center: '#fef08a' },
      { petal: '#fbbf24', center: '#ffffff' },
      { petal: '#34d399', center: '#fef08a' },
    ]

    const baseId = burstCounterRef.current
    burstCounterRef.current += 40

    const giftAngles = [-175, -150, -125, -100, -75, -45, -20, 15]
    const newGifts: DesktopGiftBurst[] = giftAngles.map((deg, idx) => {
      const palette = boxPalette[idx % boxPalette.length]
      const rad = (deg * Math.PI) / 180
      const distance = 125 + (idx % 3) * 55 + Math.random() * 35
      return {
        id: baseId + idx,
        dx: Math.cos(rad) * distance,
        dy: Math.sin(rad) * distance - 24,
        rot: (Math.random() - 0.5) * 140,
        boxColor: palette.box,
        ribbonColor: palette.ribbon,
      }
    })

    const flowerAngles = [-185, -162, -138, -114, -90, -66, -42, -18, 8, 28, -152, -82]
    const newFlowers: DesktopFlowerBubbleBurst[] = flowerAngles.map((deg, idx) => {
      const palette = flowerPalette[idx % flowerPalette.length]
      const rad = (deg * Math.PI) / 180
      const distance = 140 + (idx % 4) * 52 + Math.random() * 40
      return {
        id: baseId + 15 + idx,
        dx: Math.cos(rad) * distance,
        dy: Math.sin(rad) * distance - 30,
        petalColor: palette.petal,
        centerColor: palette.center,
      }
    })

    setGiftBurst(newGifts)
    setFlowerBurst(newFlowers)

    window.setTimeout(() => {
      setGiftBurst((prev) => prev.filter((item) => !newGifts.some((g) => g.id === item.id)))
      setFlowerBurst((prev) => prev.filter((item) => !newFlowers.some((f) => f.id === item.id)))
    }, 1850)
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
      const speed = 0.055 + walkEnergyRef.current * 0.14 + (isDancing ? 0.18 : 0)
      stepCycle += speed

      const bobY =
        Math.abs(Math.sin(stepCycle * 2)) * (3.2 + walkEnergyRef.current * 2.4 + (isDancing ? 6 : 0))
      const swayX = isDancing ? Math.sin(stepCycle * 1.5) * 7 : 0
      const tilt = isDancing
        ? Math.sin(stepCycle * 2) * 7.5
        : Math.sin(stepCycle) * (2.2 + walkEnergyRef.current * 1.6)
      const legOffset = Math.sin(stepCycle * 2) * (3.6 + walkEnergyRef.current * 2.8 + (isDancing ? 3.5 : 0))

      if (santaGroupRef.current) {
        santaGroupRef.current.setAttribute(
          'transform',
          `translate(${102 + swayX}, ${156 - bobY}) rotate(${tilt})`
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
          const wave = Math.sin(stepCycle * 5) * 26
          leftArmRef.current.setAttribute('transform', `rotate(${-30 - wave}, -16, -32)`)
          rightArmRef.current.setAttribute('transform', `rotate(${30 + wave}, 16, -32)`)
        } else {
          leftArmRef.current.setAttribute('transform', 'rotate(0, -16, -32)')
          rightArmRef.current.setAttribute('transform', 'rotate(0, 16, -32)')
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
      const nextLeft = Math.min(Math.max(12, ds.originLeft + dx), Math.max(12, vw - BOX_W - 12))
      const nextTop = Math.min(Math.max(96, ds.originTop + dy), Math.max(96, vh - BOX_H - 20))

      setPos({ left: nextLeft, top: nextTop })
    }

    const onWindowPointerUp = () => {
      const ds = dragStateRef.current
      if (!ds.active) return

      const wasTap = !ds.moved
      ds.active = false
      setIsDragging(false)

      if (wasTap) {
        triggerChampionSplash()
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
      aria-label="Drag Santa or tap for a big Christmas gift and flower splash"
      className={`fixed z-30 select-none flex flex-col items-center cursor-grab active:cursor-grabbing transition-transform duration-150 ${
        isDragging ? 'scale-105' : 'hover:scale-[1.03]'
      }`}
    >
      <div className="bg-[#072d1d] text-amber-300 border-2 border-amber-400 text-xs font-black px-3.5 py-1 rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.35)] -mb-3 tracking-wide whitespace-nowrap relative z-20">
        Merry Christmas • Tap for Splash!
      </div>

      <div className="relative w-[204px] h-[184px]">
        <svg
          viewBox="0 0 204 184"
          width={204}
          height={184}
          className="w-full h-full drop-shadow-[0_12px_24px_rgba(0,0,0,0.42)] overflow-visible relative z-10"
          aria-hidden="true"
        >
          <ellipse cx="102" cy="166" rx="36" ry="7" fill="rgba(7, 45, 29, 0.42)" />

          <g ref={santaGroupRef} transform="translate(102, 156)">
            <g ref={leftLegRef}>
              <rect
                x="-15"
                y="-11"
                width="12.5"
                height="14"
                rx="4"
                fill="#4a2511"
                stroke="#1c0d05"
                strokeWidth="1.5"
              />
              <rect x="-15.5" y="-13.5" width="13.5" height="4" rx="2" fill="#ffffff" />
            </g>
            <g ref={rightLegRef}>
              <rect
                x="2.5"
                y="-11"
                width="12.5"
                height="14"
                rx="4"
                fill="#4a2511"
                stroke="#1c0d05"
                strokeWidth="1.5"
              />
              <rect x="2" y="-13.5" width="13.5" height="4" rx="2" fill="#ffffff" />
            </g>

            <rect
              x="-20"
              y="-43"
              width="40"
              height="32"
              rx="13"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1.8"
            />
            <rect x="-2.4" y="-42" width="4.8" height="30" fill="#ffffff" />
            <rect x="-21.5" y="-15" width="43" height="5.5" rx="2.75" fill="#ffffff" />

            <rect x="-20.5" y="-26" width="41" height="6.5" fill="#2c1306" />
            <rect
              x="-5.5"
              y="-26.8"
              width="11"
              height="8"
              rx="1.5"
              fill="none"
              stroke="#facc15"
              strokeWidth="2.5"
            />

            <g ref={leftArmRef}>
              <path
                d="M -17 -35 Q -27 -23 -9 -28"
                fill="none"
                stroke="#dc2626"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <circle cx="-9" cy="-28" r="4.5" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.2" />
            </g>

            <g ref={rightArmRef}>
              <path
                d="M 17 -35 Q 27 -23 9 -28"
                fill="none"
                stroke="#dc2626"
                strokeWidth="7.5"
                strokeLinecap="round"
              />
              <circle cx="9" cy="-28" r="4.5" fill="#fbcfe8" stroke="#9d174d" strokeWidth="1.2" />
            </g>

            <circle cx="0" cy="-28.5" r="3.4" fill="#fb7185" />

            <circle
              cx="0"
              cy="-55"
              r="15"
              fill="#fbcfe8"
              stroke="#9d174d"
              strokeWidth="1.5"
            />
            <circle cx="-8.5" cy="-52.5" r="3.6" fill="rgba(244, 114, 182, 0.65)" />
            <circle cx="8.5" cy="-52.5" r="3.6" fill="rgba(244, 114, 182, 0.65)" />
            <circle cx="0" cy="-53.5" r="3.5" fill="#fb7185" />

            <circle cx="-5.5" cy="-57.5" r="2.4" fill="#0f172a" />
            <circle cx="5.5" cy="-57.5" r="2.4" fill="#0f172a" />

            <path d="M -14.5 -47.5 A 14.5 14.5 0 0 0 14.5 -47.5 Z" fill="#ffffff" />
            <circle cx="-7" cy="-49" r="6.5" fill="#ffffff" />
            <circle cx="7" cy="-49" r="6.5" fill="#ffffff" />

            <path
              d="M -15.5 -64.5 Q 0 -90 22 -67 L 15 -62 Z"
              fill="#dc2626"
              stroke="#7f1d1d"
              strokeWidth="1.5"
            />
            <rect x="-17" y="-68" width="34" height="6.5" rx="3.25" fill="#ffffff" />
            <circle cx="23.5" cy="-66.5" r="5.5" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.2" />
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
            className="desktop-santa-gift-splash pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
          >
            <svg viewBox="0 0 32 32" width={36} height={36} className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.35)]">
              <rect x="4" y="9" width="24" height="20" rx="3.5" fill={gift.boxColor} stroke="#ffffff" strokeWidth="1.2" />
              <rect x="14.5" y="9" width="3" height="20" fill={gift.ribbonColor} />
              <rect x="4" y="17.5" width="24" height="3" fill={gift.ribbonColor} />
              <circle cx="12" cy="7" r="3.4" fill="none" stroke={gift.ribbonColor} strokeWidth="2.2" />
              <circle cx="20" cy="7" r="3.4" fill="none" stroke={gift.ribbonColor} strokeWidth="2.2" />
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
            className="desktop-santa-flower-splash pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-40"
          >
            <svg viewBox="0 0 36 36" width={38} height={38} className="drop-shadow-[0_6px_12px_rgba(0,0,0,0.25)]">
              <circle cx="18" cy="18" r="15.5" fill="rgba(255,255,255,0.45)" stroke="#ffffff" strokeWidth="1.6" />
              <circle cx="12.5" cy="12.5" r="3.2" fill="rgba(255,255,255,0.9)" />
              <circle cx="18" cy="11" r="3.6" fill={bubble.petalColor} />
              <circle cx="24" cy="15.5" r="3.6" fill={bubble.petalColor} />
              <circle cx="21.5" cy="22.5" r="3.6" fill={bubble.petalColor} />
              <circle cx="14.5" cy="22.5" r="3.6" fill={bubble.petalColor} />
              <circle cx="12" cy="15.5" r="3.6" fill={bubble.petalColor} />
              <circle cx="18" cy="18" r="3.4" fill={bubble.centerColor} />
            </svg>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function DesktopHomePage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [loading, setLoading] = useState(true)
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null)
  const [showModal, setShowModal] = useState(false)

  // Storefront live vs Pre-Order state
  const [isStoreLive, setIsStoreLive] = useState(true)

  // Kitchen Maintenance Mode state
  const [kitchenMaintenanceActive, setKitchenMaintenanceActive] = useState(false)
  const [maintenanceModalOpen, setMaintenanceModalOpen] = useState(false)

  // Mr. Tell AI State
  const [aiQuery, setAiQuery] = useState('')
  const [aiSearching, setAiSearching] = useState(false)
  const [mrTellAnswer, setMrTellAnswer] = useState<{
    message: string
    action?: string
    questionType?: string
  } | null>(null)
  const autoDismissTimerRef = useRef<NodeJS.Timeout | null>(null)

  const [activeHoverCategory, setActiveHoverCategory] = useState<string | null>(null)
  const [dropdownPosition, setDropdownPosition] = useState<{ top: number; left: number } | null>(null)
  const buttonRefs = useRef<Record<string, HTMLDivElement | null>>({})

  const categoryScrollRef = useRef<HTMLDivElement | null>(null)
  const [isPaused, setIsPaused] = useState(false)

  const [customInputs, setCustomInputs] = useState<Record<string, string>>({})
  const [customSubmitted, setCustomSubmitted] = useState<Record<string, boolean>>({})

  const supabase = createClient()

  useEffect(() => {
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

    fetchProducts()

    const scrollContainer = categoryScrollRef.current
    let scrollInterval: NodeJS.Timeout | null = null

    if (scrollContainer) {
      scrollInterval = setInterval(() => {
        if (!isPaused && scrollContainer) {
          const maxScroll = scrollContainer.scrollWidth / 2
          if (scrollContainer.scrollLeft >= maxScroll) {
            scrollContainer.scrollLeft = 0
          } else {
            scrollContainer.scrollLeft += 1.2
          }
        }
      }, 25)
    }

    return () => {
      if (autoDismissTimerRef.current) clearTimeout(autoDismissTimerRef.current)
      if (scrollInterval) clearInterval(scrollInterval)
      window.removeEventListener('storage', checkStoreStatus)
      window.removeEventListener('deechoi_store_status_change', checkStoreStatus)
    }
  }, [isPaused])

  useEffect(() => {
    const search = searchParams.get('search')
    if (search) {
      setSearchQuery(search)
      filterData(search, selectedCategory, products)
    }
  }, [searchParams])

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
      filterData(searchQuery, selectedCategory, productList)
    } catch (error) {
      console.error('Failed to fetch storefront products:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterData = (query: string, category: string, allProducts: Product[]) => {
    let result = [...allProducts]

    if (category !== 'All') {
      result = result.filter(
        (product) => product.category?.toLowerCase() === category.toLowerCase()
      )
    }

    if (query.trim()) {
      const lowercaseQuery = query.toLowerCase()
      result = result.filter(
        (product) =>
          product.name.toLowerCase().includes(lowercaseQuery) ||
          product.description?.toLowerCase().includes(lowercaseQuery) ||
          product.category?.toLowerCase().includes(lowercaseQuery)
      )
    }

    setFilteredProducts(result)
  }

  const handleAiSmartSearch = async (customPrompt?: string) => {
    const queryToUse = (typeof customPrompt === 'string' ? customPrompt : aiQuery).trim()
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
        body: JSON.stringify({ query: queryToUse }),
      })

      const data = await res.json()
      if (!res.ok || !data.result) {
        throw new Error(data.error || 'Unable to retrieve answer from knowledge base.')
      }

      const result = data.result
      setMrTellAnswer({
        message: result.summaryMessage,
        action: result.action,
        questionType: result.questionType,
      })

      setAiQuery('')

      autoDismissTimerRef.current = setTimeout(() => {
        setMrTellAnswer(null)
      }, 20000)

      if (result.matchedProductIds && result.matchedProductIds.length > 0) {
        const matched = products.filter((p) => result.matchedProductIds.includes(p.id))
        if (matched.length > 0) {
          setFilteredProducts(matched)
          setSelectedCategory('All')
        } else {
          setFilteredProducts(products)
        }
      } else if (result.action === 'filter' && result.keywordFilter) {
        filterData(result.keywordFilter, 'All', products)
      } else {
        setFilteredProducts(products)
      }

      scrollToMenu()
    } catch (err: unknown) {
      const errorMsg = err instanceof Error ? err.message : 'Could not process query.'
      setMrTellAnswer({
        message: `I encountered an issue retrieving the latest information: "${errorMsg}". Please feel free to search our menu items below or chat with us on WhatsApp!`,
        action: 'general',
      })
      setAiQuery('')
      setFilteredProducts(products)
      scrollToMenu()
    } finally {
      setAiSearching(false)
    }
  }

  const handleSearchChange = (query: string) => {
    setSearchQuery(query)
    filterData(query, selectedCategory, products)
  }

  const handleCategorySelect = (categoryName: string, subCategoryItem?: string) => {
    if (categoryName.toLowerCase() === 'cakes') {
      router.push('/cakes')
      setActiveHoverCategory(null)
      return
    }

    setSelectedCategory(categoryName)
    const activeSearch = subCategoryItem || searchQuery
    if (subCategoryItem) {
      setSearchQuery(subCategoryItem)
    }
    filterData(activeSearch, categoryName, products)
    setActiveHoverCategory(null)
  }

  const handleMouseEnter = (catName: string) => {
    setIsPaused(true)
    const elem = buttonRefs.current[catName]
    if (elem) {
      const rect = elem.getBoundingClientRect()
      setDropdownPosition({
        top: rect.bottom + 4,
        left: Math.min(rect.left, window.innerWidth - 340)
      })
    }
    setActiveHoverCategory(catName)
  }

  const handleMouseLeave = () => {
    setIsPaused(false)
    setActiveHoverCategory(null)
  }

  const handleCustomSubmit = (categoryName: string) => {
    const note = customInputs[categoryName]
    if (!note || !note.trim()) return

    setCustomSubmitted({ ...customSubmitted, [categoryName]: true })
    setTimeout(() => {
      setCustomSubmitted((prev) => ({ ...prev, [categoryName]: false }))
    }, 3000)

    handleCategorySelect(categoryName, note)
    scrollToMenu()
  }

  const handleViewDetails = (productId: string) => {
    // HARD INTERCEPT: If maintenance mode is active, block viewing details entirely
    if (kitchenMaintenanceActive) {
      setMaintenanceModalOpen(true)
      return
    }
    setSelectedProductId(productId)
    setShowModal(true)
  }

  const scrollToMenu = () => {
    const element = document.getElementById('our-menu-section')
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
  }

  const dismissMrTellAnswer = () => {
    if (autoDismissTimerRef.current) clearTimeout(autoDismissTimerRef.current)
    setMrTellAnswer(null)
  }

  const activeCategoryConfig = CATEGORIES.find((c) => c.name === activeHoverCategory)

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans relative">
      <EventPromoModal />

      <StorefrontHeader />

      {kitchenMaintenanceActive && (
        <div className="bg-amber-500 text-[#0A2E1D] px-4 py-3 text-center text-xs font-black uppercase tracking-wider sticky top-20 z-50 shadow-lg flex items-center justify-center gap-2 animate-pulse">
          <Plane className="w-4 h-4" />
          <span>Kitchen Maintenance Mode Active: Our kitchen is currently on maintenance. You can view products and register for courses!</span>
        </div>
      )}

      {!kitchenMaintenanceActive && !isStoreLive && (
        <div className="bg-amber-600 text-white px-4 py-2.5 text-center text-xs font-black uppercase tracking-wider sticky top-20 z-50 shadow-md flex items-center justify-center gap-2">
          <AlertTriangle className="w-4 h-4 animate-bounce" />
          <span>Notice: Storefront is currently in <span className="underline">Pre-Order Mode</span>. Live sales are closed for the day. You can still schedule pre-orders!</span>
        </div>
      )}

      {/* Mr. Tell AI Concierge & Knowledge Search Bar */}
      <section className="bg-gradient-to-r from-[#041a11] via-[#072d1d] to-[#041a11] border-b border-[#EAA823]/30 py-3 text-white relative z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-shrink-0">
              <div className="w-8 h-8 rounded-xl bg-[#EAA823] text-[#072d1d] flex items-center justify-center font-black shadow-md">
                <Sparkles className="w-4 h-4 fill-current" />
              </div>
              <div>
                <h4 className="text-xs font-black text-[#EAA823] uppercase tracking-wider">
                  Mr. Tell AI Concierge
                </h4>
                <p className="text-[10px] text-emerald-200/80">
                  Ask opening hours, pickup locations, food advice, and dinner ideas
                </p>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleAiSmartSearch()
              }}
              className="relative flex items-center w-full lg:max-w-xl"
            >
              <div className="absolute left-3.5 flex items-center pointer-events-none text-[#EAA823]">
                {aiSearching ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#EAA823]" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
              </div>

              <input
                type="text"
                value={aiQuery}
                onChange={(e) => setAiQuery(e.target.value)}
                placeholder="Ask Mr. Tell anything (e.g. 'Where is pickup?', 'Best dinner meals?')..."
                className="w-full bg-[#0a3a26] text-white placeholder-emerald-200/60 text-xs sm:text-sm pl-10 pr-24 py-2.5 rounded-xl border border-emerald-500/30 focus:border-[#EAA823] focus:ring-1 focus:ring-[#EAA823] outline-none shadow-inner transition"
              />

              <div className="absolute right-1.5 flex items-center gap-1">
                {aiQuery && (
                  <button
                    type="button"
                    onClick={() => setAiQuery('')}
                    className="p-1.5 text-gray-400 hover:text-white rounded-full transition cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}

                <button
                  type="submit"
                  disabled={aiSearching || !aiQuery.trim()}
                  className="bg-[#EAA823] hover:bg-white text-[#072d1d] text-xs font-black px-4 py-1.5 rounded-lg flex items-center gap-1.5 shadow-md transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  <span>Ask Mr. Tell</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </form>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] pt-1">
            <span className="text-[#EAA823] font-bold flex-shrink-0 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              <span>Trending Prompts:</span>
            </span>
            <button
              type="button"
              onClick={() => handleAiSmartSearch('Where are your pickup locations and delivery points in Port Harcourt?')}
              className="bg-white/10 hover:bg-white/20 text-emerald-100 px-3 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition flex items-center gap-1"
            >
              <Truck className="w-3 h-3 text-[#EAA823]" />
              <span>Pickup &amp; Delivery Locations</span>
            </button>
            <button
              type="button"
              onClick={() => handleAiSmartSearch('When do you open and close?')}
              className="bg-white/10 hover:bg-white/20 text-emerald-100 px-3 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition flex items-center gap-1"
            >
              <Clock className="w-3.5 h-3.5 text-[#EAA823]" />
              <span>Opening Hours</span>
            </button>
            <button
              type="button"
              onClick={() => handleAiSmartSearch('What is your best meal recommendation for dinner tonight?')}
              className="bg-white/10 hover:bg-white/20 text-emerald-100 px-3 py-1 rounded-full border border-white/10 flex-shrink-0 cursor-pointer whitespace-nowrap transition"
            >
              🍲 Dinner Recommendations
            </button>
            <button
              type="button"
              onClick={() => handleAiSmartSearch('What are the health benefits of Zobo and ginger?')}
              className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 px-3 py-1 rounded-full border border-amber-400/30 flex-shrink-0 cursor-pointer whitespace-nowrap transition"
            >
              🍷 Health Benefits of Zobo
            </button>
          </div>
        </div>
      </section>

      <WaitlistCountdownSection />

      {/* Christmas Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#0A2E1D] via-[#072517] to-[#04180f] text-white pt-8 pb-16 lg:pb-24 rounded-none">
        <DesktopFallingChristmasLights />
        <div className="absolute inset-0 opacity-10 pointer-events-none bg-[radial-gradient(#EAA823_1px,transparent_1px)] [background-size:16px_16px]" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 bg-[#12422C] text-[#EAA823] px-4 py-2 rounded-full border border-[#EAA823]/20 text-sm font-semibold">
                  <Truck className="w-4 h-4 text-[#EAA823]" />
                  <span>Fast Delivery Across Port Harcourt</span>
                </div>
                <div className="inline-flex items-center gap-1.5 bg-red-600/30 border border-red-400/40 backdrop-blur-sm rounded-full px-3.5 py-2 text-xs font-bold text-amber-200">
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>Christmas Special</span>
                </div>
              </div>

              <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.1]">
                Fastest <br />
                <span className="text-[#EAA823]">Delivery</span> &amp; <br />
                Easy <span className="text-[#EAA823]">Pickup.</span>
              </h1>

              <p className="text-gray-300 text-lg max-w-lg leading-relaxed">
                Celebrate Christmas with freshly prepared meals and treats delivered across Port Harcourt. Join the VIP waitlist for exclusive opening vouchers.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Button
                  onClick={scrollToMenu}
                  className="bg-[#0A2E1D] border-2 border-[#EAA823] text-white hover:bg-[#EAA823] hover:text-[#0A2E1D] px-8 py-6 rounded-full font-bold text-base flex items-center gap-3 transition-all duration-300 shadow-lg cursor-pointer"
                >
                  Explore Food Menu
                  <span className="bg-[#EAA823] text-[#0A2E1D] p-1.5 rounded-full">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </Button>

                <Button
                  onClick={() => router.push('/cakes')}
                  variant="outline"
                  className="bg-white text-[#0A2E1D] hover:bg-gray-100 border-none px-8 py-6 rounded-full font-bold text-base flex items-center gap-2 shadow-md cursor-pointer"
                >
                  <Cake className="w-5 h-5 text-[#EAA823]" />
                  Cakes Collection
                </Button>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-8 border-t border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#12422C] rounded-full text-[#EAA823]">
                    <Clock className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-gray-200">Lightning Fast Delivery</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#12422C] rounded-full text-[#EAA823]">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-gray-200">Safe &amp; Secure Payments</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-[#12422C] rounded-full text-[#EAA823]">
                    <Headphones className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-gray-200">24/7 Customer Support</span>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 relative flex flex-col justify-center items-center">
              <div className="relative w-full max-w-lg aspect-square flex flex-col items-center justify-center">
                <div className="absolute inset-0 bg-[#EAA823] rounded-full opacity-20 filter blur-3xl transform scale-90" />
                <div className="absolute inset-4 border-2 border-dashed border-[#EAA823]/40 rounded-full animate-spin-slow" />
                <div className="relative z-10 flex flex-col items-center justify-center">
                  <DesktopGlowingSpiralTree />
                  <img
                    src="/images/hero-delivery.png"
                    alt="De-echoi Delivery Rider"
                    className="w-56 h-56 object-contain drop-shadow-2xl -mt-4"
                    onError={(e) => {
                      e.currentTarget.src = '/mobile_bike.png'
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Ribbon Bar */}
      <section className="bg-[#072215] text-white py-4 border-y border-[#EAA823]/20 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-sm font-medium">
          <div className="flex items-center gap-2 text-[#EAA823]">
            <Heart className="w-5 h-5 fill-[#EAA823]" />
            <span className="text-white font-semibold">Good Food. Great Experience. <span className="text-[#EAA823]">Quality made just for You.🧑‍🍳</span></span>
          </div>
          <div className="flex items-center gap-8 text-gray-300">
            <div className="flex items-center gap-2">
              <Leaf className="w-4 h-4 text-[#EAA823]" />
              <span>Fresh Ingredients</span>
            </div>
            <div className="flex items-center gap-2">
              <ChefHat className="w-4 h-4 text-[#EAA823]" />
              <span>Hygienic Preparation</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#EAA823]" />
              <span>On-time Delivery</span>
            </div>
          </div>
        </div>
      </section>

      {/* Category Navigation Bar */}
      <section
        className="py-6 bg-white border-b border-gray-100 sticky top-20 z-40 shadow-sm w-full"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          if (!activeHoverCategory) {
            setIsPaused(false)
          }
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-extrabold text-[#0A2E1D]">Browse Categories</h3>
                <p className="text-xs text-gray-500">Explore our preview menu options</p>
              </div>

              <div className="relative w-full md:w-72 flex-shrink-0">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  type="text"
                  placeholder="Search meals, dishes..."
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  className="pl-9 pr-4 py-2 bg-gray-50 border-gray-200 rounded-full focus:bg-white focus:border-[#0A2E1D] text-sm"
                />
              </div>
            </div>

            <div
              ref={categoryScrollRef}
              className="w-full max-w-full overflow-x-auto pb-3 pt-1 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent no-scrollbar"
            >
              <div className="flex items-center gap-2 min-w-max pr-6">
                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  const hasGroups = cat.groups && cat.groups.length > 0
                  const isHovered = activeHoverCategory === cat.name

                  return (
                    <div
                      key={cat.name}
                      ref={(el) => {
                        buttonRefs.current[cat.name] = el
                      }}
                      className="relative pb-1"
                      onMouseEnter={() => handleMouseEnter(cat.name)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        onClick={() => handleCategorySelect(cat.name)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 border cursor-pointer ${
                          cat.isCakeRoute
                            ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                            : isSelected || isHovered
                            ? 'bg-[#0A2E1D] text-[#EAA823] border-[#0A2E1D] shadow-md'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                        }`}
                      >
                        {cat.image ? (
                          <div className="relative w-6 h-6 rounded-full overflow-hidden border border-gray-300 flex-shrink-0">
                            <Image src={cat.image} alt={cat.name} fill className="object-cover" />
                          </div>
                        ) : (
                          <span className={`p-1 rounded-full flex-shrink-0 ${isSelected || isHovered ? 'bg-[#EAA823] text-[#0A2E1D]' : 'bg-gray-200 text-gray-600'}`}>
                            {cat.icon}
                          </span>
                        )}
                        <span>{cat.name}</span>
                        {cat.isCakeRoute && (
                          <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.2 rounded-full">Dedicated Page</span>
                        )}
                        {hasGroups && (
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 flex-shrink-0 ${isHovered ? 'rotate-180 text-[#EAA823]' : 'text-gray-400'}`} />
                        )}
                      </button>
                    </div>
                  )
                })}

                {CATEGORIES.map((cat) => {
                  const isSelected = selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  const hasGroups = cat.groups && cat.groups.length > 0
                  const isHovered = activeHoverCategory === `dup-${cat.name}`

                  return (
                    <div
                      key={`dup-${cat.name}`}
                      className="relative pb-1"
                      onMouseEnter={() => handleMouseEnter(`dup-${cat.name}`)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <button
                        onClick={() => handleCategorySelect(cat.name)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 border cursor-pointer ${
                          cat.isCakeRoute
                            ? 'bg-amber-50 text-amber-900 border-amber-300 hover:bg-amber-100'
                            : isSelected || isHovered
                            ? 'bg-[#0A2E1D] text-[#EAA823] border-[#0A2E1D] shadow-md'
                            : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100 hover:border-gray-300'
                        }`}
                      >
                        {cat.image ? (
                          <div className="relative w-6 h-6 rounded-full overflow-hidden border border-gray-300 flex-shrink-0">
                            <Image src={cat.image} alt={cat.name} fill className="object-cover" />
                          </div>
                        ) : (
                          <span className={`p-1 rounded-full flex-shrink-0 ${isSelected || isHovered ? 'bg-[#EAA823] text-[#0A2E1D]' : 'bg-gray-200 text-gray-600'}`}>
                            {cat.icon}
                          </span>
                        )}
                        <span>{cat.name}</span>
                        {cat.isCakeRoute && (
                          <span className="bg-amber-500 text-white text-[9px] px-1.5 py-0.2 rounded-full">Dedicated Page</span>
                        )}
                        {hasGroups && (
                          <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 flex-shrink-0 ${isHovered ? 'rotate-180 text-[#EAA823]' : 'text-gray-400'}`} />
                        )}
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Hover Mega Menu */}
        {activeCategoryConfig?.groups && activeCategoryConfig.groups.length > 0 && dropdownPosition && (
          <div
            style={{
              position: 'fixed',
              top: `${dropdownPosition.top}px`,
              left: `${dropdownPosition.left}px`,
            }}
            className="z-[9999] min-w-[280px] sm:min-w-[320px] max-w-[90vw] pt-2 -mt-2 animate-in fade-in slide-in-from-top-1 duration-150"
            onMouseEnter={() => {
              setIsPaused(true)
              setActiveHoverCategory(activeCategoryConfig.name)
            }}
            onMouseLeave={handleMouseLeave}
          >
            <div className="bg-[#0A2E1D] text-white rounded-2xl shadow-2xl border border-[#EAA823]/30 p-4 space-y-4 whitespace-normal">
              <div className="flex items-center justify-between pb-2 border-b border-white/10">
                <span className="text-xs font-bold uppercase tracking-wider text-[#EAA823] flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  {activeCategoryConfig.name} Options
                </span>
                <span className="text-[10px] text-gray-400">Select option</span>
              </div>

              {activeCategoryConfig.groups.map((group, gIdx) => (
                <div key={gIdx} className="space-y-2">
                  {group.groupTitle && (
                    <p className="text-xs font-semibold text-gray-300">{group.groupTitle}</p>
                  )}
                  <div className="grid grid-cols-1 gap-1">
                    {group.items.map((item, iIdx) => (
                      <div key={iIdx}>
                        {!item.isCustom ? (
                          <button
                            onClick={() => handleCategorySelect(activeCategoryConfig.name, item.label)}
                            className="w-full text-left p-2 rounded-xl hover:bg-[#12422C] transition-colors flex flex-col group/item cursor-pointer"
                          >
                            <span className="text-xs font-bold text-white group-hover/item:text-[#EAA823] transition-colors">
                              {item.label}
                            </span>
                            {item.desc && (
                              <span className="text-[10px] text-gray-400">{item.desc}</span>
                            )}
                          </button>
                        ) : (
                          <div className="p-3 bg-[#12422C] rounded-xl border border-[#EAA823]/30 mt-1 space-y-2">
                            <div>
                              <span className="text-xs font-bold text-[#EAA823] block">{item.label}</span>
                              <span className="text-[10px] text-gray-300">{item.desc}</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Input
                                type="text"
                                placeholder="e.g. Extra protein, special instructions..."
                                value={customInputs[activeCategoryConfig.name] || ''}
                                onChange={(e) => setCustomInputs({ ...customInputs, [activeCategoryConfig.name]: e.target.value })}
                                className="bg-[#0A2E1D] border-[#EAA823]/30 text-white placeholder:text-gray-500 text-xs py-1 px-2.5 h-8 rounded-lg focus-visible:ring-[#EAA823]"
                              />
                              <Button
                                size="sm"
                                onClick={() => handleCustomSubmit(activeCategoryConfig.name)}
                                className="bg-[#EAA823] text-[#0A2E1D] hover:bg-white h-8 px-2.5 rounded-lg text-xs font-bold flex-shrink-0 cursor-pointer"
                              >
                                <Send className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Customer Reviews Section */}
      <section className="py-8 bg-[#FDFBF7] border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <CustomerReviewsSection />
        </div>
      </section>

      {/* Food Menu Listing */}
      <section className="py-16 scroll-mt-24" id="our-menu-section">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {mrTellAnswer && (
            <div className="relative overflow-hidden bg-gradient-to-br from-[#072d1d] via-[#0a3a26] to-[#041a11] text-white p-6 rounded-3xl border-2 border-[#EAA823]/50 shadow-2xl space-y-4 animate-in fade-in slide-in-from-top-3 duration-300">
              <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#EAA823] to-amber-300"
                  style={{ animation: 'shrink 20s linear forwards' }}
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#EAA823] text-[#072d1d] flex items-center justify-center font-black shadow-md">
                    <Sparkles className="w-4 h-4 fill-current" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#EAA823] uppercase tracking-wider">
                      Mr. Tell&apos;s Response
                    </h3>
                    <p className="text-xs text-emerald-200/70">
                      Live Store Knowledge &bull; Auto-dismisses in 20s
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={dismissMrTellAnswer}
                  className="p-2 text-gray-400 hover:text-white rounded-full bg-white/5 hover:bg-white/10 transition cursor-pointer"
                  aria-label="Close answer box"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-black/30 rounded-2xl p-4 border border-white/10 text-sm text-emerald-50 leading-relaxed whitespace-pre-line font-medium">
                {mrTellAnswer.message}
              </div>

              {mrTellAnswer.action === 'chat_order' && (
                <Link href="/my-messages" className="inline-block pt-1">
                  <Button className="bg-[#EAA823] hover:bg-white text-[#072d1d] font-black text-xs px-6 py-3 rounded-xl flex items-center gap-2 cursor-pointer shadow-md">
                    <MessageCircle className="w-4 h-4" />
                    <span>Open Custom Order &amp; Invoice Chat</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}

              {mrTellAnswer.action === 'checkout' && (
                <Link href="/cart" className="inline-block pt-1">
                  <Button className="bg-[#EAA823] hover:bg-white text-[#072d1d] font-black text-xs px-6 py-3 rounded-xl flex items-center gap-2 cursor-pointer shadow-md">
                    <ShoppingBag className="w-4 h-4" />
                    <span>Proceed to Cart &amp; Checkout</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
            </div>
          )}

          <div className="flex flex-col md:flex-row md:items-end justify-between pb-4 border-b border-gray-200">
            <div>
              <span className="text-[#EAA823] font-bold text-sm tracking-wider uppercase">Preview Catalog</span>
              <h2 className="text-4xl font-extrabold text-[#0A2E1D] mt-1">
                Our Food Menu
              </h2>
            </div>
            <p className="text-gray-500 font-medium mt-2 md:mt-0">
              Showing <span className="text-[#0A2E1D] font-bold">{filteredProducts.length}</span> item{filteredProducts.length !== 1 ? 's' : ''} {selectedCategory !== 'All' ? `in ${selectedCategory}` : ''}
            </p>
          </div>

          {loading ? (
            <div className="flex flex-col justify-center items-center py-20 space-y-4">
              <div className="w-12 h-12 border-4 border-[#0A2E1D] border-t-[#EAA823] rounded-full animate-spin" />
              <p className="text-gray-500 font-medium">Preparing delicious preview menu...</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 bg-white rounded-3xl border border-dashed border-gray-300 p-8 text-center">
              <p className="text-gray-500 text-lg font-medium">
                {searchQuery || selectedCategory !== 'All'
                  ? 'No meals matching your selected category filters.'
                  : 'No food products available at the moment.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  onClick={(e) => {
                    // STOP propagation so ProductCard's internal click doesn't trigger separately
                    e.stopPropagation()
                    if (kitchenMaintenanceActive) {
                      setMaintenanceModalOpen(true)
                    }
                  }}
                  className="relative group"
                >
                  {/* Overlay blocker when maintenance mode is active so clicks go straight to our interceptor */}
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
        </div>
      </section>

      {/* Draggable & Scroll-Walking Santa Companion with Champion Splash */}
      <DesktopWalkingSantaCompanion />

      {/* Only render product detail modal if maintenance is NOT active */}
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
          from {
            width: 100%;
          }
          to {
            width: 0%;
          }
        }
        @keyframes desktopSantaGiftSplash {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.5) rotate(0deg);
          }
          70% {
            opacity: 1;
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx, -140px), var(--dy, -110px)) scale(1.25) rotate(var(--rot, -65deg));
          }
        }
        @keyframes desktopSantaFlowerSplash {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(0.5);
          }
          70% {
            opacity: 0.95;
          }
          100% {
            opacity: 0;
            transform: translate(var(--dx, -120px), var(--dy, -140px)) scale(1.3);
          }
        }
        .desktop-santa-gift-splash {
          animation: desktopSantaGiftSplash 1.65s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .desktop-santa-flower-splash {
          animation: desktopSantaFlowerSplash 1.75s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  )
}