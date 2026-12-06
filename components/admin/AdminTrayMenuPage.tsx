'use client'

import React, { useState, useEffect, useMemo, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Plus,
  Minus,
  Trash2,
  Save,
  Loader2,
  Upload,
  LayoutGrid,
  Search,
  Check,
  Image as ImageIcon,
  Database,
  Eye,
  Sparkles,
  Gamepad2,
  PackageCheck,
  SlidersHorizontal
} from 'lucide-react'

export interface TraySizeConfig {
  size_name: string
  base_price: number
  max_slots: number
}

export interface TrayItemConfig {
  id: string
  product_id: string | null // null when custom non-DB product
  source: 'database' | 'custom'
  name: string
  description: string
  price: number
  image_url: string
  category?: string
  max_quantity_per_tray: number
  default_quantity: number
}

export interface DefaultPrebuiltTrayConfig {
  enabled: boolean
  name: string
  description: string
  base_price: number
  image_url: string
  selected_size_name: string
  items: {
    item_id: string
    name: string
    quantity: number
    unit_price: number
  }[]
}

export interface CustomTrayExperienceConfig {
  button_label: string
  subtitle: string
  enable_interactive_gaming: boolean
  allow_start_from_default: boolean
}

export interface TrayDetails {
  tray_sizes: TraySizeConfig[]
  available_tray_items: TrayItemConfig[]
  use_default_tray_image: boolean
  default_tray_image_url: string
  default_prebuilt_tray: DefaultPrebuiltTrayConfig
  custom_tray_experience: CustomTrayExperienceConfig
}

interface StoreProductRow {
  id: string
  name: string
  description?: string | null
  price: number
  image_url: string | null
  category: string
  in_stock?: boolean
}

const DEFAULT_TRAY_IMAGE = '/81AP+BKOMIL._AC_SX569_.jpg'
const FALLBACK_ITEM_IMAGE = '/Recipe2.jpg'

const DEFAULT_TRAY_SIZES: TraySizeConfig[] = [
  { size_name: 'Small Tray (Standard)', base_price: 5000, max_slots: 4 },
  { size_name: 'Medium Party Tray', base_price: 10000, max_slots: 8 },
  { size_name: 'Jumbo Banquet Tray', base_price: 18000, max_slots: 12 },
]

