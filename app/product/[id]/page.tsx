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
  Check,
  AlertCircle,
  XCircle,
  ShieldAlert,
  Info,
  FileText,
  Fish,
  MapPin,
  ChevronDown
} from 'lucide-react'

interface CutItem {
  name: string
  price: number
  state_prices?: Record<string, number>
  fixed_count?: number
}

interface Option {
  name: string
  price_modifier: number
  state_price_modifiers?: Record<string, number>
  is_available: boolean
  description?: string
  image_url?: string
  has_counter?: boolean
  unit_price?: number
  state_unit_prices?: Record<string, number>
  multiplier?: number
  minimum_quantity?: number
  min_quantity?: number
  min_order_quantity?: number
  minimum_order_quantity?: number
  min_multiplier_count?: number
  has_cuts_selection?: boolean
  cut_selection_title?: string
  allowed_cuts?: (string | CutItem)[]
  min_cuts_selection?: number
  max_cuts_selection?: number
  has_fixed_cuts_matrix?: boolean
  fixed_total_cuts?: number
  has_cubes_count_selection?: boolean
  has_fixed_cubes?: boolean
  fixed_cubes_count?: number
}

interface OptionGroup {
  name: string
  is_required: boolean
  type?: 'radio' | 'checkbox'
  price_mode?: 'standalone' | 'addon'
  options: Option[]
}

interface SelectedOptionItem {
  choiceLabel?: React.ReactNode
  groupName: string
  optionName: string
  priceModifier: number
}

