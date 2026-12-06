'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import {
  Store,
  Power,
  ShoppingCart,
  Package,
  Sparkles,
  CheckCircle2,
  Clock,
  Palette,
  Truck,
  Wallet,
  PlusCircle,
  MessageSquare,
  Lock,
  ArrowRight,
  ArrowLeft,
  Search,
  MapPin,
  Send,
  Check,
  ShieldCheck,
  X,
  TrendingUp,
  RefreshCw,
  Menu,
  BarChart3,
  Settings,
  LogOut,
  Bell,
} from 'lucide-react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

interface MenuCatalogItem {
  id: string
  name: string
  category: string
  price: number
  source: 'Beejay Bayelsa Menu' | 'De-echoi Storefront Menu'
  subLabel?: string
}

interface PartnerOrder {
  id: string
  customer_name: string
  customer_state?: string
  fulfillment_state?: string
  total_amount: number
  status: string
  rider_name?: string
  created_at: string
  items: Array<{
    name?: string
    product_name?: string
    quantity?: number
    price?: number
  }>
}

interface VendorSettings {
  businessName: string
  city: string
  state: string
  accentColor: string
  surfaceColor: string
  badgeColor: string
  openingTime: string
  closingTime: string
  prepTimeMinutes: number
  autoAcceptOrders: boolean
  deliveryRadiusKm: number
  selectedMenuIds: string[]
  onboardingCompleted: boolean
}

interface ChatMessage {
  id: string
  sender: 'vendor' | 'admin'
  senderName: string
  text: string
  timestamp: string
}

interface WithdrawalRecord {
  id: string
  amount: number
  bankName: string
  accountNumber: string
  status: 'Pending' | 'Approved'
  createdAt: string
}

interface PendingMenuSubmission {
  id: string
  name: string
  category: string
  price: number
  description: string
  status: 'Pending Admin Approval' | 'Approved'
  submittedAt: string
}

const COLOR_PRESETS = [
  {
    name: 'Royal Gold & Forest',
    accent: '#EAA823',
    surface: '#1a1f2e',
    badge: '#10b981',
  },
  {
    name: 'Bayelsa Lagoon & Amber',
    accent: '#f59e0b',
    surface: '#0d2626',
    badge: '#38bdf8',
  },
  {
    name: 'Crimson Spice & Gold',
    accent: '#fbbf24',
    surface: '#241418',
    badge: '#fb7185',
  },
  {
    name: 'Emerald Kitchen & Gold',
    accent: '#EAA823',
    surface: '#0a2e1d',
    badge: '#34d399',
  },
]

const AVAILABLE_RIDERS = [
  { id: 'rider-1', name: 'Ebiere Dispatch (Yenagoa Central)', plate: 'BY-402-EK', eta: '18 mins', rating: '4.9 ★' },
  { id: 'rider-2', name: 'Timipre Express (Kpansia / Opolo)', plate: 'BY-819-TM', eta: '24 mins', rating: '4.8 ★' },
  { id: 'rider-3', name: 'Pere Fast Logistics (Tombia Rd)', plate: 'BY-115-PR', eta: '15 mins', rating: '5.0 ★' },
  { id: 'rider-4', name: 'Apreala Swift Rider (Amarata)', plate: 'BY-630-AP', eta: '22 mins', rating: '4.7 ★' },
]

