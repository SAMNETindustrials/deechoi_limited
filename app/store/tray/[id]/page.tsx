'use client'

import React, { useState, useEffect, use } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { useCart } from '@/lib/cart-context'
import { StorefrontHeader } from '@/components/storefront/header'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  ArrowLeft,
  ShoppingBag,
  Clock,
  Users,
  Plus,
  Minus,
  Loader2,
  Utensils,
  Sparkles,
  Flame,
  AlertCircle,
  XCircle,
  ShieldAlert,
  Info,
  FileText,
  MapPin,
  ChevronDown,
  Trash2,
  X
} from 'lucide-react'

interface TrayItem {
  id: string
  product_id?: string | null
  source?: 'database' | 'custom'
  name: string
  description?: string
  price: number
  state_prices?: Record<string, number>
  image_url: string
  max_quantity_per_tray?: number
}

interface TraySize {
  size_name: string
  base_price: number
  state_prices?: Record<string, number>
  max_slots: number
  empty_tray_image_url?: string
}

interface DefaultPrebuiltTray {
  enabled?: boolean
  name?: string
  description?: string
  base_price?: number
  image_url?: string
  selected_size_name?: string
  items?: {
    item_id: string
    name: string
    quantity: number
    unit_price: number
  }[]
}

interface CustomTrayExperience {
  button_label?: string
  subtitle?: string
  enable_interactive_gaming?: boolean
  allow_start_from_default?: boolean
}

interface TrayProduct {
  id: string
  name: string
  description: string
  price: number
  image_url: string
  category?: string
  servings?: number
  preparation_time_minutes?: number
  ingredients?: string[]
  allergens?: string[]
  storage_instructions?: string
  in_stock?: boolean
  is_available?: boolean
  is_time_bound?: boolean
  menu_section?: string
  available_from?: string
  available_to?: string
  min_order_quantity?: number
  state_prices?: Record<string, number>
  exclude_from_base_state?: boolean
  tray_details?: {
    tray_sizes?: TraySize[]
    available_tray_items?: TrayItem[]
    use_default_tray_image?: boolean
    default_tray_image_url?: string
    default_prebuilt_tray?: DefaultPrebuiltTray
    custom_tray_experience?: CustomTrayExperience
  }
}

const TRAY_REFERENCE_IMAGE = '/81AP+BKOMIL._AC_SX569_.jpg'
const FALLBACK_ITEM_IMAGE = '/Recipe2.jpg'

const DEFAULT_TRAY_SIZES: TraySize[] = [
  {
    size_name: 'Small Tray (Standard)',
    base_price: 5000,
    max_slots: 4,
    empty_tray_image_url: TRAY_REFERENCE_IMAGE,
  },
  {
    size_name: 'Medium Party Tray',
    base_price: 10000,
    max_slots: 8,
    empty_tray_image_url: TRAY_REFERENCE_IMAGE,
  },
  {
    size_name: 'Jumbo Banquet Tray',
    base_price: 18000,
    max_slots: 12,
    empty_tray_image_url: TRAY_REFERENCE_IMAGE,
  },
]

const DEFAULT_TRAY_ITEMS: TrayItem[] = [
  { id: 'ti-1', name: 'Crispy Spring Roll', price: 1500, image_url: '/Recipe2.jpg', max_quantity_per_tray: 5 },
  { id: 'ti-2', name: 'Peppered Samosa', price: 1500, image_url: '/Recipe2.jpg', max_quantity_per_tray: 5 },
  { id: 'ti-3', name: 'Grilled Turkey Wings', price: 4500, image_url: '/Recipe2.jpg', max_quantity_per_tray: 5 },
  { id: 'ti-4', name: 'Suya Beef Skewer', price: 3000, image_url: '/Recipe2.jpg', max_quantity_per_tray: 5 },
]