export default function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const resolvedParams = use(params)
  const productId = resolvedParams.id

  const router = useRouter()
  const { addItem } = useCart()
  const supabase = createClient()

  const [product, setProduct] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  // Global & Time-Bound States
  const [isStoreLive, setIsStoreLive] = useState(true)
  const [isTimeValid, setIsTimeValid] = useState(true)
  const [mounted, setMounted] = useState(false)
  const [selectedState, setSelectedState] = useState<string>('Rivers')

  // Inline Specs Toggle (collapsed by default)
  const [showSpecs, setShowSpecs] = useState(false)

  const [quantity, setQuantity] = useState(1)
  const [validationError, setValidationError] = useState<string | null>(null)
  const [customerNote, setCustomerNote] = useState('')

  const [selectedRadioOptions, setSelectedRadioOptions] = useState<Record<string, Option | null>>({})
  const [selectedCheckboxOptions, setSelectedCheckboxOptions] = useState<Record<string, boolean>>({})
  const [unitCounters, setUnitCounters] = useState<Record<string, number>>({})
  const [selectedCuts, setSelectedCuts] = useState<Record<string, string[]>>({})
  const [cutCounts, setCutCounts] = useState<Record<string, Record<string, number>>>({})

  // Format 24h time to 12h AM/PM for friendly display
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
        const { data } = await supabase.from('store_settings').select('value').eq('key', 'storefront_active').single()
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

    return () => {
      window.removeEventListener('storage', checkStoreStatus)
      window.removeEventListener('deechoi_store_status_change', checkStoreStatus)
      window.removeEventListener('deechoi_state_changed', handleStateChange as EventListener)
    }
  }, [supabase])

  useEffect(() => {
    if (product?.is_time_bound && product?.available_from && product?.available_to) {
      const checkTime = () => {
        const now = new Date()
        const currentHour = now.getHours().toString().padStart(2, '0')
        const currentMinute = now.getMinutes().toString().padStart(2, '0')
        const currentTime = `${currentHour}:${currentMinute}`

        let valid = false
        if (product.available_from < product.available_to) {
          valid = currentTime >= product.available_from && currentTime <= product.available_to
        } else {
          valid = currentTime >= product.available_from || currentTime <= product.available_to
        }

        setIsTimeValid(valid)
      }

      checkTime()
      const intervalId = setInterval(checkTime, 60000)
      return () => clearInterval(intervalId)
    } else {
      setIsTimeValid(true)
    }
  }, [product])

  const getPositiveNumber = (value: any): number | null => {
    if (value === null || value === undefined || value === '') return null
    const parsed = Number(value)
    if (Number.isFinite(parsed) && parsed >= 0) {
      return Math.floor(parsed)
    }
    return null
  }

  const getCounterMinimum = (option: Option | null | undefined): number => {
    if (!option) return 1
    const minCount = getPositiveNumber(option.min_multiplier_count) ?? getPositiveNumber(option.multiplier)
    if (minCount !== null && minCount > 0) {
      return minCount
    }
    return 1
  }

  const getMinimumOrderQuantity = (productData: any): number => {
    if (!productData) return 1
    const configuredMinimum = Number(productData?.min_order_quantity)
    if (Number.isFinite(configuredMinimum) && configuredMinimum >= 1) {
      return Math.floor(configuredMinimum)
    }
    return 1
  }

  const isMinimumQuantityEnabled = (productData: any): boolean => {
    if (!productData) return false
    const minimum = getMinimumOrderQuantity(productData)
    return minimum > 1
  }

  useEffect(() => {
    if (productId) {
      loadProduct()
    }
  }, [productId])

  const loadProduct = async () => {
    try {
      setLoading(true)
      setValidationError(null)
      setShowSpecs(false)

      const { data, error } = await supabase
        .from('store_products')
        .select('*')
        .eq('id', productId)
        .single()

      if (error) throw error

      if (data) {
        setProduct(data)

        const minimumQuantity = getMinimumOrderQuantity(data)
        setQuantity(Math.max(1, minimumQuantity))

        const defaults: Record<string, Option | null> = {}
        const counters: Record<string, number> = {}
        const cuts: Record<string, string[]> = {}
        const initialCutCounts: Record<string, Record<string, number>> = {}

        if (Array.isArray(data.customization_options)) {
          data.customization_options.forEach((group: OptionGroup) => {
            if (group.is_required === true && (!group.type || group.type === 'radio') && Array.isArray(group.options) && group.options.length > 0) {
              const defaultOpt = group.options[0]
              defaults[group.name] = defaultOpt

              if (defaultOpt.has_counter || (defaultOpt.multiplier && defaultOpt.multiplier > 0)) {
                counters[defaultOpt.name] = getCounterMinimum(defaultOpt)
              }

              if (Boolean(defaultOpt.has_cuts_selection) && Array.isArray(defaultOpt.allowed_cuts) && defaultOpt.allowed_cuts.length > 0) {
                const minCount = defaultOpt.min_cuts_selection ?? 1
                const cutNames = defaultOpt.allowed_cuts.map((c: any) => (typeof c === 'string' ? c : c?.name || ''))
                cuts[defaultOpt.name] = cutNames.slice(0, Math.max(1, minCount))
              }

              if (defaultOpt.has_cubes_count_selection && Array.isArray(defaultOpt.allowed_cuts)) {
                const countsMap: Record<string, number> = {}
                defaultOpt.allowed_cuts.forEach((c: any) => {
                  const cName = typeof c === 'string' ? c : c?.name || ''
                  const defCount = typeof c === 'object' && c !== null ? (c.fixed_count || 0) : 0
                  countsMap[cName] = defCount
                })
                initialCutCounts[defaultOpt.name] = countsMap
              }
            } else {
              defaults[group.name] = null
            }
          })
        }

        setSelectedRadioOptions(defaults)
        setSelectedCheckboxOptions({})
        setUnitCounters(counters)
        setSelectedCuts(cuts)
        setCutCounts(initialCutCounts)
      }
    } catch (err) {
      console.error('Error fetching product detail page:', err)
    } finally {
      setLoading(false)
    }
  }

  const getProductPrice = () => {
    if (!product) return 0
    if (selectedState !== 'Rivers' && product.state_prices && product.state_prices[selectedState] !== undefined && product.state_prices[selectedState] !== null) {
      return Number(product.state_prices[selectedState])
    }
    return Number(product.price) || 0
  }

  const getOptionPrice = (opt: Option) => {
    if (selectedState !== 'Rivers' && opt.state_price_modifiers && opt.state_price_modifiers[selectedState] !== undefined && opt.state_price_modifiers[selectedState] !== null) {
      return Number(opt.state_price_modifiers[selectedState])
    }
    return opt.price_modifier || 0
  }

  const getOptionUnitPrice = (opt: Option) => {
    if (selectedState !== 'Rivers' && opt.state_unit_prices && opt.state_unit_prices[selectedState] !== undefined && opt.state_unit_prices[selectedState] !== null) {
      return Number(opt.state_unit_prices[selectedState])
    }
    return opt.unit_price || opt.price_modifier || 0
  }

  const getCutPrice = (cutItem: any) => {
    const basePrice = Number(cutItem.price || 0)
    if (selectedState !== 'Rivers' && cutItem.state_prices && cutItem.state_prices[selectedState] !== undefined && cutItem.state_prices[selectedState] !== null) {
      return Number(cutItem.state_prices[selectedState])
    }
    return basePrice
  }

  const isExcludedInCurrentState = () => {
    if (!product) return false
    if (selectedState === 'Rivers' && product.exclude_from_base_state) {
      return true
    }
    return false
  }

  const isStandaloneGroup = (group: OptionGroup) => {
    if (group.price_mode === 'standalone') return true
    if (group.price_mode === 'addon') return false
    const gName = group.name.toLowerCase()
    return (
      gName.includes('portion') ||
      gName.includes('size') ||
      gName.includes('category') ||
      gName.includes('style') ||
      gName.includes('variant')
    )
  }

  const handleRadioClick = (group: OptionGroup, opt: Option) => {
    setValidationError(null)
    const isCurrentlySelected = selectedRadioOptions[group.name]?.name === opt.name

    if (isCurrentlySelected && !group.is_required) {
      const updated = { ...selectedRadioOptions }
      updated[group.name] = null
      setSelectedRadioOptions(updated)

      const updatedCuts = { ...selectedCuts }
      delete updatedCuts[opt.name]
      setSelectedCuts(updatedCuts)
      return
    }

    setSelectedRadioOptions({
      ...selectedRadioOptions,
      [group.name]: opt,
    })

    if (opt.has_counter || (opt.multiplier && opt.multiplier > 0)) {
      const counterMinimum = getCounterMinimum(opt)
      setUnitCounters({
        ...unitCounters,
        [opt.name]: Math.max(counterMinimum, unitCounters[opt.name] || counterMinimum),
      })
    }

    if (Boolean(opt.has_cuts_selection) && Array.isArray(opt.allowed_cuts) && opt.allowed_cuts.length > 0) {
      const cutNames = opt.allowed_cuts.map((c: any) => (typeof c === 'string' ? c : c?.name || ''))
      if (!selectedCuts[opt.name] || selectedCuts[opt.name].length === 0) {
        const minCount = opt.min_cuts_selection ?? 1
        setSelectedCuts({
          ...selectedCuts,
          [opt.name]: cutNames.slice(0, Math.max(1, minCount)),
        })
      }
    }

    if (opt.has_cubes_count_selection && Array.isArray(opt.allowed_cuts)) {
      const countsMap: Record<string, number> = {}
      opt.allowed_cuts.forEach((c: any) => {
        const cName = typeof c === 'string' ? c : c?.name || ''
        const defCount = typeof c === 'object' && c !== null ? (c.fixed_count || 0) : 0
        countsMap[cName] = defCount
      })
      setCutCounts({
        ...cutCounts,
        [opt.name]: countsMap
      })
    }
  }

  const toggleCheckboxOption = (optName: string) => {
    setValidationError(null)
    setSelectedCheckboxOptions({
      ...selectedCheckboxOptions,
      [optName]: !selectedCheckboxOptions[optName]
    })
  }

  const toggleCut = (optionName: string, cutName: string, maxSelect: number = 1) => {
    setValidationError(null)
    const current = selectedCuts[optionName] || []

    if (current.includes(cutName)) {
      setSelectedCuts({
        ...selectedCuts,
        [optionName]: current.filter((c) => c !== cutName),
      })
      return
    }

    if (maxSelect === 1) {
      setSelectedCuts({
        ...selectedCuts,
        [optionName]: [cutName],
      })
      return
    }

    if (current.length < maxSelect) {
      setSelectedCuts({
        ...selectedCuts,
        [optionName]: [...current, cutName],
      })
    } else {
      setSelectedCuts({
        ...selectedCuts,
        [optionName]: [...current.slice(1), cutName],
      })
    }
  }

  const handleCutCountChange = (optionName: string, cutName: string, change: number) => {
    setValidationError(null)
    const currentMap = cutCounts[optionName] || {}
    const currentVal = currentMap[cutName] || 0
    const nextVal = Math.max(0, currentVal + change)

    setCutCounts({
      ...cutCounts,
      [optionName]: {
        ...currentMap,
        [cutName]: nextVal
      }
    })
  }

  const handleCounterChange = (option: Option, change: number) => {
    setValidationError(null)
    const minimum = getCounterMinimum(option)

    setUnitCounters((currentCounters) => {
      const current = currentCounters[option.name] || minimum
      const requested = current + change
      return {
        ...currentCounters,
        [option.name]: Math.max(minimum, requested),
      }
    })
  }

  const handleQuantityChange = (change: number) => {
    if (!product) return
    const minimumQuantity = getMinimumOrderQuantity(product)
    setValidationError(null)

    setQuantity((currentQuantity) => {
      const requestedQuantity = currentQuantity + change
      return Math.max(minimumQuantity, requestedQuantity)
    })
  }

  const calculateTotal = () => {
    if (!product) return 0
    let base = getProductPrice()

    if (Array.isArray(product.customization_options)) {
      product.customization_options.forEach((group: OptionGroup) => {
        if (!group.type || group.type === 'radio') {
          const selectedOpt = selectedRadioOptions[group.name]
          if (selectedOpt && isStandaloneGroup(group)) {
            const optPrice = getOptionPrice(selectedOpt)
            const unitPrice = getOptionUnitPrice(selectedOpt)
            if (selectedOpt.has_counter || (selectedOpt.multiplier && selectedOpt.multiplier > 0)) {
              const minimum = getCounterMinimum(selectedOpt)
              const count = Math.max(minimum, unitCounters[selectedOpt.name] || minimum)
              base = unitPrice * count
            } else {
              base = optPrice
            }
          }
        }
      })

      product.customization_options.forEach((group: OptionGroup) => {
        if (!group.type || group.type === 'radio') {
          const selectedOpt = selectedRadioOptions[group.name]
          if (selectedOpt && !isStandaloneGroup(group)) {
            const optPrice = getOptionPrice(selectedOpt)
            const unitPrice = getOptionUnitPrice(selectedOpt)
            if (selectedOpt.has_counter || (selectedOpt.multiplier && selectedOpt.multiplier > 0)) {
              const minimum = getCounterMinimum(selectedOpt)
              const count = Math.max(minimum, unitCounters[selectedOpt.name] || minimum)
              base += unitPrice * count
            } else {
              base += optPrice
            }
          }
        }
      })
    }

    if (Array.isArray(product.customization_options)) {
      product.customization_options.forEach((group: OptionGroup) => {
        if (group.type === 'checkbox') {
          group.options.forEach((opt) => {
            if (selectedCheckboxOptions[opt.name]) {
              base += getOptionPrice(opt)
            }
          })
        }
      })
    }

    // Add extra cut prices if applicable (supports standard cuts and cube/cut counts with state pricing)
    let cutsExtraTotal = 0
    if (Array.isArray(product.customization_options)) {
      product.customization_options.forEach((group: OptionGroup) => {
        if (!group.type || group.type === 'radio') {
          const selectedOpt = selectedRadioOptions[group.name]
          if (selectedOpt && Array.isArray(selectedOpt.allowed_cuts)) {
            if (selectedOpt.has_cubes_count_selection) {
              const countsMap = cutCounts[selectedOpt.name] || {}
              selectedOpt.allowed_cuts.forEach((cutItem: any) => {
                if (typeof cutItem === 'object' && cutItem !== null) {
                  const cName = cutItem.name
                  const cPrice = getCutPrice(cutItem)
                  const qty = countsMap[cName] || 0
                  if (qty > 0 && cPrice > 0) {
                    cutsExtraTotal += cPrice * qty
                  }
                }
              })
            } else if (Boolean(selectedOpt.has_cuts_selection)) {
              const chosenCutNames = selectedCuts[selectedOpt.name] || []
              selectedOpt.allowed_cuts.forEach((cutItem: any) => {
                if (typeof cutItem === 'object' && cutItem !== null) {
                  if (chosenCutNames.includes(cutItem.name) && getCutPrice(cutItem) > 0) {
                    cutsExtraTotal += getCutPrice(cutItem)
                  }
                }
              })
            }
          }
        }
      })
    }

    return (base + cutsExtraTotal) * quantity
  }

  const handleAddToCart = () => {
    if (!product) return

    if (isExcludedInCurrentState()) {
      setValidationError(`This product is not available for delivery in ${selectedState} State.`)
      return
    }

    const minimumQuantity = getMinimumOrderQuantity(product)

    if (quantity < minimumQuantity) {
      setQuantity(minimumQuantity)
      setValidationError(`Minimum order quantity for this product is ${minimumQuantity}.`)
      return
    }

    const isOutOfStock = product.in_stock === false || product.is_available === false

    if (isOutOfStock) {
      setValidationError('This product is currently out of stock.')
      return
    }

    if (Array.isArray(product.customization_options)) {
      for (const group of product.customization_options) {
        if (group.is_required && (!group.type || group.type === 'radio')) {
          const opt = selectedRadioOptions[group.name]
          if (!opt) {
            setValidationError(`Please select an option for "${group.name}".`)
            return
          }
        }

        if (!group.type || group.type === 'radio') {
          const opt = selectedRadioOptions[group.name]
          if (opt && Boolean(opt.has_cuts_selection) && !opt.has_cubes_count_selection) {
            const minAllowed = opt.min_cuts_selection ?? 1
            const currentChosen = selectedCuts[opt.name] || []

            if (currentChosen.length < minAllowed) {
              setValidationError(`Please select at least ${minAllowed} piece cut${minAllowed > 1 ? 's' : ''} for "${opt.name}".`)
              return
            }
          }

          if (opt && opt.has_fixed_cuts_matrix) {
            const fixedTarget = opt.fixed_total_cuts || 4
            const countsMap = cutCounts[opt.name] || {}
            const totalAllocated = Object.values(countsMap).reduce((a, b) => a + b, 0)
            if (totalAllocated !== fixedTarget) {
              setValidationError(`Please allocate exactly ${fixedTarget} total cuts for "${opt.name}" (Current: ${totalAllocated}).`)
              return
            }
          }
        }
      }
    }

    const selectedOptionsList: SelectedOptionItem[] = []

    if (Array.isArray(product.customization_options)) {
      product.customization_options.forEach((group: OptionGroup) => {
        if (!group.type || group.type === 'radio') {
          const opt = selectedRadioOptions[group.name]
          if (opt) {
            let modifier = getOptionPrice(opt)
            let optDisplayName = opt.name

            if (opt.has_fixed_cubes) {
              optDisplayName += ` [Includes ${opt.fixed_cubes_count || 4} Cubes/Pieces]`
            }

            if (opt.has_counter || (opt.multiplier && opt.multiplier > 0)) {
              const minimum = getCounterMinimum(opt)
              const count = Math.max(minimum, unitCounters[opt.name] || minimum)
              modifier = getOptionUnitPrice(opt) * count
              optDisplayName = `${opt.name} (${count} units)`
            }

            if (opt.has_cubes_count_selection && cutCounts[opt.name]) {
              const countsMap = cutCounts[opt.name] || {}
              const formattedParts = Object.entries(countsMap)
                .filter(([_, qty]) => qty > 0)
                .map(([cName, qty]) => `${cName} x${qty}`)

              if (formattedParts.length > 0) {
                optDisplayName += ` [Parts: ${formattedParts.join(', ')}]`
              }

              opt.allowed_cuts?.forEach((c: any) => {
                if (typeof c === 'object' && c !== null) {
                  const qty = countsMap[c.name] || 0
                  const cPrice = getCutPrice(c)
                  if (qty > 0 && cPrice > 0) {
                    modifier += cPrice * qty
                  }
                }
              })
            } else if (Boolean(opt.has_cuts_selection) && selectedCuts[opt.name] && selectedCuts[opt.name].length > 0) {
              optDisplayName += ` [Parts: ${selectedCuts[opt.name].join(', ')}]`
              opt.allowed_cuts?.forEach((c: any) => {
                if (typeof c === 'object' && c !== null && selectedCuts[opt.name].includes(c.name)) {
                  modifier += getCutPrice(c)
                }
              })
            }

            selectedOptionsList.push({
              choiceLabel: optDisplayName,
              groupName: group.name,
              optionName: optDisplayName,
              priceModifier: modifier,
            })
          }
        }
      })
    }

    if (Array.isArray(product.customization_options)) {
      product.customization_options.forEach((group: OptionGroup) => {
        if (group.type === 'checkbox') {
          group.options.forEach((opt) => {
            if (selectedCheckboxOptions[opt.name]) {
              selectedOptionsList.push({
                choiceLabel: opt.name,
                groupName: group.name,
                optionName: opt.name,
                priceModifier: getOptionPrice(opt),
              })
            }
          })
        }
      })
    }

    if (customerNote.trim()) {
      selectedOptionsList.push({
        choiceLabel: customerNote.trim(),
        groupName: 'Special Instructions / Note',
        optionName: customerNote.trim(),
        priceModifier: 0,
      })
    }

    const calculatedUnitPrice = calculateTotal() / quantity

    addItem({
      id: product.id,
      product_id: product.id,
      name: product.name,
      price: calculatedUnitPrice,
      quantity: quantity,
      imageUrl: product.image_url,
      selected_options: selectedOptionsList,
      product_name: product.name,
      unit_price: calculatedUnitPrice,
      final_price: calculatedUnitPrice,
      prep_time: product.preparation_time_minutes || undefined,
      cooking_time: undefined,
      fulfillment_time: undefined,
    })

    router.push('/cart')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans">
        <StorefrontHeader />
        <div className="flex flex-col items-center justify-center py-32 space-y-3">
          <Loader2 className="w-8 h-8 animate-spin text-[#EAA823]" />
          <p className="text-xs font-bold text-gray-500">Preparing delicious meal details...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans">
        <StorefrontHeader />
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <h2 className="text-2xl font-black text-[#0A2E1D]">Meal not found</h2>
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
  const isOutOfStock = product.in_stock === false || product.is_available === false
  const isTimeBlocked = isStoreLive && product.is_time_bound && !isTimeValid
  const isUnavailable = isOutOfStock || isTimeBlocked || isExcluded

  const minimumQuantity = getMinimumOrderQuantity(product)
  const minimumQuantityEnabled = isMinimumQuantityEnabled(product)

  const hasIngredients = Array.isArray(product.ingredients) && product.ingredients.length > 0
  const hasAllergens = Array.isArray(product.allergens) && product.allergens.length > 0
  const hasPrepTime = Boolean(product.preparation_time_minutes)
  const hasStorage = Boolean(product.storage_instructions)
  const hasAnySpecs = hasPrepTime || hasIngredients || hasAllergens || hasStorage

  const currentProductPrice = getProductPrice()

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-[#0A2E1D] font-sans pb-28">
      <StorefrontHeader />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10">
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
            <span>Delivering to <strong className="text-[#0A2E1D]">{selectedState} State</strong></span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-start">

          {/* HERO IMAGE */}
          <div className="lg:col-span-6 space-y-4 lg:sticky lg:top-24">
            <div className="relative w-full aspect-[4/3] rounded-3xl overflow-hidden bg-gradient-to-br from-[#072d1d] to-[#041a11] border-2 border-[#EAA823]/30 shadow-2xl group">
              {product.image_url ? (
                <Image
                  src={product.image_url}
                  alt={product.name}
                  fill
                  priority
                  className={`object-cover group-hover:scale-105 transition-transform duration-700 filter brightness-95 ${
                    isUnavailable ? 'grayscale opacity-65' : ''
                  }`}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gray-900 text-gray-500">
                  <Utensils className="w-16 h-16" />
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/40 pointer-events-none" />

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
                    {product.menu_section ? `${product.menu_section.toUpperCase()} MENU CLOSED` : 'MENU CLOSED'}
                  </span>
                  <span className="text-white text-xs font-bold bg-black/50 px-3 py-1.5 rounded-xl">
                    Available from {formatTime(product.available_from)} tomorrow
                  </span>
                </div>
              ) : (
                <div className="absolute top-3.5 left-3.5 z-20 flex flex-col gap-1.5 items-start">
                  <span className="bg-[#EAA823] text-[#072d1d] font-black text-[10px] sm:text-xs px-3 py-1.5 rounded-full uppercase shadow-lg tracking-wider border border-white/20 flex items-center gap-1.5 backdrop-blur-md">
                    <Sparkles className="w-3 h-3 fill-current" />
                    {product.category || 'Specialty'}
                  </span>

                  {product.is_time_bound && product.menu_section && (
                    <span className="bg-amber-100/95 backdrop-blur-md text-amber-900 text-[10px] font-extrabold px-2.5 py-1 rounded-full uppercase shadow-xs flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {product.menu_section} Menu
                    </span>
                  )}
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
                {product.servings || 1} Serving{product.servings > 1 ? 's' : ''}
              </span>
            </div>
          </div>

          {/* DETAILS */}
          <div className="lg:col-span-6 space-y-6">
            <div className="space-y-2 pb-4 border-b border-gray-200">
              <div className="flex items-center justify-between gap-3">
                <h1 className="text-2xl sm:text-4xl font-black text-[#0A2E1D] leading-tight">
                  {product.name}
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
                {product.description || 'Prepared fresh with premium ingredients from the De-echoi kitchen.'}
              </p>

              <div className="pt-2 flex items-center justify-between">
                <span className="text-xs sm:text-sm font-bold text-gray-500 uppercase tracking-wider">
                  {selectedState !== 'Rivers' ? `${selectedState} State Price` : 'Starting Price'}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-[#0A2E1D]">
                  ₦{currentProductPrice.toLocaleString()}
                </span>
              </div>

              {minimumQuantityEnabled && minimumQuantity > 1 && !isUnavailable && (
                <div className="mt-3 flex items-center gap-2 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                  <ShoppingBag className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <div className="flex flex-col">
                    <span className="text-[11px] sm:text-xs font-black text-amber-800">Minimum order quantity</span>
                    <span className="text-[10px] sm:text-[11px] font-semibold text-amber-700">
                      You must order at least {minimumQuantity} units of this product.
                    </span>
                  </div>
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
                          <span>Prep Time: <strong>{product.preparation_time_minutes} mins</strong></span>
                        </div>
                      )}

                      <div className="flex items-center gap-2 text-gray-700">
                        <Users className="w-4 h-4 text-emerald-700 flex-shrink-0" />
                        <span>Portion: <strong>{product.servings || 1} Person(s)</strong></span>
                      </div>
                    </div>

                    {hasIngredients && (
                      <div className="space-y-1 pt-1">
                        <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block">Key Ingredients:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {product.ingredients.map((ing: string, i: number) => (
                            <span key={i} className="px-2.5 py-0.5 bg-emerald-50 text-emerald-900 border border-emerald-200 rounded-md text-[11px] font-bold">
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
                          {product.allergens.map((alg: string, i: number) => (
                            <span key={i} className="px-2.5 py-0.5 bg-red-50 text-red-900 border border-red-200 rounded-md text-[11px] font-bold">
                              {alg}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {hasStorage && (
                      <div className="pt-2 border-t border-gray-100 text-[11px] text-gray-600">
                        <strong>Storage:</strong> {product.storage_instructions}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* CUSTOMIZATION OPTIONS & GROUPS */}
            {Array.isArray(product.customization_options) && product.customization_options.length > 0 && (
              <div className="space-y-6 pt-2">
                {product.customization_options.map((group: OptionGroup, groupIdx: number) => {
                  const isRadio = !group.type || group.type === 'radio'

                  return (
                    <div key={groupIdx} className="bg-white rounded-2xl border border-gray-200 p-4 sm:p-6 shadow-xs space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                        <h3 className="text-sm sm:text-base font-black text-[#0A2E1D] flex items-center gap-2">
                          <span>{group.name}</span>
                          {group.is_required && (
                            <span className="text-[10px] bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-extrabold uppercase tracking-wide">
                              Required
                            </span>
                          )}
                        </h3>
                        <span className="text-[11px] text-gray-400 font-bold uppercase">
                          {isRadio ? 'Choose One' : 'Optional Add-ons'}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {group.options.map((opt: Option, optIdx: number) => {
                          const isSelectedRadio = isRadio && selectedRadioOptions[group.name]?.name === opt.name
                          const isSelectedCheckbox = !isRadio && Boolean(selectedCheckboxOptions[opt.name])
                          const optPrice = getOptionPrice(opt)

                          return (
                            <div key={optIdx} className="space-y-3">
                              <div
                                onClick={() => {
                                  if (isRadio) {
                                    handleRadioClick(group, opt)
                                  } else {
                                    toggleCheckboxOption(opt.name)
                                  }
                                }}
                                className={`flex items-start justify-between p-3.5 rounded-xl border-2 transition-all cursor-pointer ${
                                  (isRadio ? isSelectedRadio : isSelectedCheckbox)
                                    ? 'border-[#0A2E1D] bg-emerald-50/70 shadow-sm'
                                    : 'border-gray-200 hover:border-gray-300 bg-white'
                                }`}
                              >
                                <div className="flex items-start gap-3 min-w-0">
                                  {opt.image_url ? (
                                    <div className="relative w-12 h-12 rounded-lg overflow-hidden border border-gray-200 flex-shrink-0 bg-gray-100">
                                      <Image src={opt.image_url} alt={opt.name} fill className="object-cover" />
                                    </div>
                                  ) : null}

                                  <div className="min-w-0 space-y-0.5">
                                    <p className="font-black text-xs sm:text-sm text-[#0A2E1D] truncate">
                                      {opt.name}
                                    </p>
                                    {opt.description && (
                                      <p className="text-[11px] text-gray-500 leading-tight">
                                        {opt.description}
                                      </p>
                                    )}
                                    {optPrice > 0 && !isStandaloneGroup(group) && (
                                      <p className="text-xs font-extrabold text-emerald-800">
                                        +₦{optPrice.toLocaleString()}
                                      </p>
                                    )}
                                  </div>
                                </div>

                                <div className="flex items-center flex-shrink-0 ml-2">
                                  {isRadio ? (
                                    <div
                                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition ${
                                        isSelectedRadio ? 'border-[#0A2E1D] bg-[#0A2E1D]' : 'border-gray-300 bg-white'
                                      }`}
                                    >
                                      {isSelectedRadio && <div className="w-2 h-2 rounded-full bg-white" />}
                                    </div>
                                  ) : (
                                    <div
                                      className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition ${
                                        isSelectedCheckbox ? 'border-[#0A2E1D] bg-[#0A2E1D]' : 'border-gray-300 bg-white'
                                      }`}
                                    >
                                      {isSelectedCheckbox && <Check className="w-3.5 h-3.5 text-white" />}
                                    </div>
                                  )}
                                </div>
                              </div>

                              {/* COUNTER MULTIPLIER */}
                              {isSelectedRadio && (opt.has_counter || (opt.multiplier && opt.multiplier > 0)) && (
                                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 flex items-center justify-between">
                                  <div className="space-y-0.5">
                                    <span className="text-xs font-black text-amber-900">Quantity / Portions</span>
                                    <span className="text-[10px] text-amber-700 block">
                                      ₦{getOptionUnitPrice(opt).toLocaleString()} per unit
                                    </span>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <button
                                      type="button"
                                      onClick={() => handleCounterChange(opt, -1)}
                                      className="w-8 h-8 rounded-lg bg-white border border-amber-300 hover:bg-amber-100 flex items-center justify-center font-bold text-amber-900 transition shadow-xs"
                                    >
                                      <Minus className="w-3.5 h-3.5" />
                                    </button>
                                    <span className="font-black text-sm w-6 text-center text-amber-950">
                                      {unitCounters[opt.name] || getCounterMinimum(opt)}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handleCounterChange(opt, 1)}
                                      className="w-8 h-8 rounded-lg bg-[#0A2E1D] text-white hover:bg-[#12422C] flex items-center justify-center font-bold transition shadow-sm"
                                    >
                                      <Plus className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* PIECE CUTS SELECTION (CUBE/CUT COUNT OR STANDARD) */}
                              {isSelectedRadio && (opt.has_cuts_selection || opt.has_cubes_count_selection || opt.has_fixed_cuts_matrix) && Array.isArray(opt.allowed_cuts) && (
                                <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3.5 space-y-3">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-black text-emerald-950 flex items-center gap-1.5">
                                      <Fish className="w-4 h-4 text-emerald-700" />
                                      {opt.cut_selection_title || 'Select Preferred Cut / Parts'}
                                    </span>
                                    {opt.has_fixed_cuts_matrix && (
                                      <span className="text-[10px] bg-emerald-200 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
                                        Target: {opt.fixed_total_cuts || 4} total
                                      </span>
                                    )}
                                  </div>

                                  {opt.has_cubes_count_selection ? (
                                    <div className="space-y-2 bg-white p-3 rounded-xl border border-emerald-200">
                                      {opt.allowed_cuts.map((cutItem: any, cIdx: number) => {
                                        const cName = typeof cutItem === 'string' ? cutItem : cutItem?.name || ''
                                        const cPrice = getCutPrice(cutItem)
                                        const currentMap = cutCounts[opt.name] || {}
                                        const currentVal = currentMap[cName] || 0

                                        return (
                                          <div key={cIdx} className="flex items-center justify-between py-1 border-b border-gray-100 last:border-0 text-xs">
                                            <div>
                                              <span className="font-bold text-gray-800">{cName}</span>
                                              {cPrice > 0 && <span className="text-emerald-700 font-bold ml-1.5">(+₦{cPrice})</span>}
                                            </div>
                                            <div className="flex items-center gap-2">
                                              <button
                                                type="button"
                                                onClick={() => handleCutCountChange(opt.name, cName, -1)}
                                                className="w-7 h-7 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center font-bold text-gray-700 transition"
                                              >
                                                <Minus className="w-3.5 h-3.5" />
                                              </button>
                                              <span className="font-black w-6 text-center text-sm">{currentVal}</span>
                                              <button
                                                type="button"
                                                onClick={() => handleCutCountChange(opt.name, cName, 1)}
                                                className="w-7 h-7 rounded-lg bg-[#0A2E1D] text-white hover:bg-[#12422C] flex items-center justify-center font-bold transition shadow-sm"
                                              >
                                                <Plus className="w-3.5 h-3.5" />
                                              </button>
                                            </div>
                                          </div>
                                        )
                                      })}
                                    </div>
                                  ) : (
                                    <div className="flex flex-wrap gap-2">
                                      {opt.allowed_cuts.map((cutItem: any, cIdx: number) => {
                                        const cName = typeof cutItem === 'string' ? cutItem : cutItem?.name || ''
                                        const cPrice = getCutPrice(cutItem)
                                        const chosenList = selectedCuts[opt.name] || []
                                        const isChosen = chosenList.includes(cName)
                                        const maxLimit = opt.max_cuts_selection || 1

                                        return (
                                          <button
                                            key={cIdx}
                                            type="button"
                                            onClick={() => toggleCut(opt.name, cName, maxLimit)}
                                            className={`px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border shadow-2xs ${
                                              isChosen
                                                ? 'bg-[#0A2E1D] text-white border-[#0A2E1D]'
                                                : 'bg-white text-gray-700 border-emerald-300 hover:bg-emerald-100/50'
                                            }`}
                                          >
                                            <span>{cName}</span>
                                            {cPrice > 0 && (
                                              <span className={isChosen ? 'text-[#EAA823]' : 'text-emerald-700'}>
                                                (+₦{cPrice})
                                              </span>
                                            )}
                                          </button>
                                        )
                                      })}
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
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
                placeholder="e.g. Extra pepper, no onions, pack stew separately..."
                className="rounded-xl border-gray-200 text-xs sm:text-sm font-medium focus:ring-[#0A2E1D] bg-[#FDFBF7]"
              />
            </div>

            {/* VALIDATION ERROR ALERT */}
            {validationError && (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3 text-red-800 text-xs sm:text-sm font-bold animate-shake">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
                <span>{validationError}</span>
              </div>
            )}

            {/* QUANTITY & ADD TO CART BAR */}
            <div className="bg-white rounded-3xl border-2 border-gray-200 p-4 sm:p-6 shadow-lg space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs sm:text-sm font-black uppercase tracking-wider text-gray-700">
                  Quantity
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(-1)}
                    disabled={isUnavailable || quantity <= minimumQuantity}
                    className="w-9 h-9 rounded-xl bg-gray-100 hover:bg-gray-200 disabled:opacity-40 flex items-center justify-center font-bold text-gray-700 transition"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-black text-base sm:text-lg w-8 text-center text-[#0A2E1D]">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuantityChange(1)}
                    disabled={isUnavailable}
                    className="w-9 h-9 rounded-xl bg-[#0A2E1D] text-white hover:bg-[#12422C] disabled:opacity-40 flex items-center justify-center font-bold transition shadow-md"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                <div>
                  <span className="text-[10px] sm:text-xs font-bold text-gray-400 uppercase tracking-wider block">
                    Total Amount
                  </span>
                  <span className="text-2xl sm:text-3xl font-black text-[#0A2E1D]">
                    ₦{calculateTotal().toLocaleString()}
                  </span>
                </div>

                <Button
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
                    ? 'Pre-Order Dish'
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