const BEEJAY_BAYELSA_MENU: MenuCatalogItem[] = [
  { id: 'bj-ind-1', name: 'Super Pack + 1 Egg', category: 'Indomie', price: 1300, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-2', name: 'Super Pack + Vegetables', category: 'Indomie', price: 1500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-3', name: 'Super Pack + 2 Eggs', category: 'Indomie', price: 1700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-4', name: 'Super Pack + 2 Eggs + Vegetables', category: 'Indomie', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-5', name: '2 Super Packs + 1 Egg', category: 'Indomie', price: 1700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-6', name: '2 Super Packs + 1 Egg + Vegetables', category: 'Indomie', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-7', name: '2 Super Packs + 2 Eggs', category: 'Indomie', price: 2200, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-8', name: '2 Super Packs + 2 Eggs + Vegetables', category: 'Indomie', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-9', name: 'Hungry Man + 1 Egg', category: 'Indomie', price: 1600, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-10', name: 'Hungry Man + 1 Egg + Vegetables', category: 'Indomie', price: 1900, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-11', name: 'Hungry Man + 2 Eggs', category: 'Indomie', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-12', name: 'Hungry Man + 2 Eggs + Vegetables', category: 'Indomie', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-13', name: 'Belleful + 1 Egg', category: 'Indomie', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-14', name: 'Belleful + 1 Egg + Vegetables', category: 'Indomie', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-15', name: 'Belleful + 2 Eggs', category: 'Indomie', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ind-16', name: 'Belleful + 2 Eggs + Vegetables', category: 'Indomie', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-1', name: 'Fried Rice + Beef', category: 'Rice (Single Portions)', price: 2800, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-2', name: 'Fried Rice + Chicken', category: 'Rice (Single Portions)', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-3', name: 'Fried Rice + Egg', category: 'Rice (Single Portions)', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-4', name: 'Fried Rice + Turkey', category: 'Rice (Single Portions)', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-5', name: 'Fried Rice + Fried Fish', category: 'Rice (Single Portions)', price: 3700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-6', name: 'Jollof Rice + Beef', category: 'Rice (Single Portions)', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-7', name: 'Jollof Rice + Chicken', category: 'Rice (Single Portions)', price: 4000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-8', name: 'Jollof Rice + Egg', category: 'Rice (Single Portions)', price: 2400, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-9', name: 'Jollof Rice + Turkey', category: 'Rice (Single Portions)', price: 6500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-10', name: 'Jollof Rice + Fried Fish', category: 'Rice (Single Portions)', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-11', name: 'Coconut Rice + Beef', category: 'Rice (Single Portions)', price: 2700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-12', name: 'Coconut Rice + Chicken', category: 'Rice (Single Portions)', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-13', name: 'Coconut Rice + Egg', category: 'Rice (Single Portions)', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-14', name: 'Coconut Rice + Turkey', category: 'Rice (Single Portions)', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-15', name: 'Coconut Rice + Fried Fish', category: 'Rice (Single Portions)', price: 3700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-16', name: 'Native Rice + Beef', category: 'Rice (Single Portions)', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-17', name: 'Native Rice + Chicken', category: 'Rice (Single Portions)', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-18', name: 'Native Rice + Egg', category: 'Rice (Single Portions)', price: 2900, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-19', name: 'Native Rice + Turkey', category: 'Rice (Single Portions)', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-20', name: 'Native Rice + Fried Fish', category: 'Rice (Single Portions)', price: 4000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-21', name: 'White Rice & Stew + Egg', category: 'Rice (Single Portions)', price: 2200, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-22', name: 'White Rice & Stew + Beef', category: 'Rice (Single Portions)', price: 2400, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-23', name: 'White Rice & Stew + Chicken', category: 'Rice (Single Portions)', price: 3800, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-24', name: 'White Rice & Stew + Turkey', category: 'Rice (Single Portions)', price: 6300, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-25', name: 'White Rice & Stew + Fried Fish', category: 'Rice (Single Portions)', price: 3300, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-rice-26', name: 'Plantain (Single)', category: 'Rice (Single Portions)', price: 700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-1', name: 'Yam + Egg Sauce', category: 'Yam & Yam Porridge', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-2', name: 'Yam + Egg Sauce (Extra Egg)', category: 'Yam & Yam Porridge', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-3', name: 'Yam + Pepper Sauce', category: 'Yam & Yam Porridge', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-4', name: 'Yam + Pepper Sauce (Extra Sauce)', category: 'Yam & Yam Porridge', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-5', name: 'Yam Porridge + Beef', category: 'Yam & Yam Porridge', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-6', name: 'Yam Porridge + Chicken', category: 'Yam & Yam Porridge', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-7', name: 'Yam Porridge + Fish', category: 'Yam & Yam Porridge', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-yam-8', name: 'Yam Porridge + Assorted Protein', category: 'Yam & Yam Porridge', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ps-1', name: 'Catfish Pepper Soup', category: 'Pepper Soup', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ps-2', name: 'Catfish Pepper Soup + Yam / Plantain / Rice', category: 'Pepper Soup', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ps-3', name: 'Chicken Pepper Soup', category: 'Pepper Soup', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ps-4', name: 'Chicken Pepper Soup + Yam / Plantain / Rice', category: 'Pepper Soup', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ps-5', name: 'Beef Pepper Soup', category: 'Pepper Soup', price: 4000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-ps-6', name: 'Beef Pepper Soup + Yam / Plantain / Rice', category: 'Pepper Soup', price: 6000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-1', name: 'Afang Soup + Garri', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-2', name: 'Afang Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-3', name: 'Afang Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-4', name: 'Egusi Soup + Garri', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-5', name: 'Egusi Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-6', name: 'Egusi Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-7', name: 'Ogbono Soup + Garri', category: 'Soups with Garri', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-8', name: 'Ogbono Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-9', name: 'Ogbono Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-10', name: 'Okro Soup + Garri', category: 'Soups with Garri', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-11', name: 'Okro Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-12', name: 'Okro Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-13', name: 'Oha Soup + Garri', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-14', name: 'Oha Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-15', name: 'Oha Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-16', name: 'Banga Soup + Garri', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-17', name: 'Banga Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-18', name: 'Banga Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-19', name: 'Vegetable Soup + Garri', category: 'Soups with Garri', price: 3000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-20', name: 'Vegetable Soup + Garri (Extra Meat)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-21', name: 'Vegetable Soup + Garri (Extra Soup)', category: 'Soups with Garri', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-22', name: 'Amala & Ewedu', category: 'Soups with Garri', price: 4000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-23', name: 'Amala & Ewedu (Extra Meat)', category: 'Soups with Garri', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-swg-24', name: 'Amala & Ewedu (Extra Soup)', category: 'Soups with Garri', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-1', name: 'Jollof Rice + Beef (Litre)', category: 'Meals by Litre', price: 4000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-2', name: 'Jollof Rice + Chicken (Litre)', category: 'Meals by Litre', price: 6000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-3', name: 'Jollof Rice + Turkey (Litre)', category: 'Meals by Litre', price: 8500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-4', name: 'Jollof Rice + Egg (Litre)', category: 'Meals by Litre', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-5', name: 'Jollof Rice + Fried Fish (Litre)', category: 'Meals by Litre', price: 5500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-6', name: 'Fried Rice + Beef (Litre)', category: 'Meals by Litre', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-7', name: 'Fried Rice + Chicken (Litre)', category: 'Meals by Litre', price: 6500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-8', name: 'Fried Rice + Turkey (Litre)', category: 'Meals by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-9', name: 'Fried Rice + Egg (Litre)', category: 'Meals by Litre', price: 5500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-10', name: 'Fried Rice + Fried Fish (Litre)', category: 'Meals by Litre', price: 6000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-11', name: 'Native Rice + Beef (Litre)', category: 'Meals by Litre', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-12', name: 'Native Rice + Chicken (Litre)', category: 'Meals by Litre', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-13', name: 'Native Rice + Turkey (Litre)', category: 'Meals by Litre', price: 9500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-14', name: 'Native Rice + Egg (Litre)', category: 'Meals by Litre', price: 6000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-15', name: 'Native Rice + Fried Fish (Litre)', category: 'Meals by Litre', price: 6500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-16', name: 'Coconut Rice + Beef (Litre)', category: 'Meals by Litre', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-17', name: 'Coconut Rice + Chicken (Litre)', category: 'Meals by Litre', price: 6500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-18', name: 'Coconut Rice + Turkey (Litre)', category: 'Meals by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-19', name: 'Coconut Rice + Egg (Litre)', category: 'Meals by Litre', price: 5500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-20', name: 'Coconut Rice + Fried Fish (Litre)', category: 'Meals by Litre', price: 6000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-21', name: 'White Rice & Stew + Beef (Litre)', category: 'Meals by Litre', price: 5500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-22', name: 'White Rice & Stew + Chicken (Litre)', category: 'Meals by Litre', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-23', name: 'White Rice & Stew + Fried Fish (Litre)', category: 'Meals by Litre', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-24', name: 'White Rice & Stew + Turkey (Litre)', category: 'Meals by Litre', price: 10000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-mbl-25', name: 'White Rice & Stew + Egg (Litre)', category: 'Meals by Litre', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-1', name: 'Afang Soup + Beef (Litre)', category: 'Soups by Litre', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-2', name: 'Afang Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-3', name: 'Afang Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-4', name: 'Afang Soup + Turkey (Litre)', category: 'Soups by Litre', price: 12000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-5', name: 'Egusi Soup + Beef (Litre)', category: 'Soups by Litre', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-6', name: 'Egusi Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-7', name: 'Egusi Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-8', name: 'Egusi Soup + Turkey (Litre)', category: 'Soups by Litre', price: 12000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-9', name: 'Ogbono Soup + Beef (Litre)', category: 'Soups by Litre', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-10', name: 'Ogbono Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-11', name: 'Ogbono Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 8500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-12', name: 'Ogbono Soup + Turkey (Litre)', category: 'Soups by Litre', price: 11500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-13', name: 'Okro Soup + Beef (Litre)', category: 'Soups by Litre', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-14', name: 'Okro Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-15', name: 'Okro Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 8500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-16', name: 'Okro Soup + Turkey (Litre)', category: 'Soups by Litre', price: 11500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-17', name: 'Oha Soup + Beef (Litre)', category: 'Soups by Litre', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-18', name: 'Oha Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-19', name: 'Oha Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-20', name: 'Oha Soup + Turkey (Litre)', category: 'Soups by Litre', price: 12000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-21', name: 'Banga Soup + Beef (Litre)', category: 'Soups by Litre', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-22', name: 'Banga Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-23', name: 'Banga Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-24', name: 'Banga Soup + Turkey (Litre)', category: 'Soups by Litre', price: 12000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-25', name: 'Vegetable Soup + Beef (Litre)', category: 'Soups by Litre', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-26', name: 'Vegetable Soup + Chicken (Litre)', category: 'Soups by Litre', price: 9000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-27', name: 'Vegetable Soup + Fried Fish (Litre)', category: 'Soups by Litre', price: 8500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sbl-28', name: 'Vegetable Soup + Turkey (Litre)', category: 'Soups by Litre', price: 12000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-1', name: 'Spaghetti Jollof + Beef', category: 'Pasta', price: 2700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-2', name: 'Spaghetti Jollof + Chicken', category: 'Pasta', price: 4700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-3', name: 'Spaghetti Jollof + Turkey', category: 'Pasta', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-4', name: 'Spaghetti Jollof + Egg', category: 'Pasta', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-5', name: 'Spaghetti Jollof + Fried Fish', category: 'Pasta', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-6', name: 'Macaroni Jollof + Beef', category: 'Pasta', price: 2700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-7', name: 'Macaroni Jollof + Chicken', category: 'Pasta', price: 4700, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-8', name: 'Macaroni Jollof + Turkey', category: 'Pasta', price: 7500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-9', name: 'Macaroni Jollof + Egg', category: 'Pasta', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pas-10', name: 'Macaroni Jollof + Fried Fish', category: 'Pasta', price: 4500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-1', name: 'Peppered Meat - 10 Pieces', category: 'Assorted & Small Chops', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-2', name: 'Peppered Kpomo - 10 Pieces', category: 'Assorted & Small Chops', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-3', name: 'Chicken & Chips - Small', category: 'Assorted & Small Chops', price: 4000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-4', name: 'Chicken & Chips - Medium', category: 'Assorted & Small Chops', price: 5500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-5', name: 'Chicken & Chips - Large', category: 'Assorted & Small Chops', price: 7000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-6', name: 'Chicken & Potato Chips - Small', category: 'Assorted & Small Chops', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-7', name: 'Chicken & Potato Chips - Medium', category: 'Assorted & Small Chops', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-asc-8', name: 'Chicken & Potato Chips - Large', category: 'Assorted & Small Chops', price: 6500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-puff-1', name: 'Puff-Puff - 5 Pieces', category: 'Puff-Puff', price: 500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-puff-2', name: 'Puff-Puff - 10 Pieces', category: 'Puff-Puff', price: 1000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-puff-3', name: 'Puff-Puff - 20 Pieces', category: 'Puff-Puff', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-puff-4', name: 'Puff-Puff - 50 Pieces', category: 'Puff-Puff', price: 5000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pro-1', name: 'Fried Fish', category: 'Protein & Sauce', price: 1500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pro-2', name: 'Beef', category: 'Protein & Sauce', price: 500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pro-3', name: 'Chicken', category: 'Protein & Sauce', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-pro-4', name: 'Peppered Meat / Kpomo', category: 'Protein & Sauce', price: 2000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-1', name: 'Sweet Potato Chips - Small', category: 'Snacks & Drinks', price: 1000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-2', name: 'Sweet Potato Chips - Medium', category: 'Snacks & Drinks', price: 1500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-3', name: 'Sweet Potato Chips - Large', category: 'Snacks & Drinks', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-4', name: 'Plantain Chips - Small', category: 'Snacks & Drinks', price: 1000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-5', name: 'Plantain Chips - Medium', category: 'Snacks & Drinks', price: 1500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-6', name: 'Plantain Chips - Large', category: 'Snacks & Drinks', price: 2500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-7', name: 'Coconut Chips - Small', category: 'Snacks & Drinks', price: 1000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-8', name: 'Coconut Chips - Medium', category: 'Snacks & Drinks', price: 1800, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-9', name: 'Coconut Chips - Large', category: 'Snacks & Drinks', price: 3500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-10', name: 'Zobo Drink', category: 'Snacks & Drinks', price: 1000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-snd-11', name: 'Cold Drinks', category: 'Snacks & Drinks', price: 1000, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sw-1', name: 'Amala', category: 'Swallow', price: 500, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sw-2', name: 'Garri', category: 'Swallow', price: 300, source: 'Beejay Bayelsa Menu' },
  { id: 'bj-sw-3', name: 'Semovita', category: 'Swallow', price: 500, source: 'Beejay Bayelsa Menu' },
]