export default function AdminTrayMenuPage() {
  const [supabase] = useState(() => createClient())

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [productId, setProductId] = useState<string | null>(null)

  // Catalog products fetched from Supabase
  const [catalogProducts, setCatalogProducts] = useState<StoreProductRow[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('ALL')

  // Main Storefront Product Info
  const [productName, setProductName] = useState('Custom 3D Gaming Food Tray')
  const [productDescription, setProductDescription] = useState(
    'Order our ready-to-go pre-customized food tray directly, or click Customize Your Food Tray to launch the interactive gaming tray builder.'
  )

  // Tray Sizes
  const [traySizes, setTraySizes] = useState<TraySizeConfig[]>(DEFAULT_TRAY_SIZES)

  // Selectable Tray Items (Database + Custom)
  const [trayItems, setTrayItems] = useState<TrayItemConfig[]>([])

  // Custom Non-Database Product Form State
  const [customItemName, setCustomItemName] = useState('')
  const [customItemDescription, setCustomItemDescription] = useState('')
  const [customItemPrice, setCustomItemPrice] = useState('')
  const [customItemImage, setCustomItemImage] = useState('')
  const [customItemMaxQty, setCustomItemMaxQty] = useState('5')
  const [uploadingCustomImage, setUploadingCustomImage] = useState(false)
  const customImageInputRef = useRef<HTMLInputElement | null>(null)

  // Default Storefront Tray Image State
  const [useDefaultTrayImage, setUseDefaultTrayImage] = useState(true)
  const [defaultTrayImageUrl, setDefaultTrayImageUrl] = useState(DEFAULT_TRAY_IMAGE)
  const [uploadingDefaultImage, setUploadingDefaultImage] = useState(false)
  const defaultImageInputRef = useRef<HTMLInputElement | null>(null)

  // Pre-Customized Default Food Tray (Direct Order)
  const [defaultPrebuiltTray, setDefaultPrebuiltTray] = useState<DefaultPrebuiltTrayConfig>({
    enabled: true,
    name: 'Signature Ready-to-Order Food Tray',
    description:
      'Chef-curated pre-customized tray ready for direct checkout—or click Customize Your Food Tray to edit items & quantities.',
    base_price: 8500,
    image_url: DEFAULT_TRAY_IMAGE,
    selected_size_name: 'Medium Party Tray',
    items: [],
  })

  // "Customize Your Food Tray" Interactive Gaming Trigger Config
  const [customTrayExperience, setCustomTrayExperience] = useState<CustomTrayExperienceConfig>({
    button_label: 'Customize Your Food Tray',
    subtitle:
      'Launch the interactive gaming food tray experience to pick items, adjust quantities, and watch your tray fill live.',
    enable_interactive_gaming: true,
    allow_start_from_default: true,
  })

  useEffect(() => {
    fetchTrayAndCatalog()
  }, [])

  const fetchTrayAndCatalog = async () => {
    try {
      setLoading(true)

      const [{ data: allProducts, error: catalogError }, { data: trayProduct, error: trayError }] =
        await Promise.all([
          supabase
            .from('store_products')
            .select('id, name, description, price, image_url, category, in_stock')
            .neq('category', 'Special Food Trays')
            .order('name', { ascending: true }),
          supabase
            .from('store_products')
            .select('*')
            .eq('category', 'Special Food Trays')
            .limit(1)
            .maybeSingle(),
        ])

      if (catalogError) throw catalogError
      if (trayError) throw trayError

      const productsList: StoreProductRow[] = allProducts || []
      setCatalogProducts(productsList)

      if (trayProduct) {
        setProductId(trayProduct.id)
        setProductName(trayProduct.name || 'Custom 3D Gaming Food Tray')
        setProductDescription(
          trayProduct.description ||
            'Order our ready-to-go pre-customized food tray directly, or click Customize Your Food Tray to launch the interactive gaming tray builder.'
        )

        const details: Partial<TrayDetails> = trayProduct.tray_details || {}

        if (Array.isArray(details.tray_sizes) && details.tray_sizes.length > 0) {
          setTraySizes(details.tray_sizes)
        }

        const enabledDefault =
          typeof details.use_default_tray_image === 'boolean'
            ? details.use_default_tray_image
            : true
        setUseDefaultTrayImage(enabledDefault)
        setDefaultTrayImageUrl(
          details.default_tray_image_url || trayProduct.image_url || DEFAULT_TRAY_IMAGE
        )

        let hydratedItems: TrayItemConfig[] = []

        if (Array.isArray(details.available_tray_items) && details.available_tray_items.length > 0) {
          hydratedItems = details.available_tray_items.map((raw: any) => {
            const isCustom = raw.source === 'custom' || !raw.product_id
            if (!isCustom) {
              const matchedDb = productsList.find(
                (p) => p.id === raw.product_id || p.id === raw.id || p.name === raw.name
              )
              if (matchedDb) {
                return {
                  id: matchedDb.id,
                  product_id: matchedDb.id,
                  source: 'database',
                  name: matchedDb.name,
                  description: raw.description ?? matchedDb.description ?? '',
                  price: typeof raw.price === 'number' ? raw.price : matchedDb.price || 0,
                  image_url: matchedDb.image_url || raw.image_url || FALLBACK_ITEM_IMAGE,
                  category: matchedDb.category,
                  max_quantity_per_tray: Math.max(1, Number(raw.max_quantity_per_tray) || 5),
                  default_quantity: Math.max(0, Number(raw.default_quantity) || 0),
                }
              }
            }

            const itemId = raw.id || `custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
            return {
              id: itemId,
              product_id: null,
              source: 'custom',
              name: raw.name || 'Custom Tray Item',
              description: raw.description || '',
              price: Number(raw.price) || 0,
              image_url: raw.image_url || FALLBACK_ITEM_IMAGE,
              category: raw.category || 'Custom Tray Item',
              max_quantity_per_tray: Math.max(1, Number(raw.max_quantity_per_tray) || 5),
              default_quantity: Math.max(0, Number(raw.default_quantity) || 0),
            }
          })
        } else {
          hydratedItems = productsList.slice(0, 6).map((p) => ({
            id: p.id,
            product_id: p.id,
            source: 'database',
            name: p.name,
            description: p.description || '',
            price: p.price || 0,
            image_url: p.image_url || FALLBACK_ITEM_IMAGE,
            category: p.category,
            max_quantity_per_tray: 5,
            default_quantity: 0,
          }))
        }

        setTrayItems(hydratedItems)

        if (details.default_prebuilt_tray) {
          setDefaultPrebuiltTray({
            enabled: details.default_prebuilt_tray.enabled ?? true,
            name: details.default_prebuilt_tray.name || 'Signature Ready-to-Order Food Tray',
            description:
              details.default_prebuilt_tray.description ||
              'Chef-curated pre-customized tray ready for direct checkout.',
            base_price: Number(details.default_prebuilt_tray.base_price) || 8500,
            image_url:
              details.default_prebuilt_tray.image_url ||
              details.default_tray_image_url ||
              DEFAULT_TRAY_IMAGE,
            selected_size_name:
              details.default_prebuilt_tray.selected_size_name ||
              (details.tray_sizes?.[1]?.size_name ?? 'Medium Party Tray'),
            items: Array.isArray(details.default_prebuilt_tray.items)
              ? details.default_prebuilt_tray.items
              : [],
          })
        } else {
          setDefaultPrebuiltTray((prev) => ({
            ...prev,
            image_url: details.default_tray_image_url || DEFAULT_TRAY_IMAGE,
            items: hydratedItems.slice(0, 3).map((item) => ({
              item_id: item.id,
              name: item.name,
              quantity: 1,
              unit_price: item.price,
            })),
          }))
        }

        if (details.custom_tray_experience) {
          setCustomTrayExperience({
            button_label:
              details.custom_tray_experience.button_label || 'Customize Your Food Tray',
            subtitle:
              details.custom_tray_experience.subtitle ||
              'Launch the interactive gaming food tray experience to pick items, adjust quantities, and watch your tray fill live.',
            enable_interactive_gaming:
              details.custom_tray_experience.enable_interactive_gaming ?? true,
            allow_start_from_default:
              details.custom_tray_experience.allow_start_from_default ?? true,
          })
        }
      } else {
        const initialItems: TrayItemConfig[] = productsList.slice(0, 6).map((p) => ({
          id: p.id,
          product_id: p.id,
          source: 'database',
          name: p.name,
          description: p.description || '',
          price: p.price || 0,
          image_url: p.image_url || FALLBACK_ITEM_IMAGE,
          category: p.category,
          max_quantity_per_tray: 5,
          default_quantity: 0,
        }))
        setTrayItems(initialItems)
        setDefaultPrebuiltTray((prev) => ({
          ...prev,
          items: initialItems.slice(0, 3).map((item) => ({
            item_id: item.id,
            name: item.name,
            quantity: 1,
            unit_price: item.price,
          })),
        }))
      }
    } catch (err) {
      console.error('Error fetching tray product and database items:', err)
      alert('Failed to load tray configuration or database products.')
    } finally {
      setLoading(false)
    }
  }

  const categories = useMemo(() => {
    const unique = Array.from(new Set(catalogProducts.map((p) => p.category).filter(Boolean)))
    return ['ALL', ...unique]
  }, [catalogProducts])

  const filteredCatalogProducts = useMemo(() => {
    return catalogProducts.filter((product) => {
      const matchesCategory =
        selectedCategoryFilter === 'ALL' || product.category === selectedCategoryFilter
      const matchesSearch =
        !searchQuery.trim() ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase())
      return matchesCategory && matchesSearch
    })
  }, [catalogProducts, selectedCategoryFilter, searchQuery])

  const selectedDbProductIds = useMemo(() => {
    return new Set(
      trayItems
        .filter((item) => item.source === 'database' && item.product_id)
        .map((item) => item.product_id as string)
    )
  }, [trayItems])

  const updateTraySize = (index: number, field: keyof TraySizeConfig, value: string | number) => {
    const updated = [...traySizes]
    updated[index] = { ...updated[index], [field]: value }
    setTraySizes(updated)
  }

  const toggleDatabaseProductInTray = (product: StoreProductRow) => {
    if (selectedDbProductIds.has(product.id)) {
      setTrayItems((prev) => prev.filter((item) => item.product_id !== product.id))
      setDefaultPrebuiltTray((prev) => ({
        ...prev,
        items: prev.items.filter((i) => i.item_id !== product.id),
      }))
    } else {
      const newTrayItem: TrayItemConfig = {
        id: product.id,
        product_id: product.id,
        source: 'database',
        name: product.name,
        description: product.description || '',
        price: product.price || 0,
        image_url: product.image_url || FALLBACK_ITEM_IMAGE,
        category: product.category,
        max_quantity_per_tray: 5,
        default_quantity: 0,
      }
      setTrayItems((prev) => [...prev, newTrayItem])
    }
  }

  const handleCustomItemImageUpload = async (file: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file.')
      return
    }
    setUploadingCustomImage(true)
    try {
      const fileExt = file.name.split('.').pop() || 'png'
      const fileName = `tray-custom-item-${Date.now()}.${fileExt}`

      const { data, error } = await supabase.storage
        .from('store-products')
        .upload(fileName, file, { cacheControl: '3600', upsert: false })

      if (error) {
        const reader = new FileReader()
        reader.onload = (e) => setCustomItemImage((e.target?.result as string) || '')
        reader.readAsDataURL(file)
      } else {
        const { data: publicUrlData } = supabase.storage
          .from('store-products')
          .getPublicUrl(data.path)
        setCustomItemImage(publicUrlData?.publicUrl || data.path)
      }
    } catch (err) {
      console.warn('Custom item image upload warning:', err)
    } finally {
      setUploadingCustomImage(false)
    }
  }

  const addCustomNonDatabaseProduct = () => {
    if (!customItemName.trim() || !customItemPrice) {
      alert('Please enter the custom product name and price.')
      return
    }

    const maxQty = Math.max(1, parseInt(customItemMaxQty, 10) || 5)
    const customId = `custom-tray-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`

    const newCustomItem: TrayItemConfig = {
      id: customId,
      product_id: null,
      source: 'custom',
      name: customItemName.trim(),
      description: customItemDescription.trim(),
      price: parseFloat(customItemPrice) || 0,
      image_url: customItemImage.trim() || FALLBACK_ITEM_IMAGE,
      category: 'Custom Tray Item',
      max_quantity_per_tray: maxQty,
      default_quantity: 0,
    }

    setTrayItems((prev) => [...prev, newCustomItem])
    setCustomItemName('')
    setCustomItemDescription('')
    setCustomItemPrice('')
    setCustomItemImage('')
    setCustomItemMaxQty('5')
  }

  const updateTrayItemField = <K extends keyof TrayItemConfig>(
    itemId: string,
    field: K,
    value: TrayItemConfig[K]
  ) => {
    setTrayItems((prev) =>
      prev.map((item) => {
        if (item.id !== itemId) return item
        const updated = { ...item, [field]: value }
        if (field === 'max_quantity_per_tray') {
          const maxVal = Math.max(1, Number(value) || 1)
          updated.max_quantity_per_tray = maxVal
          if (updated.default_quantity > maxVal) {
            updated.default_quantity = maxVal
          }
        }
        if (field === 'default_quantity') {
          const defVal = Math.max(0, Math.min(updated.max_quantity_per_tray, Number(value) || 0))
          updated.default_quantity = defVal
        }
        return updated
      })
    )

    if (field === 'price' || field === 'name') {
      setDefaultPrebuiltTray((prev) => ({
        ...prev,
        items: prev.items.map((prebuiltItem) =>
          prebuiltItem.item_id === itemId
            ? {
                ...prebuiltItem,
                name: field === 'name' ? String(value) : prebuiltItem.name,
                unit_price: field === 'price' ? Number(value) || 0 : prebuiltItem.unit_price,
              }
            : prebuiltItem
        ),
      }))
    }
  }

  const removeTrayItem = (itemId: string) => {
    setTrayItems((prev) => prev.filter((item) => item.id !== itemId))
    setDefaultPrebuiltTray((prev) => ({
      ...prev,
      items: prev.items.filter((item) => item.item_id !== itemId),
    }))
  }

  const togglePrebuiltTrayItem = (trayItem: TrayItemConfig) => {
    setDefaultPrebuiltTray((prev) => {
      const exists = prev.items.some((i) => i.item_id === trayItem.id)
      if (exists) {
        return {
          ...prev,
          items: prev.items.filter((i) => i.item_id !== trayItem.id),
        }
      }
      return {
        ...prev,
        items: [
          ...prev.items,
          {
            item_id: trayItem.id,
            name: trayItem.name,
            quantity: 1,
            unit_price: trayItem.price,
          },
        ],
      }
    })
  }

  const updatePrebuiltItemQuantity = (itemId: string, delta: number) => {
    const masterItem = trayItems.find((t) => t.id === itemId)
    const maxAllowed = masterItem?.max_quantity_per_tray ?? 10

    setDefaultPrebuiltTray((prev) => ({
      ...prev,
      items: prev.items.map((i) => {
        if (i.item_id !== itemId) return i
        const nextQty = Math.max(1, Math.min(maxAllowed, i.quantity + delta))
        return { ...i, quantity: nextQty }
      }),
    }))
  }

  const handleDefaultImageUpload = async (file: File) => {
    if (!file) return
    if (!file.type.startsWith('image/')) {
      alert('Please upload a valid image file (PNG, JPG, JPEG, WEBP).')
      return
    }

    setUploadingDefaultImage(true)
    try {
      const fileExt = file.name.split('.').pop() || 'png'
      const fileName = `default-food-tray-${Date.now()}.${fileExt}`

      const { data, error } = await supabase.storage
        .from('store-products')
        .upload(fileName, file, { cacheControl: '3600', upsert: false })

      if (error) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const dataUrl = (e.target?.result as string) || DEFAULT_TRAY_IMAGE
          setDefaultTrayImageUrl(dataUrl)
          setDefaultPrebuiltTray((prev) => ({ ...prev, image_url: dataUrl }))
        }
        reader.readAsDataURL(file)
      } else {
        const { data: publicUrlData } = supabase.storage
          .from('store-products')
          .getPublicUrl(data.path)
        const url = publicUrlData?.publicUrl || data.path
        setDefaultTrayImageUrl(url)
        setDefaultPrebuiltTray((prev) => ({ ...prev, image_url: url }))
      }
    } catch (err) {
      console.warn('Default tray image upload warning:', err)
    } finally {
      setUploadingDefaultImage(false)
    }
  }

  const handleSaveTrayMenu = async (e: React.FormEvent) => {
    e.preventDefault()

    if (trayItems.length === 0) {
      alert('Please add at least one database or custom product to the food tray.')
      return
    }

    try {
      setSubmitting(true)

      const resolvedDisplayImage = useDefaultTrayImage
        ? defaultTrayImageUrl.trim() || DEFAULT_TRAY_IMAGE
        : trayItems[0]?.image_url || DEFAULT_TRAY_IMAGE

      const trayDetailsPayload: TrayDetails = {
        tray_sizes: traySizes,
        available_tray_items: trayItems,
        use_default_tray_image: useDefaultTrayImage,
        default_tray_image_url: defaultTrayImageUrl.trim() || DEFAULT_TRAY_IMAGE,
        default_prebuilt_tray: {
          ...defaultPrebuiltTray,
          image_url: defaultPrebuiltTray.image_url || resolvedDisplayImage,
        },
        custom_tray_experience: customTrayExperience,
      }

      const payload = {
        name: productName.trim(),
        description: productDescription.trim(),
        price: defaultPrebuiltTray.enabled
          ? defaultPrebuiltTray.base_price
          : traySizes[0]?.base_price || 5000,
        category: 'Special Food Trays',
        image_url: resolvedDisplayImage,
        in_stock: true,
        stock_quantity: 100,
        tray_details: trayDetailsPayload,
        updated_at: new Date().toISOString(),
      }

      if (productId) {
        const { error } = await supabase
          .from('store_products')
          .update(payload)
          .eq('id', productId)

        if (error) throw error
      } else {
        const { data, error } = await supabase
          .from('store_products')
          .insert([payload])
          .select()
          .single()

        if (error) throw error
        if (data) setProductId(data.id)
      }

      alert('Special Tray Menu, Default Tray & Custom Gaming Experience published live!')
    } catch (err: any) {
      console.error('Save error:', err)
      alert(err.message || 'Failed to save tray menu configurations.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="py-12 text-center">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-[#0A2E1D]" />
        <p className="text-xs font-bold text-gray-500 mt-2">
          Loading Tray Menu, Database Products &amp; Gaming Config...
        </p>
      </div>
    )
  }

  const activeStorefrontImage = useDefaultTrayImage
    ? defaultTrayImageUrl || DEFAULT_TRAY_IMAGE
    : trayItems[0]?.image_url || DEFAULT_TRAY_IMAGE

  const prebuiltItemsTotal = defaultPrebuiltTray.items.reduce(
    (sum, item) => sum + item.unit_price * item.quantity,
    0
  )

  return (
    <div className="bg-white border border-gray-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-100">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 flex items-center gap-2">
            <LayoutGrid className="w-6 h-6 text-emerald-800" />
            Special Tray Menu Customization Admin
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            Configure direct-order Default Pre-Customized Tray, interactive &ldquo;Customize Your Food Tray&rdquo; gaming mode, database + custom items, and max item quantities.
          </p>
        </div>
      </div>

      <form onSubmit={handleSaveTrayMenu} className="space-y-8">
        {/* Basic Info + Default Storefront Tray Image */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block">
                Storefront Product Title *
              </label>
              <Input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
                className="rounded-xl font-bold bg-white"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-wider text-gray-700 block">
                Storefront Product Description
              </label>
              <Textarea
                rows={3}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                className="rounded-xl bg-white font-medium text-xs"
              />
            </div>
          </div>

          {/* Default Food Tray Image Toggle & Preview */}
          <div className="lg:col-span-5 bg-emerald-50/60 border border-emerald-200 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-emerald-800" />
                <span className="text-xs font-black uppercase tracking-wider text-emerald-950">
                  Default Storefront Tray Image
                </span>
              </div>

              <label className="inline-flex items-center gap-2 bg-white px-3 py-1.5 rounded-xl border border-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={useDefaultTrayImage}
                  onChange={(e) => setUseDefaultTrayImage(e.target.checked)}
                  className="w-4 h-4 accent-[#0A2E1D] rounded cursor-pointer"
                />
                <span className="text-xs font-bold text-emerald-950">Enabled</span>
              </label>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-24 h-24 rounded-2xl bg-white border border-emerald-200 overflow-hidden shrink-0 relative">
                <img
                  src={activeStorefrontImage}
                  alt="Storefront Food Tray Preview"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1 left-1 right-1 bg-black/65 text-white text-[9px] font-bold px-1.5 py-0.5 rounded text-center truncate flex items-center justify-center gap-1">
                  <Eye className="w-2.5 h-2.5" /> Storefront
                </span>
              </div>

              <div className="flex-1 space-y-2 min-w-0">
                <p className="text-[11px] text-emerald-900 font-medium leading-snug">
                  Displayed on the storefront product card before users order the default tray or open the customizer.
                </p>

                <input
                  ref={defaultImageInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      handleDefaultImageUpload(e.target.files[0])
                    }
                  }}
                />

                <div className="flex gap-2">
                  <Input
                    type="text"
                    value={defaultTrayImageUrl}
                    onChange={(e) => setDefaultTrayImageUrl(e.target.value)}
                    disabled={!useDefaultTrayImage}
                    placeholder={DEFAULT_TRAY_IMAGE}
                    className="bg-white text-xs font-medium h-8 rounded-lg"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={!useDefaultTrayImage || uploadingDefaultImage}
                    onClick={() => defaultImageInputRef.current?.click()}
                    className="h-8 px-2.5 text-xs font-bold bg-white border-emerald-300 shrink-0"
                  >
                    {uploadingDefaultImage ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 1. Tray Sizes & Base Prices */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <h3 className="text-sm font-black uppercase tracking-wider text-gray-900">
            1. Tray Sizes &amp; Base Prices
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {traySizes.map((traySize, idx) => (
              <div key={idx} className="bg-gray-50 border border-gray-200 rounded-2xl p-4 space-y-3">
                <Input
                  type="text"
                  value={traySize.size_name}
                  onChange={(e) => updateTraySize(idx, 'size_name', e.target.value)}
                  placeholder="Tray Size Name"
                  className="font-bold text-xs bg-white"
                />
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase">
                    Base Price (₦)
                  </label>
                  <Input
                    type="number"
                    value={traySize.base_price}
                    onChange={(e) =>
                      updateTraySize(idx, 'base_price', parseFloat(e.target.value) || 0)
                    }
                    className="font-bold text-xs bg-white mt-1"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-gray-500 uppercase">
                    Max Slots / Items
                  </label>
                  <Input
                    type="number"
                    value={traySize.max_slots}
                    onChange={(e) =>
                      updateTraySize(idx, 'max_slots', parseInt(e.target.value, 10) || 4)
                    }
                    className="font-bold text-xs bg-white mt-1"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Populate Tray Products (Database + Custom Non-DB) & Admin Max Quantities */}
        <div className="space-y-5 pt-4 border-t border-gray-200">
          <div>
            <h3 className="text-sm font-black uppercase tracking-wider text-gray-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-emerald-800" />
              2. Tray Products (Database + Custom Items) &amp; Max Quantity Rules ({trayItems.length}{' '}
              Items)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Select products from the database or add custom items not in the database. Set the max quantity a user can add of each product on the storefront.
            </p>
          </div>

          {/* 2A. Database Product Picker */}
          <div className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-950">
                Select from Store Database Products
              </span>
              <span className="text-[11px] font-bold text-emerald-800">
                {selectedDbProductIds.size} DB item(s) selected
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-7 relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search database products by name or category..."
                  className="pl-9 bg-white text-xs font-bold rounded-xl"
                />
              </div>

              <div className="sm:col-span-5">
                <select
                  value={selectedCategoryFilter}
                  onChange={(e) => setSelectedCategoryFilter(e.target.value)}
                  className="w-full h-10 px-3 bg-white border border-gray-300 rounded-xl text-xs font-bold"
                >
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat === 'ALL' ? `All Categories (${catalogProducts.length})` : cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {filteredCatalogProducts.length === 0 ? (
              <p className="text-xs text-gray-500 font-medium py-3 text-center">
                No matching database products found.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-64 overflow-y-auto pr-1">
                {filteredCatalogProducts.map((product) => {
                  const isSelected = selectedDbProductIds.has(product.id)
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => toggleDatabaseProductInTray(product)}
                      className={`text-left p-2.5 rounded-xl border transition flex items-center justify-between gap-2.5 cursor-pointer ${
                        isSelected
                          ? 'bg-[#0A2E1D] text-white border-[#0A2E1D] shadow-xs'
                          : 'bg-white text-gray-900 border-gray-200 hover:border-emerald-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={product.image_url || FALLBACK_ITEM_IMAGE}
                          alt={product.name}
                          className="w-10 h-10 rounded-lg object-cover border border-white/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-bold truncate">{product.name}</p>
                          <div className="flex items-center gap-1.5 text-[10px]">
                            <span
                              className={
                                isSelected
                                  ? 'text-[#EAA823] font-black'
                                  : 'text-emerald-700 font-black'
                              }
                            >
                              ₦{(product.price || 0).toLocaleString()}
                            </span>
                            <span className={isSelected ? 'text-white/70' : 'text-gray-400'}>
                              •
                            </span>
                            <span
                              className={
                                isSelected
                                  ? 'text-white/75 truncate'
                                  : 'text-gray-500 truncate'
                              }
                            >
                              {product.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected
                            ? 'bg-[#EAA823] text-[#0A2E1D]'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : (
                          <Plus className="w-3.5 h-3.5" />
                        )}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* 2B. Add Custom Product Not in Database */}
          <div className="bg-amber-50/60 p-4 rounded-2xl border border-amber-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-950 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#EAA823]" />
                Add Custom Product (Not in Database)
              </span>
              <span className="text-[11px] text-amber-800 font-medium">
                Name, description &amp; price required
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <div className="sm:col-span-4">
                <Input
                  type="text"
                  placeholder="Custom Product Name *"
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  className="bg-white text-xs font-bold rounded-xl"
                />
              </div>

              <div className="sm:col-span-4">
                <Input
                  type="text"
                  placeholder="Description (e.g. Spicy glazed wing)"
                  value={customItemDescription}
                  onChange={(e) => setCustomItemDescription(e.target.value)}
                  className="bg-white text-xs font-medium rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  type="number"
                  placeholder="Price (₦) *"
                  value={customItemPrice}
                  onChange={(e) => setCustomItemPrice(e.target.value)}
                  className="bg-white text-xs font-bold rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <Input
                  type="number"
                  min="1"
                  placeholder="Max Qty"
                  value={customItemMaxQty}
                  onChange={(e) => setCustomItemMaxQty(e.target.value)}
                  title="Max quantity a user can add to tray"
                  className="bg-white text-xs font-bold rounded-xl"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <Input
                type="text"
                placeholder="Optional Image URL or upload..."
                value={customItemImage}
                onChange={(e) => setCustomItemImage(e.target.value)}
                className="bg-white text-xs font-medium rounded-xl"
              />
              <input
                ref={customImageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.[0]) {
                    handleCustomItemImageUpload(e.target.files[0])
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                disabled={uploadingCustomImage}
                onClick={() => customImageInputRef.current?.click()}
                className="bg-white border-amber-300 text-xs font-bold gap-1.5 shrink-0 rounded-xl"
              >
                {uploadingCustomImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                Image
              </Button>
              <Button
                type="button"
                onClick={addCustomNonDatabaseProduct}
                className="bg-[#0A2E1D] text-white hover:bg-[#12422C] text-xs font-bold gap-1.5 shrink-0 rounded-xl"
              >
                <Plus className="w-4 h-4" /> Add Custom Item
              </Button>
            </div>
          </div>

          {/* 2C. Active Clickable Tray Products + Admin Max Quantity Control */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-700 flex items-center gap-1.5">
                <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-800" />
                Active Frontend Tray Products &amp; Max User Quantity Limits ({trayItems.length})
              </span>
            </div>

            {trayItems.length === 0 ? (
              <div className="text-center py-6 bg-gray-50 border border-dashed border-gray-300 rounded-2xl text-xs text-gray-500 font-medium">
                No products populated on the tray yet. Pick from database products or add a custom item above.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trayItems.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-gray-200 rounded-2xl p-3.5 flex flex-col justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={item.image_url || FALLBACK_ITEM_IMAGE}
                          alt={item.name}
                          className="w-12 h-12 object-cover rounded-xl border shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <p className="font-bold text-xs text-gray-900 truncate">{item.name}</p>
                            <span
                              className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded shrink-0 ${
                                item.source === 'custom'
                                  ? 'bg-amber-100 text-amber-900'
                                  : 'bg-emerald-100 text-emerald-900'
                              }`}
                            >
                              {item.source === 'custom' ? 'Custom' : 'DB'}
                            </span>
                          </div>
                          {item.description && (
                            <p className="text-[11px] text-gray-500 truncate mt-0.5">
                              {item.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => removeTrayItem(item.id)}
                        title="Remove from tray"
                        className="text-red-400 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100">
                      <div>
                        <label className="text-[9px] font-extrabold uppercase text-gray-500 block">
                          Tray Unit Price (₦)
                        </label>
                        <Input
                          type="number"
                          value={item.price}
                          onChange={(e) =>
                            updateTrayItemField(item.id, 'price', parseFloat(e.target.value) || 0)
                          }
                          className="h-7 px-2 text-xs font-black text-emerald-800 bg-gray-50 rounded-lg mt-0.5"
                        />
                      </div>

                      <div>
                        <label className="text-[9px] font-extrabold uppercase text-gray-500 block">
                          Max Qty User Can Add
                        </label>
                        <Input
                          type="number"
                          min="1"
                          value={item.max_quantity_per_tray}
                          onChange={(e) =>
                            updateTrayItemField(
                              item.id,
                              'max_quantity_per_tray',
                              Math.max(1, parseInt(e.target.value, 10) || 1)
                            )
                          }
                          className="h-7 px-2 text-xs font-black text-[#0A2E1D] bg-gray-50 rounded-lg mt-0.5"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 3. Default Pre-Customized Food Tray (Direct Order) */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
            <div>
              <h3 className="text-sm font-black uppercase tracking-wider text-emerald-950 flex items-center gap-2">
                <PackageCheck className="w-4 h-4 text-emerald-800" />
                3. Default Pre-Customized Food Tray (Direct One-Click Order)
              </h3>
              <p className="text-xs text-emerald-800 mt-0.5">
                Customers who do not want to customize can order this pre-built tray directly as a product.
              </p>
            </div>

            <label className="inline-flex items-center gap-2 bg-white px-3.5 py-2 rounded-xl border border-emerald-200 cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={defaultPrebuiltTray.enabled}
                onChange={(e) =>
                  setDefaultPrebuiltTray((prev) => ({ ...prev, enabled: e.target.checked }))
                }
                className="w-4 h-4 accent-[#0A2E1D] rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-emerald-950">Enable Direct Order</span>
            </label>
          </div>

          {defaultPrebuiltTray.enabled && (
            <div className="bg-gray-50 border border-gray-200 rounded-2xl p-5 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase text-gray-600 block">
                    Default Tray Name
                  </label>
                  <Input
                    type="text"
                    value={defaultPrebuiltTray.name}
                    onChange={(e) =>
                      setDefaultPrebuiltTray((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="bg-white text-xs font-bold rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase text-gray-600 block">
                    Default Tray Price (₦)
                  </label>
                  <Input
                    type="number"
                    value={defaultPrebuiltTray.base_price}
                    onChange={(e) =>
                      setDefaultPrebuiltTray((prev) => ({
                        ...prev,
                        base_price: parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="bg-white text-xs font-bold rounded-xl"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-extrabold uppercase text-gray-600 block">
                    Default Tray Size
                  </label>
                  <select
                    value={defaultPrebuiltTray.selected_size_name}
                    onChange={(e) =>
                      setDefaultPrebuiltTray((prev) => ({
                        ...prev,
                        selected_size_name: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 bg-white border border-gray-300 rounded-xl text-xs font-bold"
                  >
                    {traySizes.map((sz) => (
                      <option key={sz.size_name} value={sz.size_name}>
                        {sz.size_name} (₦{sz.base_price.toLocaleString()})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold uppercase text-gray-600 block">
                  Default Tray Description
                </label>
                <Input
                  type="text"
                  value={defaultPrebuiltTray.description}
                  onChange={(e) =>
                    setDefaultPrebuiltTray((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="bg-white text-xs font-medium rounded-xl"
                />
              </div>

              {/* Pre-selected items in the default tray */}
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-gray-700">
                    Pre-Customized Items Included in Default Tray
                  </span>
                  <span className="text-[11px] font-black text-emerald-800">
                    Items Subtotal: ₦{prebuiltItemsTotal.toLocaleString()}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {trayItems.map((item) => {
                    const included = defaultPrebuiltTray.items.some((i) => i.item_id === item.id)
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => togglePrebuiltTrayItem(item)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                          included
                            ? 'bg-[#0A2E1D] text-white border-[#0A2E1D]'
                            : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                        }`}
                      >
                        {included ? '✓ ' : '+ '}
                        {item.name} (₦{item.price.toLocaleString()})
                      </button>
                    )
                  })}
                </div>

                {defaultPrebuiltTray.items.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-2">
                    {defaultPrebuiltTray.items.map((prebuilt) => (
                      <div
                        key={prebuilt.item_id}
                        className="bg-white border border-gray-200 rounded-xl px-3 py-2 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-gray-900 truncate">
                            {prebuilt.name}
                          </p>
                          <p className="text-[10px] font-bold text-emerald-700">
                            ₦{(prebuilt.unit_price * prebuilt.quantity).toLocaleString()}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updatePrebuiltItemQuantity(prebuilt.item_id, -1)}
                            className="w-6 h-6 rounded-md bg-gray-100 hover:bg-gray-200 flex items-center justify-center cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-black w-5 text-center">
                            {prebuilt.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updatePrebuiltItemQuantity(prebuilt.item_id, 1)}
                            className="w-6 h-6 rounded-md bg-[#0A2E1D] text-white hover:bg-[#12422C] flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* 4. "Customize Your Food Tray" Interactive Gaming Experience Trigger */}
        <div className="space-y-4 pt-4 border-t border-gray-200">
          <div className="bg-[#0A2E1D] text-white rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-black uppercase tracking-wider flex items-center gap-2 text-[#EAA823]">
                  <Gamepad2 className="w-5 h-5" />
                  4. &ldquo;Customize Your Food Tray&rdquo; Interactive Gaming Trigger
                </h3>
                <p className="text-xs text-white/80 mt-0.5">
                  When a user clicks &ldquo;Customize Your Food Tray&rdquo; on the storefront, the interactive gaming food tray experience activates.
                </p>
              </div>

              <label className="inline-flex items-center gap-2 bg-white/10 px-3.5 py-2 rounded-xl border border-white/20 cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={customTrayExperience.enable_interactive_gaming}
                  onChange={(e) =>
                    setCustomTrayExperience((prev) => ({
                      ...prev,
                      enable_interactive_gaming: e.target.checked,
                    }))
                  }
                  className="w-4 h-4 accent-[#EAA823] rounded cursor-pointer"
                />
                <span className="text-xs font-bold text-white">Activate Gaming Mode on Click</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold uppercase text-white/75 block">
                  Customize Button Label
                </label>
                <Input
                  type="text"
                  value={customTrayExperience.button_label}
                  onChange={(e) =>
                    setCustomTrayExperience((prev) => ({
                      ...prev,
                      button_label: e.target.value,
                    }))
                  }
                  className="bg-white text-gray-900 text-xs font-bold rounded-xl"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-extrabold uppercase text-white/75 block">
                  Gaming Experience Helper Text
                </label>
                <Input
                  type="text"
                  value={customTrayExperience.subtitle}
                  onChange={(e) =>
                    setCustomTrayExperience((prev) => ({
                      ...prev,
                      subtitle: e.target.value,
                    }))
                  }
                  className="bg-white text-gray-900 text-xs font-medium rounded-xl"
                />
              </div>
            </div>

            <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={customTrayExperience.allow_start_from_default}
                onChange={(e) =>
                  setCustomTrayExperience((prev) => ({
                    ...prev,
                    allow_start_from_default: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[#EAA823] rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-white/90">
                Pre-load Default Tray items into the interactive gaming tray so users can modify them directly
              </span>
            </label>
          </div>
        </div>

        {/* Submit Action */}
        <div className="flex justify-end pt-4 border-t border-gray-200">
          <Button
            type="submit"
            disabled={submitting}
            className="gap-2 bg-[#0A2E1D] text-white hover:bg-[#12422C] font-extrabold px-8 py-3 rounded-xl shadow-lg cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Saving Tray Menu...
              </>
            ) : (
              <>
                <Save className="w-4 h-4 text-[#EAA823]" /> Save Special Tray Menu Live
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  )
}