export default function SpecialTrayMenuPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const productId = resolvedParams.id

  const [supabase] = useState(() => createClient())
  const router = useRouter()
  const { addItem } = useCart()

  const [loading, setLoading] = useState(true)
  const [trayProduct, setTrayProduct] = useState<TrayProduct | null>(null)

  // Global & Time-Bound States
  const [isStoreLive, setIsStoreLive] = useState(true)
  const [isTimeValid, setIsTimeValid] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [selectedState, setSelectedState] = useState('Rivers')

  // Inline Specs Toggle (collapsed by default)
  const [showSpecs, setShowSpecs] = useState(false)

  // Default product display is selected by default; toggle switches to customizer
  const [isCustomizerActive, setIsCustomizerActive] = useState(false)
  const [isItemDropdownOpen, setIsItemDropdownOpen] = useState(true)

  const [selectedSizeIndex, setSelectedSizeIndex] = useState(0)
  const [trayCart, setTrayCart] = useState<Record<string, number>>({})
  const [lastPickedId, setLastPickedId] = useState<string | null>(null)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [customerNote, setCustomerNote] = useState('')

  // Outspoken vector tray tilt state
  const [trayTilt, setTrayTilt] = useState({ rotateX: 22, rotateY: -14, translateZ: 0 })

  const formatTime = (timeStr?: string | null) => {
    if (!timeStr) return ''
    const [h, m] = timeStr.split(':')
    const hours = parseInt(h, 10)
    const ampm = hours >= 12 ? 'PM' : 'AM'
    const formattedHours = hours % 12 || 12
    return `${formattedHours}:${m} ${ampm}`
  }

  useEffect(() => {
    setMounted(true)

    const savedState = localStorage.getItem('deechoi_selected_state')
    if (savedState) {
      setSelectedState(savedState)
    }

    const checkStoreStatus = async () => {
      const storeStatus = localStorage.getItem('deechoi_storefront_active')
      if (storeStatus !== null) {
        setIsStoreLive(storeStatus === 'true')
      } else {
        const { data } = await supabase
          .from('store_settings')
          .select('value')
          .eq('key', 'storefront_active')
          .single()
        if (data) {
          setIsStoreLive(data.value === 'true')
          localStorage.setItem('deechoi_storefront_active', data.value)
        }
      }
    }

    checkStoreStatus()

    window.addEventListener('storage', checkStoreStatus)
    window.addEventListener('deechoi_store_status_change', checkStoreStatus)

    const handleStateChange = (e: Event) => {
      const customEvent = e as CustomEvent
      if (customEvent.detail) {
        setSelectedState(customEvent.detail)
      }
    }
    window.addEventListener('deechoi_state_changed', handleStateChange as EventListener)

    fetchTrayProduct()

    return () => {
      window.removeEventListener('storage', checkStoreStatus)
      window.removeEventListener('deechoi_store_status_change', checkStoreStatus)
      window.removeEventListener('deechoi_state_changed', handleStateChange as EventListener)
    }
  }, [productId, supabase])

  useEffect(() => {
    if (trayProduct?.is_time_bound && trayProduct?.available_from && trayProduct?.available_to) {
      const checkTime = () => {
        const now = new Date()
        const currentHour = now.getHours().toString().padStart(2, '0')
        const currentMinute = now.getMinutes().toString().padStart(2, '0')
        const currentTime = `${currentHour}:${currentMinute}`

        let valid = false
        if (trayProduct.available_from! < trayProduct.available_to!) {
          valid =
            currentTime >= trayProduct.available_from! &&
            currentTime <= trayProduct.available_to!
        } else {
          valid =
            currentTime >= trayProduct.available_from! ||
            currentTime <= trayProduct.available_to!
        }
        setIsTimeValid(valid)
      }

      checkTime()
      const intervalId = setInterval(checkTime, 60000)
      return () => clearInterval(intervalId)
    } else {
      setIsTimeValid(true)
    }
  }, [trayProduct])

  const fetchTrayProduct = async () => {
    try {
      setLoading(true)
      setValidationError(null)
      setShowSpecs(false)
      setIsCustomizerActive(false)

      const { data, error } = await supabase
        .from('store_products')
        .select('*')
        .eq('id', productId)
        .single()

      let resolvedProduct: TrayProduct | null = null

      if (error || !data) {
        const { data: catData } = await supabase
          .from('store_products')
          .select('*')
          .eq('category', 'Special Food Trays')
          .limit(1)
          .single()

        if (catData) {
          resolvedProduct = catData
        } else {
          resolvedProduct = {
            id: productId || 'mock-tray-1',
            name: 'Special Food Tray',
            description:
              'Order our ready-to-go food tray as it is, or switch on the customizer to pick your own items and quantities.',
            price: 5000,
            image_url: TRAY_REFERENCE_IMAGE,
            category: 'Special Food Trays',
            tray_details: {
              tray_sizes: DEFAULT_TRAY_SIZES,
              available_tray_items: DEFAULT_TRAY_ITEMS,
              use_default_tray_image: true,
              default_tray_image_url: TRAY_REFERENCE_IMAGE,
            },
          }
        }
      } else {
        resolvedProduct = data
      }

      setTrayProduct(resolvedProduct)

      const sizes =
        resolvedProduct?.tray_details?.tray_sizes &&
        resolvedProduct.tray_details.tray_sizes.length > 0
          ? resolvedProduct.tray_details.tray_sizes
          : DEFAULT_TRAY_SIZES

      const prebuilt = resolvedProduct?.tray_details?.default_prebuilt_tray
      if (prebuilt?.selected_size_name) {
        const matchedIdx = sizes.findIndex((s) => s.size_name === prebuilt.selected_size_name)
        if (matchedIdx >= 0) {
          setSelectedSizeIndex(matchedIdx)
        }
      }

      if (prebuilt?.items && prebuilt.items.length > 0) {
        const initialCart: Record<string, number> = {}
        prebuilt.items.forEach((pItem) => {
          if (pItem.quantity > 0) {
            initialCart[pItem.item_id] = pItem.quantity
          }
        })
        setTrayCart(initialCart)
      }
    } catch (err) {
      console.error('Error fetching tray product:', err)
    } finally {
      setLoading(false)
    }
  }

  const currentSizes =
    trayProduct?.tray_details?.tray_sizes && trayProduct.tray_details.tray_sizes.length > 0
      ? trayProduct.tray_details.tray_sizes
      : DEFAULT_TRAY_SIZES

  const currentItems =
    trayProduct?.tray_details?.available_tray_items &&
    trayProduct.tray_details.available_tray_items.length > 0
      ? trayProduct.tray_details.available_tray_items
      : DEFAULT_TRAY_ITEMS

  const activeTraySize = currentSizes[selectedSizeIndex] || currentSizes[0]

  const getTraySizePrice = (sizeObj: TraySize) => {
    if (
      selectedState !== 'Rivers' &&
      sizeObj.state_prices &&
      sizeObj.state_prices[selectedState] !== undefined &&
      sizeObj.state_prices[selectedState] !== null
    ) {
      return Number(sizeObj.state_prices[selectedState])
    }
    return Number(sizeObj.base_price) || 0
  }

  const getTrayItemPrice = (itemObj: TrayItem) => {
    if (
      selectedState !== 'Rivers' &&
      itemObj.state_prices &&
      itemObj.state_prices[selectedState] !== undefined &&
      itemObj.state_prices[selectedState] !== null
    ) {
      return Number(itemObj.state_prices[selectedState])
    }
    return Number(itemObj.price) || 0
  }

  const getProductBasePrice = () => {
    if (!trayProduct) return 0
    if (
      selectedState !== 'Rivers' &&
      trayProduct.state_prices &&
      trayProduct.state_prices[selectedState] !== undefined &&
      trayProduct.state_prices[selectedState] !== null
    ) {
      return Number(trayProduct.state_prices[selectedState])
    }
    return Number(trayProduct.price) || 0
  }

  const isExcludedInCurrentState = () => {
    if (!trayProduct) return false
    if (selectedState === 'Rivers' && trayProduct.exclude_from_base_state) {
      return true
    }
    return false
  }

  const totalItemsCount = Object.values(trayCart).reduce((a, b) => a + b, 0)

  const itemsTotalPrice = Object.entries(trayCart).reduce((sum, [itemId, qty]) => {
    const item = currentItems.find((i) => i.id === itemId)
    return sum + (item ? getTrayItemPrice(item) * qty : 0)
  }, 0)

  const activeBasePrice = getTraySizePrice(activeTraySize)
  const prebuiltTrayConfig = trayProduct?.tray_details?.default_prebuilt_tray
  const defaultTrayOrderPrice =
    prebuiltTrayConfig?.enabled && typeof prebuiltTrayConfig.base_price === 'number'
      ? Number(prebuiltTrayConfig.base_price)
      : activeBasePrice + itemsTotalPrice

  const finalTrayPrice = isCustomizerActive
    ? activeBasePrice + itemsTotalPrice
    : defaultTrayOrderPrice || getProductBasePrice()

  const handleToggleCustomizer = (nextActive: boolean) => {
    setValidationError(null)
    setIsCustomizerActive(nextActive)
    if (nextActive) {
      setIsItemDropdownOpen(true)
    }
  }

  const handlePickItem = (itemId: string) => {
    setValidationError(null)
    const targetItem = currentItems.find((i) => i.id === itemId)
    const maxItemQty = targetItem?.max_quantity_per_tray ?? activeTraySize.max_slots
    const currentItemQty = trayCart[itemId] || 0

    if (currentItemQty >= maxItemQty) {
      setValidationError(
        `You can add at most ${maxItemQty} of ${targetItem?.name || 'this item'}.`
      )
      return
    }

    if (totalItemsCount >= activeTraySize.max_slots) {
      setValidationError(
        `This tray holds up to ${activeTraySize.max_slots} items. Pick a larger tray size to add more.`
      )
      return
    }

    setLastPickedId(itemId)
    setTrayTilt((prev) => ({
      rotateX: 16,
      rotateY: -8,
      translateZ: 12,
    }))
    setTimeout(() => {
      setLastPickedId(null)
      setTrayTilt({ rotateX: 22, rotateY: -14, translateZ: 0 })
    }, 360)

    setTrayCart((prev) => ({
      ...prev,
      [itemId]: currentItemQty + 1,
    }))
  }

  const handleDecrementItem = (itemId: string) => {
    setValidationError(null)
    setTrayCart((prev) => {
      const current = prev[itemId] || 0
      if (current <= 1) {
        const copy = { ...prev }
        delete copy[itemId]
        return copy
      }
      return { ...prev, [itemId]: current - 1 }
    })
  }

  const handleTrayPointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isCustomizerActive) return
    const rect = e.currentTarget.getBoundingClientRect()
    const xPct = (e.clientX - rect.left) / rect.width - 0.5
    const yPct = (e.clientY - rect.top) / rect.height - 0.5
    setTrayTilt({
      rotateX: Number((22 - yPct * 24).toFixed(2)),
      rotateY: Number((-14 + xPct * 32).toFixed(2)),
      translateZ: 6,
    })
  }

  const handleTrayPointerLeave = () => {
    setTrayTilt({ rotateX: 22, rotateY: -14, translateZ: 0 })
  }

  const handleAddToCart = () => {
    if (!trayProduct) return
    if (isExcludedInCurrentState()) {
      setValidationError(`This product is not available for delivery in ${selectedState} State.`)
      return
    }
    if (trayProduct.in_stock === false || trayProduct.is_available === false) {
      setValidationError('This product is currently out of stock.')
      return
    }

    if (!isCustomizerActive) {
      const defaultTitle = prebuiltTrayConfig?.name || `${trayProduct.name} (Default Tray)`
      const defaultImage =
        prebuiltTrayConfig?.image_url ||
        trayProduct.tray_details?.default_tray_image_url ||
        trayProduct.image_url ||
        TRAY_REFERENCE_IMAGE

      const selectedOptionsList: any[] = [
        {
          groupName: 'Tray Option',
          optionName: 'Default Tray',
          priceModifier: 0,
        },
        {
          groupName: 'Tray Size',
          optionName: activeTraySize.size_name,
          priceModifier: activeBasePrice,
        },
      ]

      if (prebuiltTrayConfig?.items && prebuiltTrayConfig.items.length > 0) {
        prebuiltTrayConfig.items.forEach((pItem) => {
          selectedOptionsList.push({
            groupName: 'Included Items',
            optionName: `${pItem.name} x${pItem.quantity}`,
            priceModifier: 0,
          })
        })
      }

      if (customerNote.trim()) {
        selectedOptionsList.push({
          groupName: 'Special Instructions / Note',
          optionName: customerNote.trim(),
          priceModifier: 0,
        })
      }

      addItem({
        id: `${trayProduct.id}-default`,
        product_id: trayProduct.id,
        name: defaultTitle,
        price: finalTrayPrice,
        quantity: 1,
        imageUrl: defaultImage,
        selected_options: selectedOptionsList,
        product_name: defaultTitle,
        unit_price: finalTrayPrice,
        final_price: finalTrayPrice,
        prep_time: trayProduct.preparation_time_minutes || undefined,
        image: undefined,
        cooking_time: undefined,
        fulfillment_time: undefined
      })

      router.push('/cart')
      return
    }

    const selectedOptionsList: any[] = [
      {
        groupName: 'Tray Option',
        optionName: 'Custom Tray',
        priceModifier: 0,
      },
      {
        groupName: 'Tray Size',
        optionName: activeTraySize.size_name,
        priceModifier: activeBasePrice,
      },
    ]

    Object.entries(trayCart).forEach(([itemId, qty]) => {
      const item = currentItems.find((i) => i.id === itemId)
      if (item && qty > 0) {
        selectedOptionsList.push({
          groupName: 'Tray Items',
          optionName: `${item.name} x${qty}`,
          priceModifier: getTrayItemPrice(item) * qty,
        })
      }
    })

    if (customerNote.trim()) {
      selectedOptionsList.push({
        groupName: 'Special Instructions / Note',
        optionName: customerNote.trim(),
        priceModifier: 0,
      })
    }

    const customDisplayName = `${trayProduct.name} (${activeTraySize.size_name})`
    const resolvedImage =
      activeTraySize.empty_tray_image_url ||
      trayProduct.tray_details?.default_tray_image_url ||
      trayProduct.image_url ||
      TRAY_REFERENCE_IMAGE

    addItem({
      id: `${trayProduct.id}-${activeTraySize.size_name}`,
      product_id: trayProduct.id,
      name: customDisplayName,
      price: finalTrayPrice,
      quantity: 1,
      imageUrl: resolvedImage,
      selected_options: selectedOptionsList,
      product_name: customDisplayName,
      unit_price: finalTrayPrice,
      final_price: finalTrayPrice,
      prep_time: trayProduct.preparation_time_minutes || undefined,
      image: undefined,
      cooking_time: undefined,
      fulfillment_time: undefined
    })

    router.push('/cart')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans">
        <StorefrontHeader />
        <div className="flex flex-col items-center justify-center py-32 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#EAA823]" />
          <p className="text-xs font-bold text-gray-500">Loading food tray details...</p>
        </div>
      </div>
    )
  }

  if (!trayProduct) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans">
        <StorefrontHeader />
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h2 className="text-2xl font-black text-[#0A2E1D]">Food tray not found</h2>
          <p className="text-sm text-gray-500">The product you are looking for is currently unavailable.</p>
          <Link href="/#our-menu-section">
            <Button className="bg-[#0A2E1D] text-white hover:bg-[#EAA823] hover:text-[#0A2E1D] font-bold rounded-full px-6 cursor-pointer">
              Browse Menu
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  const isExcluded = isExcludedInCurrentState()
  const isOutOfStock = trayProduct.in_stock === false || trayProduct.is_available === false
  const isTimeBlocked = isStoreLive && trayProduct.is_time_bound && !isTimeValid
  const isUnavailable = isOutOfStock || isTimeBlocked || isExcluded

  const hasIngredients = Array.isArray(trayProduct.ingredients) && trayProduct.ingredients.length > 0
  const hasAllergens = Array.isArray(trayProduct.allergens) && trayProduct.allergens.length > 0
  const hasPrepTime = Boolean(trayProduct.preparation_time_minutes)
  const hasStorage = Boolean(trayProduct.storage_instructions)
  const hasAnySpecs = hasPrepTime || hasIngredients || hasAllergens || hasStorage

  const defaultProductImage =
    trayProduct.tray_details?.use_default_tray_image === false
      ? trayProduct.image_url || TRAY_REFERENCE_IMAGE
      : trayProduct.tray_details?.default_tray_image_url ||
        trayProduct.image_url ||
        TRAY_REFERENCE_IMAGE

  const activeSizeTrayImage =
    activeTraySize.empty_tray_image_url ||
    trayProduct.tray_details?.default_tray_image_url ||
    TRAY_REFERENCE_IMAGE

  // Size scale factor for the vector tray so Small, Medium, and Jumbo trays feel distinct
  const sizeScale =
    selectedSizeIndex === 0 ? 0.88 : selectedSizeIndex === 1 ? 0.95 : 1.0

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans pb-28">
      <StorefrontHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
        {/* Top Bar */}
        <div className="mb-4 sm:mb-6 flex items-center justify-between">
          <Link
            href="/#our-menu-section"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-gray-500 hover:text-[#0A2E1D] transition active:scale-95"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Menu
          </Link>

          <div className="flex items-center gap-1.5 bg-emerald-50 text-emerald-900 border border-emerald-200 px-3 py-1 rounded-full text-xs font-bold">
            <MapPin className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              Delivering to <strong className="text-[#0A2E1D]">{selectedState} State</strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">
          {/* LEFT COLUMN: Remains static/sticky near top while right column scrolls beneath */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-20 z-20 self-start">
            <div
              onMouseMove={handleTrayPointerMove}
              onMouseLeave={handleTrayPointerLeave}
              className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-[#072d1d] to-[#041a11] border-2 border-[#EAA823]/30 shadow-2xl group"
            >
              {!isCustomizerActive ? (
                /* DEFAULT PRODUCT PICTURE DISPLAY (selected by default) */
                <>
                  <Image
                    src={defaultProductImage}
                    alt={trayProduct.name}
                    fill
                    priority
                    className={`object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95 ${
                      isUnavailable ? 'grayscale opacity-65' : ''
                    }`}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/40 pointer-events-none" />
                </>
              ) : (
                /* CUSTOMIZER ACTIVE: Default picture removed; outspoken vector wooden tray board */
                <div
                  style={{ perspective: '1000px' }}
                  className="w-full h-full relative flex items-center justify-center p-5 sm:p-7 bg-[radial-gradient(circle_at_50%_35%,#195238_0%,#082819_65%,#04170e_100%)] select-none"
                >
                  {/* Ambient tabletop spotlight */}
                  <div className="absolute w-72 h-72 rounded-full bg-[#EAA823]/12 blur-3xl pointer-events-none" />

                  {/* Outspoken Vector Wooden Tray Assembly */}
                  <div
                    style={{
                      transform: `rotateX(${trayTilt.rotateX}deg) rotateY(${trayTilt.rotateY}deg) translateZ(${trayTilt.translateZ}px) scale(${sizeScale})`,
                      transformStyle: 'preserve-3d',
                    }}
                    className="relative w-[88%] h-[78%] transition-transform duration-200 ease-out"
                  >
                    {/* Deep Vector Drop Shadow underneath tray */}
                    <div
                      style={{ transform: 'translateZ(-28px) translateY(18px)' }}
                      className="absolute inset-x-3 -bottom-3 h-8 rounded-[28px] bg-black/75 blur-md pointer-events-none"
                    />

                    {/* Outer Wooden Rim Wall (Vector Thickness / Depth) */}
                    <div className="relative w-full h-full rounded-[24px] bg-gradient-to-b from-[#DFB074] via-[#C58E4E] to-[#8F5C24] p-2.5 sm:p-3 shadow-[0_18px_0_#6E4316,0_28px_45px_rgba(0,0,0,0.75)] border-t-2 border-[#F3CE9B]">
                      {/* Side handle cutouts (vector notches on left/right rails) */}
                      <div className="hidden sm:block absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-9 rounded-r-lg bg-[#6E4316] border-y border-r border-[#F3CE9B]/40" />
                      <div className="hidden sm:block absolute -right-1 top-1/2 -translate-y-1/2 w-2 h-9 rounded-l-lg bg-[#6E4316] border-y border-l border-[#F3CE9B]/40" />

                      {/* Inner Recessed Tray Bed */}
                      <div className="relative w-full h-full rounded-[16px] overflow-hidden bg-[#D6A160] shadow-[inset_0_8px_18px_rgba(62,34,8,0.65),inset_0_-3px_8px_rgba(255,224,180,0.45)] border border-[#7E4F1C]">
                        {/* Subtle wood grain texture from reference tray */}
                        <Image
                          src={activeSizeTrayImage}
                          alt={activeTraySize.size_name}
                          fill
                          className="object-cover opacity-30 mix-blend-multiply pointer-events-none"
                        />

                        {/* Vector wood plank lines & inner bevel highlight */}
                        <svg
                          viewBox="0 0 400 260"
                          preserveAspectRatio="none"
                          className="absolute inset-0 w-full h-full pointer-events-none opacity-35"
                        >
                          <line x1="0" y1="65" x2="400" y2="65" stroke="#6E4316" strokeWidth="1.5" />
                          <line x1="0" y1="130" x2="400" y2="130" stroke="#6E4316" strokeWidth="1.5" />
                          <line x1="0" y1="195" x2="400" y2="195" stroke="#6E4316" strokeWidth="1.5" />
                          <rect
                            x="4"
                            y="4"
                            width="392"
                            height="252"
                            rx="14"
                            fill="none"
                            stroke="#F5D3A2"
                            strokeOpacity="0.45"
                            strokeWidth="2"
                          />
                        </svg>

                        {/* Interactive Game-Like Item Slots on the Tray */}
                        <div className="relative z-10 w-full h-full p-3 sm:p-4 flex flex-wrap items-center justify-center gap-2.5 content-center">
                          {totalItemsCount === 0 ? (
                            <div className="bg-[#3B2209]/75 backdrop-blur-xs border border-[#F3CE9B]/35 rounded-2xl px-4 py-3 text-center max-w-[240px] shadow-inner">
                              <Utensils className="w-5 h-5 text-[#F3CE9B] mx-auto mb-1" />
                              <p className="text-[#FFF6E8] font-black text-xs">
                                {activeTraySize.size_name}
                              </p>
                              <p className="text-[11px] text-[#F3CE9B]/90 mt-0.5 leading-snug">
                                Open the item list and tap any food to place it on your tray.
                              </p>
                            </div>
                          ) : (
                            Object.entries(trayCart).map(([itemId, qty]) => {
                              const item = currentItems.find((i) => i.id === itemId)
                              if (!item || qty <= 0) return null
                              const isJustPicked = lastPickedId === itemId

                              return Array.from({ length: qty }).map((_, idx) => (
                                <div
                                  key={`${itemId}-${idx}`}
                                  style={{
                                    transform: isJustPicked ? 'scale(1.14) translateY(-6px)' : undefined,
                                  }}
                                  className="relative group bg-white rounded-2xl p-1.5 shadow-[0_8px_16px_rgba(0,0,0,0.45)] border-2 border-[#FFF3DC] transition-all duration-200 hover:scale-105"
                                >
                                  <img
                                    src={item.image_url || FALLBACK_ITEM_IMAGE}
                                    alt={item.name}
                                    className="w-12 h-12 sm:w-14 sm:h-14 object-cover rounded-xl"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleDecrementItem(itemId)}
                                    title={`Remove ${item.name}`}
                                    className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-600 text-white flex items-center justify-center shadow cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ))
                            })
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Compact Tray Capacity Bar at Bottom of Container */}
                  <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between bg-black/65 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-white/15 text-[11px] text-white font-bold">
                    <span className="truncate">{activeTraySize.size_name}</span>
                    <span className="text-[#EAA823] font-black shrink-0">
                      {totalItemsCount} / {activeTraySize.max_slots} items placed
                    </span>
                  </div>
                </div>
              )}

              {/* Availability / Status Overlays */}
              {isExcluded ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 z-30 p-4 text-center">
                  <span className="bg-red-700 text-white font-black text-xs sm:text-sm px-5 py-2.5 rounded-full uppercase shadow-xl tracking-wider flex items-center gap-2 border border-white/20">
                    <XCircle className="w-5 h-5" />
                    Not Available in {selectedState} State
                  </span>
                </div>
              ) : isOutOfStock ? (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 z-30">
                  <span className="bg-red-600 text-white font-black text-sm sm:text-base px-5 py-2.5 rounded-full uppercase shadow-xl tracking-wider flex items-center gap-2 border border-white/20">
                    <XCircle className="w-5 h-5" />
                    Currently Out of Stock
                  </span>
                </div>
              ) : isTimeBlocked ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] z-30 p-6 text-center">
                  <span className="bg-amber-500 text-[#072d1d] font-black text-xs sm:text-sm px-4 py-2 rounded-full uppercase tracking-wider mb-2 shadow-lg">
                    {trayProduct.menu_section
                      ? `${trayProduct.menu_section.toUpperCase()} MENU CLOSED`
                      : 'MENU CLOSED'}
                  </span>
                  <span className="text-white text-xs font-bold bg-black/50 px-3 py-1.5 rounded-xl">
                    Available from {formatTime(trayProduct.available_from)} tomorrow
                  </span>
                </div>
              ) : (
                <div className="absolute top-3.5 left-3.5 z-20 flex flex-col gap-1.5 items-start">
                  <span className="bg-[#EAA823] text-[#072d1d] font-black text-[10px] sm:text-xs px-3 py-1.5 rounded-full uppercase shadow-lg tracking-wider border border-white/20 flex items-center gap-1.5 backdrop-blur-md">
                    <Sparkles className="w-3 h-3 fill-current" />
                    {trayProduct.category || 'Special Food Trays'}
                  </span>
                </div>
              )}

              {/* Pre-Order Mode Badge */}
              {!isStoreLive && mounted && !isOutOfStock && !isExcluded && (
                <div className="absolute top-3.5 right-3.5 z-20">
                  <span className="bg-amber-500 text-[#072d1d] text-xs font-black px-3 py-1.5 rounded-full uppercase shadow-lg flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    Pre-Order Mode
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between px-2 py-1.5 text-[11px] text-gray-500 font-semibold">
              <span className="flex items-center gap-1">
                <Flame className="w-3.5 h-3.5 text-amber-500" />
                Cooked Fresh to Order
              </span>
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-emerald-600" />
                {trayProduct.servings || 1} Serving{(trayProduct.servings || 1) > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* RIGHT COLUMN: Scrolls beneath the static/sticky tray hero */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2 pb-4 border-b border-gray-200">
              <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-4xl font-black text-[#0A2E1D] leading-tight">
                  {trayProduct.name}
                </h1>
                {isExcluded ? (
                  <span className="bg-red-100 text-red-700 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex-shrink-0">
                    Unavailable in {selectedState}
                  </span>
                ) : isOutOfStock ? (
                  <span className="bg-red-100 text-red-700 text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider flex-shrink-0">
                    Sold Out
                  </span>
                ) : null}
              </div>

              <p className="text-gray-600 text-xs sm:text-sm leading-relaxed">
                {trayProduct.description ||
                  'Order our ready-to-go food tray as it is, or turn on the customizer to pick your own items.'}
              </p>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wider">
                  {selectedState !== 'Rivers' ? `${selectedState} State Price` : 'Starting Price'}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-[#0A2E1D]">
                  ₦{finalTrayPrice.toLocaleString()}
                </span>
              </div>
            </div>

            {/* DEFAULT DISPLAY SELECTED BY DEFAULT + TOGGLE TO SWITCH TO CUSTOMIZER */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-black uppercase text-[#0A2E1D] tracking-wider block">
                    {isCustomizerActive ? 'Custom Tray Mode' : 'Default Tray Display'}
                  </span>
                  <span className="text-[11px] text-gray-500">
                    {isCustomizerActive
                      ? 'Pick items from the dropdown below to place them on your tray.'
                      : 'Default tray is selected. Toggle on to customize items.'}
                  </span>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={isCustomizerActive}
                  disabled={isUnavailable}
                  onClick={() => handleToggleCustomizer(!isCustomizerActive)}
                  className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full border-2 transition-colors cursor-pointer disabled:opacity-40 ${
                    isCustomizerActive
                      ? 'bg-[#0A2E1D] border-[#0A2E1D]'
                      : 'bg-gray-200 border-gray-300'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                      isCustomizerActive ? 'translate-x-6 bg-[#EAA823]' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {!isCustomizerActive && prebuiltTrayConfig?.name && (
                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                  <span className="font-bold text-gray-700">{prebuiltTrayConfig.name}</span>
                  <span className="font-black text-emerald-800">
                    ₦{finalTrayPrice.toLocaleString()}
                  </span>
                </div>
              )}
            </div>

            {/* INLINE TOGGLE DROPDOWN FOR PREPARATION, INGREDIENTS & STORAGE SPECS */}
            {hasAnySpecs && (
              <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowSpecs((prev) => !prev)}
                  aria-expanded={showSpecs}
                  className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-gray-50/80 transition cursor-pointer"
                >
                  <span className="text-xs font-black uppercase text-[#0A2E1D] tracking-wider flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#EAA823]" />
                    <span>Preparation, Ingredients &amp; Storage Specs</span>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-gray-500 transition-transform duration-200 flex-shrink-0 ${
                      showSpecs ? 'rotate-180 text-[#0A2E1D]' : ''
                    }`}
                  />
                </button>

                {showSpecs && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-gray-100 space-y-3.5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      {hasPrepTime && (
                        <div className="flex items-center gap-2 text-gray-700">
                          <Clock className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                          <span>
                            Prep Time: <strong>{trayProduct.preparation_time_minutes} mins</strong>
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-gray-700">
                        <Users className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                        <span>
                          Portion: <strong>{trayProduct.servings || 1} Person(s)</strong>
                        </span>
                      </div>
                    </div>

                    {hasIngredients && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">
                          Key Ingredients:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {trayProduct.ingredients!.map((ing: string, i: number) => (
                            <span
                              key={i}
                              className="px-2.5 py-0.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-md text-[11px] font-bold"
                            >
                              {ing}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {hasAllergens && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-black text-red-500 uppercase tracking-wider block flex items-center gap-1">
                          <ShieldAlert className="w-3.5 h-3.5" /> Allergen Warning:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {trayProduct.allergens!.map((alg: string, i: number) => (
                            <span
                              key={i}
                              className="px-2.5 py-0.5 bg-red-50 text-red-900 border border-red-200 rounded-md text-[11px] font-bold"
                            >
                              {alg}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {hasStorage && (
                      <div className="pt-2 border-t border-gray-100 text-[11px] text-gray-600">
                        <strong>Storage:</strong> {trayProduct.storage_instructions}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CUSTOMIZER CONTROLS (Shown when customizer toggle is switched on) */}
            {isCustomizerActive && (
              <div className="space-y-5">
                {/* Tray Size Selector */}
                <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-5 shadow-xs space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs sm:text-sm font-black text-[#0A2E1D] uppercase tracking-wider">
                      Tray Size
                    </h3>
                    <span className="text-[11px] font-bold text-emerald-800">
                      {totalItemsCount} / {activeTraySize.max_slots} slots
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {currentSizes.map((size, idx) => {
                      const sPrice = getTraySizePrice(size)
                      const isSelected = selectedSizeIndex === idx
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setValidationError(null)
                            setSelectedSizeIndex(idx)
                          }}
                          className={`p-3 rounded-xl border-2 text-left transition cursor-pointer ${
                            isSelected
                              ? 'border-[#0A2E1D] bg-emerald-50/70 shadow-xs'
                              : 'border-gray-200 bg-white hover:border-gray-300'
                          }`}
                        >
                          <p className="text-xs font-black text-[#0A2E1D] truncate">
                            {size.size_name}
                          </p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs font-extrabold text-emerald-800">
                              ₦{sPrice.toLocaleString()}
                            </span>
                            <span className="text-[10px] font-bold bg-gray-100 text-gray-700 px-2 py-0.5 rounded-full">
                              {size.max_slots} slots
                            </span>
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </div>

                {/* Inline Collapsible Product Select Dropdown (No "Add to Tray" button) */}
                <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setIsItemDropdownOpen((prev) => !prev)}
                    aria-expanded={isItemDropdownOpen}
                    className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-gray-50/80 transition cursor-pointer"
                  >
                    <span className="text-xs font-black uppercase text-[#0A2E1D] tracking-wider flex items-center gap-1.5">
                      <Utensils className="w-4 h-4 text-[#EAA823]" />
                      <span>Choose Tray Items ({totalItemsCount} on tray)</span>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 transition-transform duration-200 flex-shrink-0 ${
                        isItemDropdownOpen ? 'rotate-180 text-[#0A2E1D]' : ''
                      }`}
                    />
                  </button>

                  {isItemDropdownOpen && (
                    <div className="px-4 sm:px-5 pb-4 sm:pb-5 pt-3 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {currentItems.map((item) => {
                        const qtyOnTray = trayCart[item.id] || 0
                        const itemPrice = getTrayItemPrice(item)
                        const maxItemQty = item.max_quantity_per_tray ?? activeTraySize.max_slots

                        return (
                          <div
                            key={item.id}
                            onClick={() => handlePickItem(item.id)}
                            className={`p-3 rounded-2xl border-2 transition flex items-center justify-between gap-3 cursor-pointer ${
                              qtyOnTray > 0
                                ? 'border-[#0A2E1D] bg-emerald-50/50'
                                : 'border-gray-200 bg-white hover:border-emerald-300'
                            }`}
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={item.image_url || FALLBACK_ITEM_IMAGE}
                                alt={item.name}
                                className="w-12 h-12 object-cover rounded-xl border shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-black text-xs text-[#0A2E1D] truncate">
                                  {item.name}
                                </p>
                                {item.description && (
                                  <p className="text-[10px] text-gray-500 truncate">
                                    {item.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="text-xs font-black text-emerald-800">
                                    ₦{itemPrice.toLocaleString()}
                                  </span>
                                  <span className="text-[10px] text-gray-400 font-bold">
                                    Max {maxItemQty}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {qtyOnTray > 0 ? (
                              <div
                                onClick={(e) => e.stopPropagation()}
                                className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-xl px-1.5 py-1 shrink-0"
                              >
                                <button
                                  type="button"
                                  onClick={() => handleDecrementItem(item.id)}
                                  className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-700 cursor-pointer"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-black w-4 text-center text-[#0A2E1D]">
                                  {qtyOnTray}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handlePickItem(item.id)}
                                  className="w-6 h-6 rounded-md bg-[#0A2E1D] text-white hover:bg-[#12422C] flex items-center justify-center font-bold cursor-pointer"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            ) : (
                              <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 shrink-0">
                                Tap to place
                              </span>
                            )}
                          </div>
                        )
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* SPECIAL INSTRUCTIONS */}
            <div className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-xs space-y-3">
              <h3 className="text-xs sm:text-sm font-black text-[#0A2E1D] uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-[#EAA823]" />
                Special Instructions / Note
              </h3>
              <Textarea
                rows={2}
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="e.g. Extra pepper, pack dips separately..."
                className="rounded-xl border-gray-200 text-xs sm:text-sm font-medium focus:ring-[#0A2E1D] bg-[#FDFBF7]"
              />
            </div>

            {/* VALIDATION ERROR ALERT */}
            {validationError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-800 text-xs sm:text-sm font-bold">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* TOTAL & ADD TO CART BAR */}
            <div className="bg-white rounded-3xl border-2 border-gray-200 p-4 sm:p-6 shadow-lg space-y-4">
              <div className="flex items-center justify-between text-xs text-gray-500 font-bold">
                <span>
                  {isCustomizerActive
                    ? `Custom Tray • ${activeTraySize.size_name} (${totalItemsCount} items)`
                    : `Default Tray • ${activeTraySize.size_name}`}
                </span>
                {isCustomizerActive && totalItemsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setTrayCart({})}
                    className="text-red-600 hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Clear Tray
                  </button>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider block">
                    Total Amount
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-[#0A2E1D]">
                    ₦{finalTrayPrice.toLocaleString()}
                  </span>
                </div>

                <Button
                  type="button"
                  onClick={handleAddToCart}
                  disabled={isUnavailable}
                  className={`gap-2 font-black rounded-2xl px-6 sm:px-8 py-6 text-sm sm:text-base shadow-xl transition-all cursor-pointer ${
                    isUnavailable
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-[#0A2E1D] text-white hover:bg-[#EAA823] hover:text-[#0A2E1D] hover:scale-[1.02] active:scale-95'
                  }`}
                >
                  <ShoppingBag className="w-5 h-5" />
                  {isExcluded
                    ? `Unavailable in ${selectedState}`
                    : isOutOfStock
                    ? 'Out of Stock'
                    : isTimeBlocked
                    ? 'Menu Closed'
                    : !isStoreLive && mounted
                    ? 'Pre-Order Tray'
                    : 'Add to Cart'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}