const DE_ECHOI_HOME_MENU: MenuCatalogItem[] = [
  { id: 'de-meals-breakfast', name: 'Breakfast Platter', category: 'Meals', price: 3500, source: 'De-echoi Storefront Menu', subLabel: 'Light & morning delights' },
  { id: 'de-meals-lunch', name: 'Lunch Special Meal', category: 'Meals', price: 4500, source: 'De-echoi Storefront Menu', subLabel: 'Hearty afternoon meals' },
  { id: 'de-meals-dinner', name: 'Dinner Platter', category: 'Meals', price: 5500, source: 'De-echoi Storefront Menu', subLabel: 'Full evening platters' },
  { id: 'de-meals-onthego', name: 'On-the-go Meal Pack', category: 'Meals', price: 3200, source: 'De-echoi Storefront Menu', subLabel: 'Quick bite meals' },
  { id: 'de-cakes-collection', name: 'Celebration Cake (6" & 7" Tiered)', category: 'Cakes', price: 18500, source: 'De-echoi Storefront Menu', subLabel: 'View Cakes Collection' },
  { id: 'de-shawarma-jumbo', name: 'Jumbo Shawarma', category: 'Shawarma', price: 3800, source: 'De-echoi Storefront Menu', subLabel: 'Extra meat, double sausage' },
  { id: 'de-shawarma-small', name: 'Classic Small Shawarma', category: 'Shawarma', price: 2500, source: 'De-echoi Storefront Menu', subLabel: 'Classic single roll' },
  { id: 'de-pasta-bolognese', name: 'Spaghetti Bolognese', category: 'Pasta', price: 4200, source: 'De-echoi Storefront Menu', subLabel: 'Savory minced meat sauce' },
  { id: 'de-pasta-alfredo', name: 'Creamy Alfredo Pasta', category: 'Pasta', price: 4800, source: 'De-echoi Storefront Menu', subLabel: 'Rich parmesan sauce' },
  { id: 'de-pasta-seafood', name: 'Seafood Pasta', category: 'Pasta', price: 6200, source: 'De-echoi Storefront Menu', subLabel: 'Fresh local seafood' },
  { id: 'de-noodles-stirfry', name: 'Stir-Fry Noodles', category: 'Noodles', price: 3200, source: 'De-echoi Storefront Menu', subLabel: 'Loaded with veggies & egg' },
  { id: 'de-noodles-seafood', name: 'Special Seafood Noodles', category: 'Noodles', price: 5400, source: 'De-echoi Storefront Menu', subLabel: 'Prawns & calamari' },
  { id: 'de-corndog-cheese', name: 'Cheese Corndog', category: 'Corndogs', price: 2200, source: 'De-echoi Storefront Menu', subLabel: 'Melted mozzarella inside' },
  { id: 'de-corndog-sausage', name: 'Sausage Corndog', category: 'Corndogs', price: 2000, source: 'De-echoi Storefront Menu', subLabel: 'Classic beef sausage' },
  { id: 'de-corndog-half', name: 'Half & Half Corndog', category: 'Corndogs', price: 2400, source: 'De-echoi Storefront Menu', subLabel: 'Cheese and sausage mix' },
  { id: 'de-puff-box', name: 'Puff Puff Box', category: 'Puff & Cream', price: 2500, source: 'De-echoi Storefront Menu', subLabel: 'Golden sweet dough balls' },
  { id: 'de-puff-cream', name: 'Puff Puff + Whipped Cream Topping', category: 'Puff & Cream', price: 3200, source: 'De-echoi Storefront Menu', subLabel: 'Sweet cream dip' },
  { id: 'de-doughnut-cream', name: 'Milky Cream Filled Doughnut', category: 'Milky Doughnut', price: 1800, source: 'De-echoi Storefront Menu', subLabel: 'Rich milk center' },
  { id: 'de-doughnut-glazed', name: 'Glazed Milky Ring Doughnut', category: 'Milky Doughnut', price: 1600, source: 'De-echoi Storefront Menu', subLabel: 'Soft & fluffy' },
  { id: 'de-juice-pineapple', name: 'Pineapple & Ginger Fresh Juice', category: 'Fresh Juice', price: 1800, source: 'De-echoi Storefront Menu', subLabel: '100% natural blend' },
  { id: 'de-juice-watermelon', name: 'Watermelon Burst Fresh Juice', category: 'Fresh Juice', price: 1700, source: 'De-echoi Storefront Menu', subLabel: 'Hydrating fresh juice' },
  { id: 'de-juice-citrus', name: 'Citrus Blast Juice', category: 'Fresh Juice', price: 1900, source: 'De-echoi Storefront Menu', subLabel: 'Orange & passionfruit' },
  { id: 'de-zobo-classic', name: 'Classic Hibiscus Zobo', category: 'Zobo', price: 1200, source: 'De-echoi Storefront Menu', subLabel: 'Brewed with natural spices' },
  { id: 'de-zobo-pineapple', name: 'Pineapple Infused Zobo', category: 'Zobo', price: 1500, source: 'De-echoi Storefront Menu', subLabel: 'Sweet fruity blend' },
  { id: 'de-kombo-family', name: 'Family Feast Combo', category: 'Food Kombos', price: 16500, source: 'De-echoi Storefront Menu', subLabel: 'Meals + drinks for 4' },
  { id: 'de-kombo-solo', name: 'Solo Snack Kombo', category: 'Food Kombos', price: 4800, source: 'De-echoi Storefront Menu', subLabel: 'Shawarma + Fresh Juice' },
  { id: 'de-kombo-party', name: 'Mega Party Pack', category: 'Food Kombos', price: 24000, source: 'De-echoi Storefront Menu', subLabel: 'Variety box' },
]

const FULL_MENU_CATALOG: MenuCatalogItem[] = [...BEEJAY_BAYELSA_MENU, ...DE_ECHOI_HOME_MENU]

function WalkingAIGuide({
  step,
  totalSteps,
  onNext,
  onPrev,
}: {
  step: number
  totalSteps: number
  onNext: () => void
  onPrev: () => void
}) {
  const guideRef = useRef<SVGGElement | null>(null)
  const leftFootRef = useRef<SVGGElement | null>(null)
  const rightFootRef = useRef<SVGGElement | null>(null)

  useEffect(() => {
    let rafId: number
    let cycle = 0

    const tick = () => {
      cycle += 0.085
      const bounce = Math.abs(Math.sin(cycle * 2)) * 4
      const stride = Math.sin(cycle * 2) * 3.5
      const tilt = Math.sin(cycle) * 2.5

      if (guideRef.current) {
        guideRef.current.setAttribute('transform', `translate(44, ${58 - bounce}) rotate(${tilt})`)
      }
      if (leftFootRef.current) {
        leftFootRef.current.setAttribute('transform', `translate(0, ${stride})`)
      }
      if (rightFootRef.current) {
        rightFootRef.current.setAttribute('transform', `translate(0, ${-stride})`)
      }

      rafId = requestAnimationFrame(tick)
    }

    tick()
    return () => cancelAnimationFrame(rafId)
  }, [])

  const tips = [
    'Step 1: Select each menu item one after the other for Bayelsa storefront buyers. Unselected items stay hidden for Bayelsa shoppers!',
    'Step 2: Pick your brand colour theme and configure your daily kitchen start & close hours plus prep time.',
    'Step 3: Review your Bayelsa storefront settings and launch your partner dashboard!',
  ]

  return (
    <div className="py-4 border-y border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="w-20 h-16 flex items-center justify-center flex-shrink-0">
          <svg viewBox="0 0 88 68" width={88} height={68} aria-hidden="true">
            <ellipse cx="44" cy="62" rx="16" ry="3" fill="rgba(0,0,0,0.45)" />
            <g ref={guideRef} transform="translate(44, 58)">
              <g ref={leftFootRef}>
                <rect x="-7" y="-5" width="5" height="6" rx="2" fill="#34d399" />
              </g>
              <g ref={rightFootRef}>
                <rect x="2" y="-5" width="5" height="6" rx="2" fill="#34d399" />
              </g>
              <rect x="-10" y="-22" width="20" height="17" rx="6" fill="#EAA823" />
              <circle cx="0" cy="-31" r="8.5" fill="#0f172a" stroke="#EAA823" strokeWidth="2" />
              <circle cx="-3" cy="-31.5" r="1.5" fill="#34d399" />
              <circle cx="3" cy="-31.5" r="1.5" fill="#34d399" />
              <line x1="0" y1="-40" x2="0" y2="-45" stroke="#34d399" strokeWidth="2" />
              <circle cx="0" cy="-46.5" r="2.2" fill="#34d399" />
            </g>
          </svg>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#EAA823]">
            Walking AI Guide • Step {step} of {totalSteps}
          </span>
          <p className="text-xs sm:text-sm text-emerald-50 font-medium leading-snug">
            {tips[step - 1] || tips[0]}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        {step > 1 && (
          <button
            type="button"
            onClick={onPrev}
            className="px-3 py-1.5 text-xs font-bold text-gray-300 hover:text-white flex items-center gap-1 cursor-pointer transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
        )}
        {step < totalSteps && (
          <button
            type="button"
            onClick={onNext}
            className="px-3.5 py-1.5 rounded-lg bg-[#EAA823] hover:bg-amber-400 text-[#072d1d] text-xs font-black flex items-center gap-1 cursor-pointer transition"
          >
            Next Tip <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  )
}

function FloatingInteractiveAnalyticsGraph({
  orders,
  accentColor,
}: {
  orders: PartnerOrder[]
  accentColor: string
}) {
  const [metric, setMetric] = useState<'revenue' | 'orders' | 'net'>('revenue')
  const [activeIndex, setActiveIndex] = useState<number>(6)

  const points = useMemo(() => {
    const today = new Date()
    const days: Array<{
      label: string
      revenue: number
      ordersCount: number
      net: number
    }> = []

    for (let i = 6; i >= 0; i--) {
      const target = new Date(today)
      target.setDate(today.getDate() - i)
      const dayKey = target.toLocaleDateString()
      const dayOrders = orders.filter(
        (o) => new Date(o.created_at).toLocaleDateString() === dayKey
      )
      const rev = dayOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0)
      days.push({
        label: target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: rev,
        ordersCount: dayOrders.length,
        net: rev * 0.7,
      })
    }

    return days
  }, [orders])

  const getVal = (p: { revenue: number; ordersCount: number; net: number }) => {
    if (metric === 'orders') return p.ordersCount
    if (metric === 'net') return p.net
    return p.revenue
  }

  const formatVal = (v: number) =>
    metric === 'orders' ? `${v} orders` : `₦${Math.round(v).toLocaleString()}`

  const maxVal = Math.max(1, ...points.map(getVal))
  const width = 640
  const height = 210
  const padX = 36
  const padY = 28

  const coords = points.map((p, idx) => {
    const x =
      points.length > 1
        ? padX + (idx / (points.length - 1)) * (width - padX * 2)
        : width / 2
    const ratio = getVal(p) / maxVal
    const y = height - padY - ratio * (height - padY * 2)
    return { x, y, ...p, value: getVal(p) }
  })

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
    .join(' ')

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(height - padY).toFixed(
          1
        )} L ${coords[0].x.toFixed(1)} ${(height - padY).toFixed(1)} Z`
      : ''

  const focused = coords[activeIndex] || coords[coords.length - 1]

  return (
    <div className="relative py-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-black text-white flex items-center gap-2">
            <TrendingUp className="w-4 h-4" style={{ color: accentColor }} />
            <span>Live Performance Graph (7-Day Real-Time Stream)</span>
          </h3>
          <p className="text-xs text-gray-400">
            Hover or tap any node to inspect live database figures
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { id: 'revenue', label: 'Gross (₦)' },
            { id: 'net', label: 'Net 70% (₦)' },
            { id: 'orders', label: 'Orders' },
          ].map((m) => {
            const selected = metric === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMetric(m.id as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-black cursor-pointer transition ${
                  selected ? 'text-[#072d1d]' : 'text-gray-400 hover:text-white'
                }`}
                style={selected ? { backgroundColor: accentColor } : undefined}
              >
                {m.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Floating readout pill */}
      {focused && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs py-2 border-b border-white/10">
          <span className="text-gray-400 font-semibold">
            Selected Day: <strong className="text-white">{focused.label}</strong>
          </span>
          <span className="font-black text-sm" style={{ color: accentColor }}>
            {formatVal(focused.value)}
          </span>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-52 overflow-visible select-none"
          role="img"
          aria-label="Interactive Vendor Analytics Graph"
        >
          <defs>
            <linearGradient id="vendorFloatAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={accentColor} stopOpacity="0.35" />
              <stop offset="100%" stopColor={accentColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {[0, 0.25, 0.5, 0.75, 1].map((t) => {
            const gy = height - padY - t * (height - padY * 2)
            return (
              <line
                key={t}
                x1={padX}
                y1={gy}
                x2={width - padX}
                y2={gy}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="4 4"
              />
            )
          })}

          {areaPath && <path d={areaPath} fill="url(#vendorFloatAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke={accentColor}
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {coords.map((pt, idx) => {
            const isSelected = idx === activeIndex
            return (
              <g
                key={pt.label}
                className="cursor-pointer"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => setActiveIndex(idx)}
              >
                {isSelected && (
                  <line
                    x1={pt.x}
                    y1={padY}
                    x2={pt.x}
                    y2={height - padY}
                    stroke={accentColor}
                    strokeOpacity="0.35"
                    strokeDasharray="3 3"
                  />
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isSelected ? 7 : 4.5}
                  fill={isSelected ? accentColor : '#0F1419'}
                  stroke={accentColor}
                  strokeWidth="2.5"
                />
                <text
                  x={pt.x}
                  y={height - 6}
                  textAnchor="middle"
                  className="fill-gray-400 text-[10px] font-bold"
                >
                  {pt.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

export default function PartnerDashboard() {
  const router = useRouter()
  const supabase = createClient()

  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false)
  const [greeting, setGreeting] = useState('Good morning')

  const [partner, setPartner] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [checkingApproval, setCheckingApproval] = useState(false)
  const [isAdminApproved, setIsAdminApproved] = useState<boolean>(false)
  const [approvalStatusLabel, setApprovalStatusLabel] = useState<string>('pending')
  const [stationActive, setStationActive] = useState(true)
  const [orders, setOrders] = useState<PartnerOrder[]>([])
  const [stats, setStats] = useState({
    totalOrders: 0,
    grossRevenue: 0,
    netEarnings: 0,
    topDishes: [] as { name: string; count: number; revenue: number }[],
  })

  const [vendorSettings, setVendorSettings] = useState<VendorSettings>({
    businessName: 'Partner Kitchen',
    city: 'Yenagoa',
    state: 'Bayelsa',
    accentColor: '#EAA823',
    surfaceColor: '#1a1f2e',
    badgeColor: '#10b981',
    openingTime: '08:00',
    closingTime: '22:00',
    prepTimeMinutes: 25,
    autoAcceptOrders: false,
    deliveryRadiusKm: 15,
    selectedMenuIds: [],
    onboardingCompleted: false,
  })

  const [onboardingStep, setOnboardingStep] = useState<1 | 2 | 3>(1)
  const [sourceFilter, setSourceFilter] = useState<'ALL' | 'Beejay Bayelsa Menu' | 'De-echoi Storefront Menu'>('ALL')
  const [categoryFilter, setCategoryFilter] = useState<string>('ALL')
  const [menuSearch, setMenuSearch] = useState<string>('')
  const [sequentialCursorIndex, setSequentialCursorIndex] = useState<number>(0)

  const [activeTab, setActiveTab] = useState<
    'overview' | 'menus' | 'orders' | 'withdrawals' | 'upload-menu' | 'chat' | 'settings'
  >('overview')

  const [selectedRiderByOrder, setSelectedRiderByOrder] = useState<Record<string, string>>({})

  const [withdrawnTotal, setWithdrawnTotal] = useState<number>(0)
  const [withdrawAmount, setWithdrawAmount] = useState<string>('')
  const [bankName, setBankName] = useState<string>('Zenith Bank')
  const [accountNumber, setAccountNumber] = useState<string>('')
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([])

  const [newMenuName, setNewMenuName] = useState<string>('')
  const [newMenuCategory, setNewMenuCategory] = useState<string>('Meals')
  const [newMenuPrice, setNewMenuPrice] = useState<string>('')
  const [newMenuDesc, setNewMenuDesc] = useState<string>('')
  const [pendingSubmissions, setPendingSubmissions] = useState<PendingMenuSubmission[]>([])

  const [chatInput, setChatInput] = useState<string>('')
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([])

  const [toastBanner, setToastBanner] = useState<string | null>(null)

  const showNotice = useCallback((msg: string) => {
    setToastBanner(msg)
    setTimeout(() => {
      setToastBanner((prev) => (prev === msg ? null : prev))
    }, 3500)
  }, [])

  useEffect(() => {
    const hour = new Date().getHours()
    if (hour < 12) setGreeting('Good morning')
    else if (hour < 17) setGreeting('Good afternoon')
    else setGreeting('Good evening')
  }, [])

  const loadOrders = useCallback(
    async (stateName: string) => {
      try {
        const { data: orderData, error } = await supabase
          .from('store_orders')
          .select('*')
          .eq('fulfillment_state', stateName)
          .order('created_at', { ascending: false })

        if (error) throw error

        const liveOrders: PartnerOrder[] = Array.isArray(orderData) ? orderData : []
        setOrders(liveOrders)

        const totalOrders = liveOrders.length
        const grossRevenue = liveOrders.reduce(
          (sum, o) => sum + (Number(o.total_amount) || 0),
          0
        )
        const netEarnings = grossRevenue * 0.7

        const productCounts: Record<string, { count: number; revenue: number }> = {}
        liveOrders.forEach((o) => {
          if (Array.isArray(o.items)) {
            o.items.forEach((it) => {
              const name = it.name || it.product_name || 'Item'
              const qty = Number(it.quantity) || 1
              const price = Number(it.price) || 0
              if (!productCounts[name]) productCounts[name] = { count: 0, revenue: 0 }
              productCounts[name].count += qty
              productCounts[name].revenue += price * qty
            })
          }
        })

        const topDishes = Object.entries(productCounts)
          .map(([name, d]) => ({ name, count: d.count, revenue: d.revenue }))
          .sort((a, b) => b.count - a.count)

        setStats({
          totalOrders,
          grossRevenue,
          netEarnings,
          topDishes,
        })
      } catch (err) {
        console.error('Error fetching live orders:', err)
      }
    },
    [supabase]
  )

  const applyPartnerRow = useCallback(
    (partnerProfile: any) => {
      if (!partnerProfile) return false
      setPartner(partnerProfile)

      const rawStatus = String(partnerProfile.status || '').toLowerCase()
      const isRevoked = rawStatus === 'suspended' || rawStatus === 'rejected'
      const approvedFlag =
        !isRevoked &&
        (rawStatus === 'approved' ||
          rawStatus === 'active' ||
          partnerProfile.is_approved === true ||
          partnerProfile.dashboard_enabled === true)

      setIsAdminApproved(approvedFlag)
      setApprovalStatusLabel(approvedFlag ? 'approved' : partnerProfile.status || 'pending')

      if (typeof partnerProfile.kitchen_online === 'boolean') {
        setStationActive(partnerProfile.kitchen_online)
      }

      setVendorSettings((prev) => ({
        ...prev,
        businessName: partnerProfile.business_name || prev.businessName,
        city: partnerProfile.city || prev.city,
        state: partnerProfile.state || prev.state,
        openingTime: partnerProfile.opening_time || prev.openingTime,
        closingTime: partnerProfile.closing_time || prev.closingTime,
        onboardingCompleted:
          typeof partnerProfile.onboarding_completed === 'boolean'
            ? partnerProfile.onboarding_completed
            : prev.onboardingCompleted,
      }))

      loadOrders(partnerProfile.state || 'Bayelsa')
      return approvedFlag
    },
    [loadOrders]
  )

  const syncFromDatabase = useCallback(
    async (explicitNotice = false) => {
      try {
        setCheckingApproval(true)
        const {
          data: { user },
        } = await supabase.auth.getUser()

        let partnerProfile: any = null

        if (user?.id) {
          const { data } = await supabase
            .from('partners')
            .select('*')
            .eq('user_id', user.id)
            .maybeSingle()
          partnerProfile = data
        }

        if (!partnerProfile && user?.email) {
          const { data } = await supabase
            .from('partners')
            .select('*')
            .ilike('email', user.email)
            .maybeSingle()
          partnerProfile = data
        }

        if (!partnerProfile) {
          const { data } = await supabase
            .from('partners')
            .select('*')
            .order('updated_at', { ascending: false })
            .limit(1)
            .maybeSingle()
          partnerProfile = data
        }

        if (partnerProfile) {
          const approvedFlag = applyPartnerRow(partnerProfile)
          if (explicitNotice) {
            showNotice(
              approvedFlag
                ? `Synced from database: ${partnerProfile.business_name} is APPROVED.`
                : `Synced from database: status is "${partnerProfile.status || 'pending'}".`
            )
          }
          return approvedFlag
        }

        await loadOrders(vendorSettings.state || 'Bayelsa')
        return false
      } catch (err) {
        console.error('Error syncing vendor dashboard with database:', err)
        return false
      } finally {
        setCheckingApproval(false)
      }
    },
    [supabase, applyPartnerRow, loadOrders, vendorSettings.state, showNotice]
  )

  useEffect(() => {
    try {
      const saved = localStorage.getItem('deechoi_bayelsa_vendor_settings')
      if (saved) {
        const parsed = JSON.parse(saved)
        setVendorSettings((prev) => ({ ...prev, ...parsed }))
      }
      const savedWithdrawals = localStorage.getItem('deechoi_bayelsa_withdrawals')
      if (savedWithdrawals) {
        const parsedW = JSON.parse(savedWithdrawals)
        setWithdrawals(parsedW)
        setWithdrawnTotal(
          parsedW.reduce((s: number, w: WithdrawalRecord) => s + (Number(w.amount) || 0), 0)
        )
      }
      const savedSubmissions = localStorage.getItem('deechoi_bayelsa_pending_menus')
      if (savedSubmissions) {
        setPendingSubmissions(JSON.parse(savedSubmissions))
      }
    } catch (e) {
      console.error('Error reading local vendor preferences:', e)
    }

    const init = async () => {
      await syncFromDatabase(false)
      setLoading(false)
    }

    init()

    const partnersChannel = supabase
      .channel('vendor-live-partners-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'partners' },
        (payload) => {
          const nextRow = payload.new as any
          if (nextRow) {
            const matchesCurrent =
              (partner?.id && String(nextRow.id) === String(partner.id)) ||
              (partner?.email &&
                String(nextRow.email || '').toLowerCase() ===
                  String(partner.email).toLowerCase()) ||
              !partner
            if (matchesCurrent) {
              applyPartnerRow(nextRow)
              showNotice('Admin update received in real time.')
            }
          } else {
            syncFromDatabase(false)
          }
        }
      )
      .subscribe()

    const ordersChannel = supabase
      .channel('vendor-live-orders-sync')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_orders' },
        () => {
          loadOrders(partner?.state || vendorSettings.state || 'Bayelsa')
        }
      )
      .subscribe()

    const handleBridgeUpdate = () => {
      syncFromDatabase(false)
    }

    window.addEventListener('deechoi_partner_approval_updated', handleBridgeUpdate)
    window.addEventListener('deechoi_store_status_change', handleBridgeUpdate)

    return () => {
      supabase.removeChannel(partnersChannel)
      supabase.removeChannel(ordersChannel)
      window.removeEventListener('deechoi_partner_approval_updated', handleBridgeUpdate)
      window.removeEventListener('deechoi_store_status_change', handleBridgeUpdate)
    }
  }, [supabase, applyPartnerRow, syncFromDatabase, loadOrders, partner?.id, partner?.email, partner?.state, vendorSettings.state, showNotice])

  const persistVendorSettings = async (updated: VendorSettings) => {
    setVendorSettings(updated)
    try {
      localStorage.setItem('deechoi_bayelsa_vendor_settings', JSON.stringify(updated))
      const availableMenus = FULL_MENU_CATALOG.filter((m) =>
        updated.selectedMenuIds.includes(m.id)
      )
      localStorage.setItem(
        'deechoi_bayelsa_storefront_menu',
        JSON.stringify({
          state: updated.state || 'Bayelsa',
          isOpen: stationActive,
          openingTime: updated.openingTime,
          closingTime: updated.closingTime,
          accentColor: updated.accentColor,
          availableItems: availableMenus,
          selectedMenuIds: updated.selectedMenuIds,
          updatedAt: new Date().toISOString(),
        })
      )
      window.dispatchEvent(new Event('deechoi_bayelsa_menu_updated'))

      if (partner?.id) {
        await supabase
          .from('partners')
          .update({
            business_name: updated.businessName,
            city: updated.city,
            state: updated.state,
            opening_time: updated.openingTime,
            closing_time: updated.closingTime,
            selected_menu_count: updated.selectedMenuIds.length,
            onboarding_completed: updated.onboardingCompleted,
          })
          .eq('id', partner.id)
      }
    } catch (err) {
      console.error('Error persisting vendor settings:', err)
    }
  }

  const handleToggleKitchenOnline = async () => {
    const next = !stationActive
    setStationActive(next)
    if (partner?.id) {
      await supabase
        .from('partners')
        .update({ kitchen_online: next })
        .eq('id', partner.id)
    }
    showNotice(`Kitchen set to ${next ? 'ONLINE' : 'PAUSED'}.`)
  }

  const categories = useMemo(() => {
    const base =
      sourceFilter === 'ALL'
        ? FULL_MENU_CATALOG
        : FULL_MENU_CATALOG.filter((m) => m.source === sourceFilter)
    return ['ALL', ...Array.from(new Set(base.map((m) => m.category)))]
  }, [sourceFilter])

  const filteredMenuItems = useMemo(() => {
    return FULL_MENU_CATALOG.filter((item) => {
      const matchesSource = sourceFilter === 'ALL' || item.source === sourceFilter
      const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter
      const matchesSearch =
        !menuSearch.trim() ||
        item.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
        item.category.toLowerCase().includes(menuSearch.toLowerCase())
      return matchesSource && matchesCategory && matchesSearch
    })
  }, [sourceFilter, categoryFilter, menuSearch])

  const currentSequentialItem =
    filteredMenuItems[sequentialCursorIndex % Math.max(1, filteredMenuItems.length)] ||
    FULL_MENU_CATALOG[0]

  const toggleMenuSelection = (menuId: string) => {
    const exists = vendorSettings.selectedMenuIds.includes(menuId)
    const nextIds = exists
      ? vendorSettings.selectedMenuIds.filter((id) => id !== menuId)
      : [...vendorSettings.selectedMenuIds, menuId]
    persistVendorSettings({ ...vendorSettings, selectedMenuIds: nextIds })
  }

  const handleSelectOneAfterAnother = (include: boolean) => {
    if (!currentSequentialItem) return
    const exists = vendorSettings.selectedMenuIds.includes(currentSequentialItem.id)
    let nextIds = vendorSettings.selectedMenuIds
    if (include && !exists) {
      nextIds = [...nextIds, currentSequentialItem.id]
    } else if (!include && exists) {
      nextIds = nextIds.filter((id) => id !== currentSequentialItem.id)
    }
    persistVendorSettings({ ...vendorSettings, selectedMenuIds: nextIds })
    setSequentialCursorIndex((prev) => prev + 1)
  }

  const handleCompleteOnboarding = () => {
    if (vendorSettings.selectedMenuIds.length === 0) {
      showNotice('Please select at least one menu item before launching.')
      return
    }
    persistVendorSettings({ ...vendorSettings, onboardingCompleted: true })
    setActiveTab('overview')
    showNotice(
      `Storefront Live! ${vendorSettings.selectedMenuIds.length} selected menu items are active.`
    )
  }

  const handleOrderStatusUpdate = async (orderId: string, newStatus: string) => {
    const assignedRiderId = selectedRiderByOrder[orderId]
    const riderObj = AVAILABLE_RIDERS.find((r) => r.id === assignedRiderId)
    const riderName = riderObj ? riderObj.name : undefined

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              status: newStatus,
              rider_name: riderName || o.rider_name,
            }
          : o
      )
    )

    try {
      await supabase
        .from('store_orders')
        .update({
          status: newStatus,
          ...(riderName ? { rider_name: riderName } : {}),
        })
        .eq('id', orderId)
    } catch (err) {
      console.error('Error updating order status:', err)
    }

    showNotice(
      `Order ${orderId} updated to ${newStatus}${riderName ? ` with ${riderName}` : ''}.`
    )
  }

  const handleWithdrawalSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const amt = Number(withdrawAmount)
    const availableBalance = Math.max(0, stats.netEarnings - withdrawnTotal)

    if (!amt || amt <= 0) {
      showNotice('Enter a valid withdrawal amount.')
      return
    }
    if (amt > availableBalance) {
      showNotice(`Amount exceeds available net earnings (₦${availableBalance.toLocaleString()}).`)
      return
    }

    const record: WithdrawalRecord = {
      id: `WD-${Date.now().toString().slice(-5)}`,
      amount: amt,
      bankName,
      accountNumber,
      status: 'Pending',
      createdAt: new Date().toLocaleTimeString(),
    }

    const updated = [record, ...withdrawals]
    setWithdrawals(updated)
    setWithdrawnTotal((prev) => prev + amt)
    setWithdrawAmount('')
    localStorage.setItem('deechoi_bayelsa_withdrawals', JSON.stringify(updated))
    showNotice(`Withdrawal request for ₦${amt.toLocaleString()} submitted.`)
  }

  const handleNewMenuSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const priceNum = Number(newMenuPrice)
    if (!newMenuName.trim() || !priceNum || priceNum <= 0) {
      showNotice('Provide a dish name and valid price for admin approval.')
      return
    }

    const submission: PendingMenuSubmission = {
      id: `SUB-${Date.now().toString().slice(-5)}`,
      name: newMenuName.trim(),
      category: newMenuCategory,
      price: priceNum,
      description: newMenuDesc.trim() || 'Submitted by partner for review',
      status: isAdminApproved ? 'Approved' : 'Pending Admin Approval',
      submittedAt: new Date().toLocaleTimeString(),
    }

    const updated = [submission, ...pendingSubmissions]
    setPendingSubmissions(updated)
    setNewMenuName('')
    setNewMenuPrice('')
    setNewMenuDesc('')
    localStorage.setItem('deechoi_bayelsa_pending_menus', JSON.stringify(updated))
    showNotice(`"${submission.name}" submitted for admin approval.`)
  }

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault()
    if (!chatInput.trim()) return

    const vendorMsg: ChatMessage = {
      id: `m-${Date.now()}`,
      sender: 'vendor',
      senderName: vendorSettings.businessName,
      text: chatInput.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    setChatMessages((prev) => [...prev, vendorMsg])
    setChatInput('')
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/partner/register')
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0F1419] flex items-center justify-center text-[#EAA823] font-bold">
        Syncing with database &amp; loading Partner Hub...
      </div>
    )
  }

  const vendorDisplayName =
    partner?.contact_name || partner?.owner_name || vendorSettings.businessName
  const availableBalance = Math.max(0, stats.netEarnings - withdrawnTotal)
  const selectedMenus = FULL_MENU_CATALOG.filter((m) =>
    vendorSettings.selectedMenuIds.includes(m.id)
  )
  const unselectedMenus = FULL_MENU_CATALOG.filter(
    (m) => !vendorSettings.selectedMenuIds.includes(m.id)
  )

  const navItems: Array<{
    id: 'overview' | 'menus' | 'orders' | 'withdrawals' | 'upload-menu' | 'chat' | 'settings'
    label: string
    icon: any
    badge?: number
  }> = [
    { id: 'overview', label: 'Analytics & Overview', icon: BarChart3 },
    { id: 'menus', label: 'Storefront Menus', icon: Package, badge: selectedMenus.length },
    { id: 'orders', label: 'Orders & Riders', icon: ShoppingCart, badge: orders.length },
    { id: 'withdrawals', label: 'Withdrawals', icon: Wallet },
    { id: 'upload-menu', label: 'Upload New Menu', icon: PlusCircle },
    { id: 'chat', label: 'Chat Admin', icon: MessageSquare },
    { id: 'settings', label: 'Hours & Colours', icon: Settings },
  ]

  return (
    <div
      className="min-h-screen flex bg-[#0F1419] text-white font-sans"
      style={{ '--vendor-accent': vendorSettings.accentColor } as React.CSSProperties}
    >
      <style jsx global>{`
        @keyframes vendorWave {
          0%, 100% { transform: rotate(0deg); }
          20% { transform: rotate(18deg); }
          40% { transform: rotate(-12deg); }
          60% { transform: rotate(16deg); }
          80% { transform: rotate(-8deg); }
        }
        .animate-vendor-wave {
          display: inline-block;
          transform-origin: 70% 70%;
          animation: vendorWave 2s ease-in-out infinite;
        }
      `}</style>

      {/* Mobile Sidebar Backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-xs"
        />
      )}

      {/* Mobile Sidebar Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 md:hidden flex flex-col transition-transform duration-300 bg-gradient-to-b from-[#1a1f2e] to-[#131821] border-r border-white/10 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="h-20 border-b border-white/10 flex items-center justify-between px-4">
          <div className="relative w-11 h-11">
            <Image src="/logo.png" alt="DEECHOI" fill className="object-contain" priority />
          </div>
          <button
            type="button"
            onClick={() => setMobileSidebarOpen(false)}
            className="p-2 rounded-xl text-gray-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id)
                  setMobileSidebarOpen(false)
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'text-[#072d1d] font-black shadow-md'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
                style={isActive ? { backgroundColor: vendorSettings.accentColor } : undefined}
              >
                <span className="flex items-center gap-3">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </span>
                {typeof item.badge === 'number' && (
                  <span className="text-[10px] font-black opacity-80">{item.badge}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Desktop Sticky Sidebar (matching De-echoi dashboard structure) */}
      <aside
        className={`${
          sidebarOpen ? 'w-64' : 'w-20'
        } bg-gradient-to-b from-[#1a1f2e] to-[#131821] border-r border-white/10 transition-all duration-300 sticky top-0 h-screen flex-col hidden md:flex z-30 flex-shrink-0`}
      >
        <div className="h-20 border-b border-white/10 flex items-center justify-center px-4">
          <div className="relative w-12 h-12">
            <Image src="/logo.png" alt="DEECHOI" fill className="object-contain" priority />
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon
            const isActive = activeTab === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? 'text-[#072d1d] font-black shadow-md'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
                style={isActive ? { backgroundColor: vendorSettings.accentColor } : undefined}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {sidebarOpen && <span className="truncate">{item.label}</span>}
                </span>
                {sidebarOpen && typeof item.badge === 'number' && (
                  <span className="text-[10px] font-black opacity-80">{item.badge}</span>
                )}
              </button>
            )
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 flex-shrink-0" />
            {sidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Sticky Header */}
        <header className="h-20 border-b border-white/10 bg-gradient-to-r from-[#1a1f2e] to-[#131821] sticky top-0 z-20 flex items-center justify-between px-4 md:px-8 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-2 rounded-lg text-[#EAA823] hover:bg-white/5 hidden md:block cursor-pointer"
              aria-label="Toggle Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="p-2 rounded-lg text-[#EAA823] hover:bg-white/5 md:hidden cursor-pointer"
              aria-label="Open Mobile Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <p
                className="text-sm sm:text-base font-black truncate"
                style={{ color: vendorSettings.accentColor }}
              >
                {vendorSettings.businessName}
              </p>
              <p className="text-[11px] text-gray-400 truncate">
                {vendorSettings.city}, {vendorSettings.state} • Status:{' '}
                <span className={isAdminApproved ? 'text-emerald-400 font-bold' : 'text-amber-300 font-bold'}>
                  {approvalStatusLabel.toUpperCase()}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            <button
              type="button"
              disabled={checkingApproval}
              onClick={() => syncFromDatabase(true)}
              className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-sky-300 flex items-center gap-1.5 cursor-pointer transition"
              title="Sync live state from database"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${checkingApproval ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Live Sync</span>
            </button>

            <button
              type="button"
              onClick={() =>
                persistVendorSettings({
                  ...vendorSettings,
                  onboardingCompleted: !vendorSettings.onboardingCompleted,
                })
              }
              className="px-3 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-amber-300 flex items-center gap-1.5 cursor-pointer transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {vendorSettings.onboardingCompleted ? 'Onboarding' : 'Dashboard'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleKitchenOnline}
              className={`px-3.5 py-2 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition ${
                stationActive
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-red-500/20 text-red-300'
              }`}
            >
              <Power className="w-3.5 h-3.5" />
              <span>{stationActive ? 'Kitchen ON' : 'Kitchen PAUSED'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('chat')}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 relative cursor-pointer"
              aria-label="Admin Messages"
            >
              <Bell className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Native Full-Height Workspace (no boxed card borders, no footer) */}
        <main className="flex-1 p-4 sm:p-8 space-y-8">
          {toastBanner && (
            <div className="py-3 px-4 bg-emerald-500/15 text-emerald-200 text-xs sm:text-sm font-bold flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                {toastBanner}
              </span>
              <button
                type="button"
                onClick={() => setToastBanner(null)}
                className="text-emerald-300 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Greeting Banner with Vendor Name & Waving Hand */}
          <section className="pb-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5">
              <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5 flex-wrap">
                <span>
                  {greeting}, {vendorDisplayName}
                </span>
                <span className="animate-vendor-wave text-2xl sm:text-3xl" role="img" aria-label="Waving hand">
                  👋
                </span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-400 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                  <MapPin className="w-3.5 h-3.5" />
                  {vendorSettings.city}, {vendorSettings.state}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#EAA823]" />
                  DB Status: <strong className="text-white uppercase">{approvalStatusLabel}</strong>
                </span>
                <span>•</span>
                <span>
                  Hours: <strong className="text-gray-200">{vendorSettings.openingTime}</strong> –{' '}
                  <strong className="text-gray-200">{vendorSettings.closingTime}</strong>
                </span>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
              <span
                className={`px-3 py-1.5 rounded-full ${
                  isAdminApproved
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}
              >
                {isAdminApproved ? 'Dashboard Unlocked by Admin' : `Awaiting Approval (${approvalStatusLabel})`}
              </span>
              <span className="text-gray-400">
                {selectedMenus.length} / {FULL_MENU_CATALOG.length} Menus Active
              </span>
            </div>
          </section>

          {/* ONBOARDING MODE */}
          {!vendorSettings.onboardingCompleted ? (
            <section className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-wider text-emerald-400">
                    Vendor Onboarding &amp; Storefront Menu Gatekeeper
                  </p>
                  <h2 className="text-xl sm:text-2xl font-black text-white mt-0.5">
                    Configure Your Menu, Colours &amp; Kitchen Hours
                  </h2>
                </div>

                <div className="flex items-center gap-2">
                  {[1, 2, 3].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setOnboardingStep(s as 1 | 2 | 3)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
                        onboardingStep === s
                          ? 'text-[#072d1d]'
                          : 'bg-white/5 text-gray-300 hover:bg-white/10'
                      }`}
                      style={
                        onboardingStep === s
                          ? { backgroundColor: vendorSettings.accentColor }
                          : undefined
                      }
                    >
                      Step {s}
                    </button>
                  ))}
                </div>
              </div>

              <WalkingAIGuide
                step={onboardingStep}
                totalSteps={3}
                onNext={() =>
                  setOnboardingStep((prev) => (prev < 3 ? ((prev + 1) as 1 | 2 | 3) : 3))
                }
                onPrev={() =>
                  setOnboardingStep((prev) => (prev > 1 ? ((prev - 1) as 1 | 2 | 3) : 1))
                }
              />

              {onboardingStep === 1 && (
                <div className="space-y-5">
                  <div className="py-4 border-b border-white/10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                        One-After-The-Other Menu Selector (
                        {(sequentialCursorIndex % Math.max(1, filteredMenuItems.length)) + 1} /{' '}
                        {filteredMenuItems.length || 1})
                      </span>
                      <h3 className="text-base sm:text-lg font-extrabold text-white">
                        {currentSequentialItem?.name}{' '}
                        <span className="text-amber-300 font-black">
                          — ₦{currentSequentialItem?.price.toLocaleString()}
                        </span>
                      </h3>
                      <p className="text-xs text-gray-400">
                        Category: <strong className="text-gray-200">{currentSequentialItem?.category}</strong> •{' '}
                        Source: <strong className="text-emerald-300">{currentSequentialItem?.source}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => handleSelectOneAfterAnother(true)}
                        className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#072d1d] text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <Check className="w-4 h-4" /> Include &amp; Next
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSelectOneAfterAnother(false)}
                        className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-gray-200 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                      >
                        Skip / Hide <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <select
                      value={sourceFilter}
                      onChange={(e) => {
                        setSourceFilter(e.target.value as any)
                        setCategoryFilter('ALL')
                        setSequentialCursorIndex(0)
                      }}
                      className="bg-white/5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                    >
                      <option value="ALL" className="bg-[#1a1f2e]">All Menus (Bayelsa + De-echoi Home)</option>
                      <option value="Beejay Bayelsa Menu" className="bg-[#1a1f2e]">Bayelsa Menu (With Prices)</option>
                      <option value="De-echoi Storefront Menu" className="bg-[#1a1f2e]">De-echoi Home Page Menu</option>
                    </select>

                    <select
                      value={categoryFilter}
                      onChange={(e) => {
                        setCategoryFilter(e.target.value)
                        setSequentialCursorIndex(0)
                      }}
                      className="bg-white/5 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white outline-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat} className="bg-[#1a1f2e]">
                          {cat === 'ALL' ? 'All Menu Categories' : cat}
                        </option>
                      ))}
                    </select>

                    <div className="relative">
                      <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={menuSearch}
                        onChange={(e) => setMenuSearch(e.target.value)}
                        placeholder="Filter dishes..."
                        className="w-full bg-white/5 rounded-xl pl-9 pr-3 py-2.5 text-xs text-white placeholder-gray-400 outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 divide-y sm:divide-y-0 divide-white/10 max-h-96 overflow-y-auto">
                    {filteredMenuItems.map((item) => {
                      const isSelected = vendorSettings.selectedMenuIds.includes(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => toggleMenuSelection(item.id)}
                          className="py-3 text-left flex items-center justify-between gap-3 cursor-pointer transition hover:opacity-90"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-white truncate">{item.name}</p>
                            <p className="text-[10px] text-gray-400 truncate">
                              {item.category} • {item.source}
                            </p>
                            <p className="text-xs font-black text-amber-300 mt-0.5">
                              ₦{item.price.toLocaleString()}{' '}
                              <span className="text-[10px] font-normal text-gray-400">(Fixed Price)</span>
                            </p>
                          </div>
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                              isSelected
                                ? 'bg-emerald-400 text-[#072d1d]'
                                : 'bg-white/10 text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <span className="text-xs text-emerald-300 font-bold">
                      Selected for Buyers: {vendorSettings.selectedMenuIds.length} items
                    </span>
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(2)}
                      className="px-5 py-2.5 rounded-xl text-xs font-black text-[#072d1d] flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: vendorSettings.accentColor }}
                    >
                      Continue to Colours &amp; Hours <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {onboardingStep === 2 && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <h3 className="text-sm font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
                      <Palette className="w-4 h-4" /> Brand Colour Preferences
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      {COLOR_PRESETS.map((preset) => {
                        const active =
                          vendorSettings.accentColor === preset.accent &&
                          vendorSettings.surfaceColor === preset.surface
                        return (
                          <button
                            key={preset.name}
                            type="button"
                            onClick={() =>
                              persistVendorSettings({
                                ...vendorSettings,
                                accentColor: preset.accent,
                                surfaceColor: preset.surface,
                                badgeColor: preset.badge,
                              })
                            }
                            className={`p-4 rounded-2xl text-left cursor-pointer transition ${
                              active ? 'ring-2 ring-amber-300' : 'hover:bg-white/5'
                            }`}
                            style={{ backgroundColor: preset.surface }}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              <span
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: preset.accent }}
                              />
                              <span
                                className="w-4 h-4 rounded-full"
                                style={{ backgroundColor: preset.badge }}
                              />
                            </div>
                            <p className="text-xs font-black text-white">{preset.name}</p>
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-300">Kitchen Start Time</label>
                      <input
                        type="time"
                        value={vendorSettings.openingTime}
                        onChange={(e) =>
                          persistVendorSettings({ ...vendorSettings, openingTime: e.target.value })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-300">Kitchen Close Time</label>
                      <input
                        type="time"
                        value={vendorSettings.closingTime}
                        onChange={(e) =>
                          persistVendorSettings({ ...vendorSettings, closingTime: e.target.value })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-300">Prep Time (Minutes)</label>
                      <input
                        type="number"
                        min={5}
                        max={120}
                        value={vendorSettings.prepTimeMinutes}
                        onChange={(e) =>
                          persistVendorSettings({
                            ...vendorSettings,
                            prepTimeMinutes: Number(e.target.value) || 25,
                          })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-gray-300">Delivery Radius (km)</label>
                      <input
                        type="number"
                        min={1}
                        max={60}
                        value={vendorSettings.deliveryRadiusKm}
                        onChange={(e) =>
                          persistVendorSettings({
                            ...vendorSettings,
                            deliveryRadiusKm: Number(e.target.value) || 15,
                          })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2.5 text-xs text-white outline-none"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(1)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back to Menus
                    </button>
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(3)}
                      className="px-5 py-2.5 rounded-xl text-xs font-black text-[#072d1d] flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: vendorSettings.accentColor }}
                    >
                      Review &amp; Launch <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}

              {onboardingStep === 3 && (
                <div className="space-y-5">
                  <div className="py-4 border-y border-white/10 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
                    <div>
                      <p className="text-gray-400 font-bold uppercase">Storefront Menus</p>
                      <p className="text-xl font-black text-emerald-400 mt-1">
                        {selectedMenus.length} Available
                      </p>
                      <p className="text-gray-400 mt-1">
                        {unselectedMenus.length} items hidden for shoppers
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-bold uppercase">Operating Hours</p>
                      <p className="text-xl font-black text-amber-300 mt-1">
                        {vendorSettings.openingTime} – {vendorSettings.closingTime}
                      </p>
                      <p className="text-gray-400 mt-1">
                        Prep: ~{vendorSettings.prepTimeMinutes} mins • Radius:{' '}
                        {vendorSettings.deliveryRadiusKm}km
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 font-bold uppercase">Pricing Policy</p>
                      <p className="text-xl font-black text-white mt-1 flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-amber-300" /> Locked Prices
                      </p>
                      <p className="text-gray-400 mt-1">
                        Menus visible; prices managed by HQ catalog
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setOnboardingStep(2)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back to Hours &amp; Colours
                    </button>
                    <button
                      type="button"
                      onClick={handleCompleteOnboarding}
                      className="px-6 py-3 rounded-xl text-xs sm:text-sm font-black text-[#072d1d] flex items-center gap-2 shadow-lg cursor-pointer"
                      style={{ backgroundColor: vendorSettings.accentColor }}
                    >
                      <CheckCircle2 className="w-4 h-4" /> Launch Partner Dashboard
                    </button>
                  </div>
                </div>
              )}
            </section>
          ) : (
            <>
              {/* TAB 1: FLOATING ANALYTICS & NATIVE METRICS STREAM */}
              {activeTab === 'overview' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 pb-6 border-b border-white/10">
                    <div>
                      <p className="text-gray-400 text-[11px] font-bold uppercase mb-1">
                        Station Orders
                      </p>
                      <p className="text-3xl font-black text-white">{stats.totalOrders}</p>
                      <span className="text-[11px] text-emerald-400 mt-1 block">
                        Region: {vendorSettings.state}
                      </span>
                    </div>

                    <div>
                      <p className="text-gray-400 text-[11px] font-bold uppercase mb-1">
                        Gross Menu Sales
                      </p>
                      <p
                        className="text-3xl font-black"
                        style={{ color: vendorSettings.accentColor }}
                      >
                        ₦{stats.grossRevenue.toLocaleString()}
                      </p>
                      <span className="text-[11px] text-gray-400 mt-1 block">
                        Live database total
                      </span>
                    </div>

                    <div>
                      <p className="text-gray-400 text-[11px] font-bold uppercase mb-1">
                        Net Earnings (70%)
                      </p>
                      <p className="text-3xl font-black text-emerald-400">
                        ₦{stats.netEarnings.toLocaleString()}
                      </p>
                      <span className="text-[11px] text-emerald-300 mt-1 block">
                        Available: ₦{availableBalance.toLocaleString()}
                      </span>
                    </div>

                    <div>
                      <p className="text-gray-400 text-[11px] font-bold uppercase mb-1">
                        Active Menus
                      </p>
                      <p className="text-3xl font-black text-white">{selectedMenus.length}</p>
                      <span className="text-[11px] text-amber-300 mt-1 block">
                        {unselectedMenus.length} hidden from buyers
                      </span>
                    </div>
                  </div>

                  {/* Floating Dynamic & Interactive Graph */}
                  <div className="pb-6 border-b border-white/10">
                    <FloatingInteractiveAnalyticsGraph
                      orders={orders}
                      accentColor={vendorSettings.accentColor}
                    />
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    <div className="lg:col-span-7 space-y-4">
                      <h3 className="text-base font-black text-white flex items-center gap-2">
                        <Package
                          className="w-5 h-5"
                          style={{ color: vendorSettings.accentColor }}
                        />
                        <span>Sales Velocity &amp; Dish Breakdown</span>
                      </h3>
                      {stats.topDishes.length === 0 ? (
                        <p className="text-xs text-gray-400 py-6">
                          No dish sales recorded yet in the database.
                        </p>
                      ) : (
                        <div className="divide-y divide-white/10">
                          {stats.topDishes.map((dish, i) => (
                            <div
                              key={i}
                              className="py-3.5 flex items-center justify-between gap-4"
                            >
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-white">
                                  {dish.name}
                                </p>
                                <span
                                  className="text-[11px]"
                                  style={{ color: vendorSettings.accentColor }}
                                >
                                  {dish.count} units sold
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm font-black text-emerald-400">
                                ₦{dish.revenue.toLocaleString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 space-y-4">
                      <h3 className="text-base font-black text-white flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5 text-emerald-400" />
                        <span>Recent Orders Stream</span>
                      </h3>
                      {orders.length === 0 ? (
                        <p className="text-xs text-gray-400 py-6">
                          No orders found for {vendorSettings.state} yet.
                        </p>
                      ) : (
                        <div className="divide-y divide-white/10 max-h-80 overflow-y-auto">
                          {orders.map((o) => (
                            <div key={o.id} className="py-3.5 space-y-1">
                              <div className="flex items-center justify-between">
                                <span className="text-xs sm:text-sm font-bold text-white">
                                  {o.customer_name}
                                </span>
                                <span
                                  className="text-xs sm:text-sm font-black"
                                  style={{ color: vendorSettings.accentColor }}
                                >
                                  ₦{Number(o.total_amount).toLocaleString()}
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-[11px] text-gray-400">
                                <span>{o.rider_name || 'Awaiting rider assignment'}</span>
                                <span className="text-emerald-300 uppercase font-bold">
                                  {o.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 2: STOREFRONT MENUS */}
              {activeTab === 'menus' && (
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                    <div>
                      <h3 className="text-lg font-black text-white">Storefront Menu Control</h3>
                      <p className="text-xs text-gray-400">
                        Toggle which menu items appear for buyers. Prices are locked and managed by HQ.
                      </p>
                    </div>
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                      <Lock className="w-3.5 h-3.5" /> Prices Locked by Admin
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 divide-y divide-white/10">
                    {FULL_MENU_CATALOG.map((item) => {
                      const activeInStore = vendorSettings.selectedMenuIds.includes(item.id)
                      return (
                        <div
                          key={item.id}
                          className="py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-white truncate">
                              {item.name}
                            </p>
                            <p className="text-[10px] text-gray-400 truncate">
                              {item.category} • {item.source}
                            </p>
                            <p className="text-xs font-black text-amber-300 mt-0.5 flex items-center gap-1">
                              ₦{item.price.toLocaleString()}
                              <Lock className="w-3 h-3 text-gray-400" />
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleMenuSelection(item.id)}
                            className={`px-3 py-1.5 rounded-full text-[11px] font-black cursor-pointer transition flex-shrink-0 ${
                              activeInStore
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : 'bg-white/10 text-gray-400'
                            }`}
                          >
                            {activeInStore ? 'Shown' : 'Hidden'}
                          </button>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* TAB 3: ORDERS & RIDERS */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-black text-white flex items-center gap-2 pb-3 border-b border-white/10">
                    <Truck className="w-5 h-5 text-emerald-400" />
                    <span>Manage Orders, Dispatch Riders &amp; Fulfill</span>
                  </h3>

                  {orders.length === 0 ? (
                    <p className="text-xs text-gray-400 py-8">
                      No orders in database for {vendorSettings.state}.
                    </p>
                  ) : (
                    <div className="divide-y divide-white/10">
                      {orders.map((order) => (
                        <div
                          key={order.id}
                          className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                        >
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-black text-amber-300">
                                #{String(order.id).slice(0, 8)}
                              </span>
                              <span className="text-sm font-extrabold text-white">
                                {order.customer_name}
                              </span>
                              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold uppercase">
                                {order.status}
                              </span>
                            </div>
                            <p className="text-xs text-gray-300">
                              {Array.isArray(order.items)
                                ? order.items
                                    .map(
                                      (i) =>
                                        `${i.name || i.product_name || 'Item'} (x${i.quantity || 1})`
                                    )
                                    .join(', ')
                                : 'Order items'}
                            </p>
                            <p className="text-xs font-black text-emerald-400">
                              Total: ₦{Number(order.total_amount).toLocaleString()}
                              {order.rider_name ? ` • Rider: ${order.rider_name}` : ''}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <select
                              value={selectedRiderByOrder[order.id] || ''}
                              onChange={(e) =>
                                setSelectedRiderByOrder((prev) => ({
                                  ...prev,
                                  [order.id]: e.target.value,
                                }))
                              }
                              className="bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none"
                            >
                              <option value="" className="bg-[#1a1f2e]">Select Rider...</option>
                              {AVAILABLE_RIDERS.map((r) => (
                                <option key={r.id} value={r.id} className="bg-[#1a1f2e]">
                                  {r.name} ({r.eta} • {r.rating})
                                </option>
                              ))}
                            </select>

                            <button
                              type="button"
                              onClick={() => handleOrderStatusUpdate(order.id, 'Preparing')}
                              className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-bold cursor-pointer"
                            >
                              Prepare
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOrderStatusUpdate(order.id, 'Out for Delivery')}
                              className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 text-xs font-bold cursor-pointer"
                            >
                              Dispatch
                            </button>

                            <button
                              type="button"
                              onClick={() => handleOrderStatusUpdate(order.id, 'Delivered')}
                              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#072d1d] text-xs font-black cursor-pointer"
                            >
                              Fulfilled
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: WITHDRAWALS */}
              {activeTab === 'withdrawals' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    onSubmit={handleWithdrawalSubmit}
                    className="lg:col-span-6 space-y-4 pb-6 lg:pb-0 lg:pr-6 lg:border-r border-white/10"
                  >
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <Wallet className="w-5 h-5 text-emerald-400" />
                      <span>Request Payout Withdrawal</span>
                    </h3>
                    <p className="text-xs text-emerald-300 font-bold">
                      Available Net Balance (70% cut): ₦{availableBalance.toLocaleString()}
                    </p>

                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Amount (₦)</label>
                      <input
                        type="number"
                        value={withdrawAmount}
                        onChange={(e) => setWithdrawAmount(e.target.value)}
                        placeholder="Enter amount"
                        className="w-full bg-white/5 rounded-xl px-3.5 py-2.5 text-sm text-white outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-gray-300 font-bold">Bank Name</label>
                        <input
                          type="text"
                          value={bankName}
                          onChange={(e) => setBankName(e.target.value)}
                          className="w-full bg-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-gray-300 font-bold">Account Number</label>
                        <input
                          type="text"
                          value={accountNumber}
                          onChange={(e) => setAccountNumber(e.target.value)}
                          placeholder="10-digit account number"
                          className="w-full bg-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl text-xs sm:text-sm font-black text-[#072d1d] cursor-pointer"
                      style={{ backgroundColor: vendorSettings.accentColor }}
                    >
                      Submit Withdrawal Request
                    </button>
                  </form>

                  <div className="lg:col-span-6 space-y-3">
                    <h3 className="text-base font-black text-white">Withdrawal History</h3>
                    {withdrawals.length === 0 ? (
                      <p className="text-xs text-gray-400 py-8">
                        No withdrawal requests submitted yet.
                      </p>
                    ) : (
                      <div className="divide-y divide-white/10">
                        {withdrawals.map((w) => (
                          <div
                            key={w.id}
                            className="py-3.5 flex items-center justify-between text-xs"
                          >
                            <div>
                              <p className="font-black text-white">
                                ₦{w.amount.toLocaleString()} • {w.bankName}
                              </p>
                              <p className="text-[10px] text-gray-400">
                                {w.id} • {w.accountNumber} • {w.createdAt}
                              </p>
                            </div>
                            <span className="text-amber-300 font-bold text-[11px] uppercase">
                              {w.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 5: UPLOAD NEW MENU */}
              {activeTab === 'upload-menu' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                  <form
                    onSubmit={handleNewMenuSubmit}
                    className="lg:col-span-6 space-y-4 pb-6 lg:pb-0 lg:pr-6 lg:border-r border-white/10"
                  >
                    <h3 className="text-lg font-black text-white flex items-center gap-2">
                      <PlusCircle className="w-5 h-5 text-amber-300" />
                      <span>Upload New Menu for Admin Approval</span>
                    </h3>

                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Dish / Menu Name</label>
                      <input
                        type="text"
                        value={newMenuName}
                        onChange={(e) => setNewMenuName(e.target.value)}
                        placeholder="Dish name"
                        className="w-full bg-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-xs text-gray-300 font-bold">Category</label>
                        <select
                          value={newMenuCategory}
                          onChange={(e) => setNewMenuCategory(e.target.value)}
                          className="w-full bg-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                        >
                          <option value="Meals" className="bg-[#1a1f2e]">Meals</option>
                          <option value="Soups with Garri" className="bg-[#1a1f2e]">Soups with Garri</option>
                          <option value="Pepper Soup" className="bg-[#1a1f2e]">Pepper Soup</option>
                          <option value="Rice (Single Portions)" className="bg-[#1a1f2e]">Rice (Single Portions)</option>
                          <option value="Snacks & Drinks" className="bg-[#1a1f2e]">Snacks &amp; Drinks</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-xs text-gray-300 font-bold">Proposed Price (₦)</label>
                        <input
                          type="number"
                          value={newMenuPrice}
                          onChange={(e) => setNewMenuPrice(e.target.value)}
                          placeholder="Price in NGN"
                          className="w-full bg-white/5 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Description / Notes</label>
                      <textarea
                        rows={3}
                        value={newMenuDesc}
                        onChange={(e) => setNewMenuDesc(e.target.value)}
                        placeholder="Ingredients or portion details..."
                        className="w-full bg-white/5 rounded-xl px-3.5 py-2 text-xs text-white outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 rounded-xl text-xs sm:text-sm font-black text-[#072d1d] cursor-pointer"
                      style={{ backgroundColor: vendorSettings.accentColor }}
                    >
                      Send Menu for Admin Approval
                    </button>
                  </form>

                  <div className="lg:col-span-6 space-y-3">
                    <h3 className="text-base font-black text-white">
                      Submitted Menus ({pendingSubmissions.length})
                    </h3>
                    {pendingSubmissions.length === 0 ? (
                      <p className="text-xs text-gray-400 py-8">No menu submissions yet.</p>
                    ) : (
                      <div className="divide-y divide-white/10">
                        {pendingSubmissions.map((sub) => (
                          <div key={sub.id} className="py-3.5 space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="font-black text-white">{sub.name}</span>
                              <span className="font-black text-amber-300">
                                ₦{sub.price.toLocaleString()}
                              </span>
                            </div>
                            <p className="text-[11px] text-gray-400">{sub.description}</p>
                            <div className="flex items-center justify-between text-[10px] pt-1">
                              <span className="text-gray-400">
                                {sub.category} • {sub.submittedAt}
                              </span>
                              <span className="text-amber-300 font-bold uppercase">
                                {sub.status}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 6: CHAT WITH ADMIN */}
              {activeTab === 'chat' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div>
                      <h3 className="text-base font-black text-white flex items-center gap-2">
                        <MessageSquare className="w-5 h-5 text-emerald-400" />
                        <span>Direct Chat with De-echoi Admin</span>
                      </h3>
                      <p className="text-xs text-gray-400">
                        Communicate with headquarters on menu approvals, orders, and payouts
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 max-h-80 overflow-y-auto py-2">
                    {chatMessages.length === 0 ? (
                      <p className="text-xs text-gray-400 py-6">No messages yet.</p>
                    ) : (
                      chatMessages.map((m) => (
                        <div
                          key={m.id}
                          className={`flex flex-col max-w-lg py-2.5 px-3.5 rounded-2xl text-xs ${
                            m.sender === 'vendor'
                              ? 'ml-auto bg-emerald-500/15 text-white'
                              : 'mr-auto bg-white/5 text-emerald-50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4 text-[10px] text-gray-400 mb-1">
                            <span className="font-bold text-amber-300">{m.senderName}</span>
                            <span>{m.timestamp}</span>
                          </div>
                          <p className="leading-relaxed">{m.text}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <form onSubmit={handleSendChat} className="flex items-center gap-2 pt-2 border-t border-white/10">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Write a message to De-echoi Admin..."
                      className="flex-1 bg-white/5 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-white outline-none"
                    />
                    <button
                      type="submit"
                      className="px-5 py-2.5 rounded-xl text-xs font-black text-[#072d1d] flex items-center gap-1.5 cursor-pointer"
                      style={{ backgroundColor: vendorSettings.accentColor }}
                    >
                      <Send className="w-4 h-4" /> Send
                    </button>
                  </form>
                </div>
              )}

              {/* TAB 7: HOURS & COLOURS */}
              {activeTab === 'settings' && (
                <div className="space-y-6">
                  <h3 className="text-lg font-black text-white flex items-center gap-2 pb-3 border-b border-white/10">
                    <Clock className="w-5 h-5 text-amber-300" />
                    <span>Kitchen Hours &amp; Colour Theme</span>
                  </h3>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Business Name</label>
                      <input
                        type="text"
                        value={vendorSettings.businessName}
                        onChange={(e) =>
                          persistVendorSettings({ ...vendorSettings, businessName: e.target.value })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Start Time</label>
                      <input
                        type="time"
                        value={vendorSettings.openingTime}
                        onChange={(e) =>
                          persistVendorSettings({ ...vendorSettings, openingTime: e.target.value })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Close Time</label>
                      <input
                        type="time"
                        value={vendorSettings.closingTime}
                        onChange={(e) =>
                          persistVendorSettings({ ...vendorSettings, closingTime: e.target.value })
                        }
                        className="w-full bg-white/5 rounded-xl px-3 py-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-300 font-bold">Accent Colour</label>
                      <input
                        type="color"
                        value={vendorSettings.accentColor}
                        onChange={(e) =>
                          persistVendorSettings({ ...vendorSettings, accentColor: e.target.value })
                        }
                        className="w-full h-9 bg-white/5 rounded-xl px-2 py-1 cursor-pointer outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}