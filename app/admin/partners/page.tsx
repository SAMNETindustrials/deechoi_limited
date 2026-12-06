'use client'

import React, { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle,
  KeyRound,
  Store,
  Search,
  Lock,
  Unlock,
  MessageSquare,
  SlidersHorizontal,
  RefreshCw,
  MapPin,
  Clock,
  Utensils,
  X,
  Eye,
  EyeOff,
  Copy,
  Mail,
} from 'lucide-react'

type AdminRole =
  | 'Super Admin'
  | 'Operations Manager'
  | 'Partner Coordinator'
  | 'Finance & Payouts'

type ApprovalStatus = 'pending' | 'approved' | 'suspended' | 'rejected'

interface PartnerRecord {
  id: string
  business_name: string
  contact_name: string
  email: string
  password?: string
  phone?: string
  city: string
  state: string
  status: ApprovalStatus
  dashboard_enabled: boolean
  kitchen_online: boolean
  opening_time?: string
  closing_time?: string
  selected_menu_count?: number
  created_at?: string
  approved_at?: string | null
  admin_notes?: string
}

interface RolePermissions {
  canApprovePartners: boolean
  canToggleDashboard: boolean
  canControlKitchen: boolean
  canManageMenus: boolean
  canMessageVendor: boolean
}

const ROLE_PERMISSIONS: Record<AdminRole, RolePermissions> = {
  'Super Admin': {
    canApprovePartners: true,
    canToggleDashboard: true,
    canControlKitchen: true,
    canManageMenus: true,
    canMessageVendor: true,
  },
  'Operations Manager': {
    canApprovePartners: true,
    canToggleDashboard: true,
    canControlKitchen: true,
    canManageMenus: true,
    canMessageVendor: true,
  },
  'Partner Coordinator': {
    canApprovePartners: true,
    canToggleDashboard: true,
    canControlKitchen: false,
    canManageMenus: true,
    canMessageVendor: true,
  },
  'Finance & Payouts': {
    canApprovePartners: false,
    canToggleDashboard: false,
    canControlKitchen: false,
    canManageMenus: false,
    canMessageVendor: true,
  },
}

const SEED_PARTNERS: PartnerRecord[] = [
  {
    id: 'part-bayelsa-01',
    business_name: "Beejay's Bayelsa Kitchen (De-echoi Partner)",
    contact_name: 'Beejay Ebi',
    email: 'beejay.bayelsa@deechoi.ng',
    password: '',
    phone: '+234 803 555 0192',
    city: 'Yenagoa',
    state: 'Bayelsa',
    status: 'pending',
    dashboard_enabled: false,
    kitchen_online: true,
    opening_time: '08:00',
    closing_time: '22:00',
    selected_menu_count: 18,
    created_at: new Date().toISOString(),
    approved_at: null,
    admin_notes: 'Awaiting final HQ approval to unlock Bayelsa vendor dashboard.',
  },
  {
    id: 'part-bayelsa-02',
    business_name: 'Kpansia Grill & Pot Hub',
    contact_name: 'Doubra Tari',
    email: 'kpansia.hub@deechoi.ng',
    password: '',
    phone: '+234 806 555 0144',
    city: 'Yenagoa',
    state: 'Bayelsa',
    status: 'approved',
    dashboard_enabled: true,
    kitchen_online: true,
    opening_time: '09:00',
    closing_time: '21:30',
    selected_menu_count: 24,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    approved_at: new Date(Date.now() - 43200000).toISOString(),
    admin_notes: 'Verified Bayelsa partner.',
  },
]

export default function AdminPartnersPage() {
  const supabase = createClient()

  const [currentRole, setCurrentRole] = useState<AdminRole>('Super Admin')
  const [partners, setPartners] = useState<PartnerRecord[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [searchQuery, setSearchQuery] = useState<string>('')
  const [statusFilter, setStatusFilter] = useState<'all' | ApprovalStatus>('all')
  const [selectedPartner, setSelectedPartner] = useState<PartnerRecord | null>(null)
  const [directMessage, setDirectMessage] = useState<string>('')
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({})
  const [banner, setBanner] = useState<{ type: 'success' | 'warn'; text: string } | null>(null)

  const permissions = ROLE_PERMISSIONS[currentRole]

  const notify = (text: string, type: 'success' | 'warn' = 'success') => {
    setBanner({ type, text })
    setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev))
    }, 4000)
  }

  const togglePasswordVisibility = (partnerId: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [partnerId]: !prev[partnerId],
    }))
  }

  const copyToClipboard = async (value: string, label: string) => {
    if (!value) {
      notify(`No ${label} recorded for this vendor.`, 'warn')
      return
    }
    try {
      await navigator.clipboard.writeText(value)
      notify(`Copied ${label} to clipboard.`)
    } catch {
      notify(`Could not copy ${label}.`, 'warn')
    }
  }

  const syncApprovalBridge = (list: PartnerRecord[]) => {
    try {
      const approvalMap: Record<
        string,
        {
          status: ApprovalStatus
          dashboard_enabled: boolean
          kitchen_online: boolean
          approved_at: string | null
          role_approved_by: AdminRole
        }
      > = {}

      list.forEach((p) => {
        const isApproved = p.status === 'approved'
        approvalMap[p.email.toLowerCase()] = {
          status: p.status,
          dashboard_enabled: isApproved ? p.dashboard_enabled : false,
          kitchen_online: isApproved ? p.kitchen_online : false,
          approved_at: p.approved_at || null,
          role_approved_by: currentRole,
        }
        approvalMap[p.id] = {
          status: p.status,
          dashboard_enabled: isApproved ? p.dashboard_enabled : false,
          kitchen_online: isApproved ? p.kitchen_online : false,
          approved_at: p.approved_at || null,
          role_approved_by: currentRole,
        }
      })

      localStorage.setItem('deechoi_partner_approvals', JSON.stringify(approvalMap))
      localStorage.setItem('deechoi_admin_partners_cache', JSON.stringify(list))
      window.dispatchEvent(new Event('deechoi_partner_approval_updated'))
    } catch (err) {
      console.error('Error syncing partner approval bridge:', err)
    }
  }

  const loadPartners = async () => {
    try {
      setLoading(true)
      const { data, error } = await supabase
        .from('partners')
        .select('*')
        .order('created_at', { ascending: false })

      if (!error && data && data.length > 0) {
        const normalized: PartnerRecord[] = data.map((row: any) => {
          const normalizedStatus: ApprovalStatus =
            row.status === 'approved' || row.is_approved === true
              ? 'approved'
              : row.status === 'suspended'
              ? 'suspended'
              : row.status === 'rejected'
              ? 'rejected'
              : 'pending'

          return {
            id: String(row.id),
            business_name: row.business_name || 'De-echoi Partner Kitchen',
            contact_name: row.contact_name || row.owner_name || 'Partner Owner',
            email: row.email || '',
            password:
              row.portal_password ||
              row.password ||
              row.registered_password ||
              '',
            phone: row.phone || '',
            city: row.city || 'Yenagoa',
            state: row.state || 'Bayelsa',
            status: normalizedStatus,
            dashboard_enabled:
              normalizedStatus === 'approved'
                ? row.dashboard_enabled ?? true
                : false,
            kitchen_online: row.kitchen_online ?? true,
            opening_time: row.opening_time || '08:00',
            closing_time: row.closing_time || '22:00',
            selected_menu_count: row.selected_menu_count ?? 12,
            created_at: row.created_at,
            approved_at: row.approved_at || null,
            admin_notes: row.admin_notes || '',
          }
        })
        setPartners(normalized)
        syncApprovalBridge(normalized)
        return
      }

      const cached = localStorage.getItem('deechoi_admin_partners_cache')
      if (cached) {
        const parsed = JSON.parse(cached)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPartners(parsed)
          syncApprovalBridge(parsed)
          return
        }
      }

      setPartners(SEED_PARTNERS)
      syncApprovalBridge(SEED_PARTNERS)
    } catch (err) {
      console.error('Failed to load partners:', err)
      setPartners(SEED_PARTNERS)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPartners()
  }, [])

  const persistPartnerToDb = async (partner: PartnerRecord) => {
    const isApproved = partner.status === 'approved'
    const payload = {
      status: partner.status,
      is_approved: isApproved,
      dashboard_enabled: isApproved ? partner.dashboard_enabled : false,
      kitchen_online: partner.kitchen_online,
      approved_at: partner.approved_at,
      admin_notes: partner.admin_notes || '',
    }

    try {
      const { error } = await supabase
        .from('partners')
        .update(payload)
        .eq('id', partner.id)

      if (error && partner.email) {
        await supabase.from('partners').update(payload).eq('email', partner.email)
      }
    } catch (err) {
      console.warn('Supabase partners update fallback to local bridge:', err)
    }
  }

  const handleApprovePartner = async (partner: PartnerRecord) => {
    if (!permissions.canApprovePartners) {
      notify(`${currentRole} does not have permission to approve partner accounts.`, 'warn')
      return
    }

    const approvedAt = new Date().toISOString()
    const updatedPartner: PartnerRecord = {
      ...partner,
      status: 'approved',
      dashboard_enabled: true,
      kitchen_online: true,
      approved_at: approvedAt,
      admin_notes: `Approved as "approved" by ${currentRole}; vendor dashboard automatically activated.`,
    }

    const nextList = partners.map((p) => (p.id === partner.id ? updatedPartner : p))
    setPartners(nextList)
    if (selectedPartner?.id === partner.id) setSelectedPartner(updatedPartner)
    syncApprovalBridge(nextList)
    await persistPartnerToDb(updatedPartner)

    notify(
      `${partner.business_name} is now APPROVED in database and their vendor dashboard is automatically activated!`
    )
  }

  const handleToggleDashboardAccess = async (partner: PartnerRecord) => {
    if (!permissions.canToggleDashboard) {
      notify(`${currentRole} cannot toggle vendor dashboard access.`, 'warn')
      return
    }

    if (partner.status !== 'approved' && !partner.dashboard_enabled) {
      await handleApprovePartner(partner)
      return
    }

    const nextEnabled = !partner.dashboard_enabled
    const updatedPartner: PartnerRecord = {
      ...partner,
      dashboard_enabled: nextEnabled,
      status: nextEnabled ? 'approved' : partner.status,
      approved_at: nextEnabled ? partner.approved_at || new Date().toISOString() : partner.approved_at,
    }

    const nextList = partners.map((p) => (p.id === partner.id ? updatedPartner : p))
    setPartners(nextList)
    if (selectedPartner?.id === partner.id) setSelectedPartner(updatedPartner)
    syncApprovalBridge(nextList)
    await persistPartnerToDb(updatedPartner)

    notify(
      `${partner.business_name} dashboard access ${nextEnabled ? 'ENABLED' : 'LOCKED'}.`
    )
  }

  const handleToggleKitchen = async (partner: PartnerRecord) => {
    if (!permissions.canControlKitchen) {
      notify(`${currentRole} does not have permission to control vendor kitchens.`, 'warn')
      return
    }

    const nextKitchen = !partner.kitchen_online
    const updatedPartner: PartnerRecord = {
      ...partner,
      kitchen_online: nextKitchen,
    }

    const nextList = partners.map((p) => (p.id === partner.id ? updatedPartner : p))
    setPartners(nextList)
    if (selectedPartner?.id === partner.id) setSelectedPartner(updatedPartner)
    syncApprovalBridge(nextList)
    await persistPartnerToDb(updatedPartner)

    notify(`${partner.business_name} kitchen set to ${nextKitchen ? 'ONLINE' : 'PAUSED'}.`)
  }

  const handleSuspendOrReject = async (
    partner: PartnerRecord,
    targetStatus: 'suspended' | 'rejected'
  ) => {
    if (!permissions.canApprovePartners) {
      notify(`${currentRole} cannot change partner approval status.`, 'warn')
      return
    }

    const updatedPartner: PartnerRecord = {
      ...partner,
      status: targetStatus,
      dashboard_enabled: false,
      kitchen_online: false,
      admin_notes: `Marked as ${targetStatus} by ${currentRole}; dashboard access revoked.`,
    }

    const nextList = partners.map((p) => (p.id === partner.id ? updatedPartner : p))
    setPartners(nextList)
    if (selectedPartner?.id === partner.id) setSelectedPartner(updatedPartner)
    syncApprovalBridge(nextList)
    await persistPartnerToDb(updatedPartner)

    notify(`${partner.business_name} marked as ${targetStatus.toUpperCase()}.`, 'warn')
  }

  const handleResetBayelsaMenuGate = (partner: PartnerRecord) => {
    if (!permissions.canManageMenus) {
      notify(`${currentRole} cannot reset vendor menu onboarding.`, 'warn')
      return
    }

    try {
      const raw = localStorage.getItem('deechoi_bayelsa_vendor_settings')
      if (raw) {
        const parsed = JSON.parse(raw)
        parsed.onboardingCompleted = false
        localStorage.setItem('deechoi_bayelsa_vendor_settings', JSON.stringify(parsed))
        window.dispatchEvent(new Event('deechoi_bayelsa_menu_updated'))
      }
      notify(
        `Re-opened Bayelsa menu onboarding for ${partner.business_name} so they can re-select items.`
      )
    } catch (err) {
      console.error(err)
    }
  }

  const handleSendAdminNote = (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedPartner || !directMessage.trim()) return
    if (!permissions.canMessageVendor) {
      notify(`${currentRole} cannot send direct vendor messages.`, 'warn')
      return
    }

    const updatedPartner: PartnerRecord = {
      ...selectedPartner,
      admin_notes: directMessage.trim(),
    }

    const nextList = partners.map((p) => (p.id === selectedPartner.id ? updatedPartner : p))
    setPartners(nextList)
    setSelectedPartner(updatedPartner)
    syncApprovalBridge(nextList)
    setDirectMessage('')
    notify(`Sent message from ${currentRole} to ${selectedPartner.business_name}.`)
  }

  const filteredPartners = useMemo(() => {
    return partners.filter((p) => {
      const matchesStatus = statusFilter === 'all' || p.status === statusFilter
      const q = searchQuery.trim().toLowerCase()
      const matchesQuery =
        !q ||
        p.business_name.toLowerCase().includes(q) ||
        p.contact_name.toLowerCase().includes(q) ||
        p.email.toLowerCase().includes(q) ||
        p.state.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q)
      return matchesStatus && matchesQuery
    })
  }, [partners, statusFilter, searchQuery])

  const counts = useMemo(() => {
    return {
      total: partners.length,
      approved: partners.filter((p) => p.status === 'approved').length,
      pending: partners.filter((p) => p.status === 'pending').length,
      activeDashboards: partners.filter((p) => p.status === 'approved' && p.dashboard_enabled)
        .length,
    }
  }, [partners])

  return (
    <div className="min-h-screen bg-[#0F1419] text-white p-4 sm:p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        {banner && (
          <div
            className={`px-4 py-3 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between shadow-lg ${
              banner.type === 'success'
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-amber-500/20 border-amber-400/50 text-amber-200'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-white/70 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Header, Return Arrow & Role Access Switcher */}
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <Link
              href="/admin/dashboard"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#1a1f2e] hover:bg-[#EAA823] text-[#EAA823] hover:text-[#072d1d] border border-[#EAA823]/40 text-xs font-black transition cursor-pointer w-fit"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to Dashboard</span>
            </Link>

            <h1 className="text-2xl sm:text-3xl font-black text-[#EAA823] flex items-center gap-2.5">
              <ShieldCheck className="w-7 h-7" />
              <span>De-echoi Admin — Partners &amp; Dashboard Control</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-400">
              Approving a partner marks their account as <strong className="text-emerald-400">approved</strong> in the database and automatically activates their vendor dashboard.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 bg-[#1a1f2e] border border-[#EAA823]/40 rounded-xl px-3 py-2">
              <KeyRound className="w-4 h-4 text-[#EAA823]" />
              <span className="text-[11px] font-bold text-gray-400">Active Role:</span>
              <select
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value as AdminRole)}
                className="bg-transparent text-xs font-black text-white outline-none cursor-pointer"
              >
                <option value="Super Admin" className="bg-[#1a1f2e]">Super Admin</option>
                <option value="Operations Manager" className="bg-[#1a1f2e]">Operations Manager</option>
                <option value="Partner Coordinator" className="bg-[#1a1f2e]">Partner Coordinator</option>
                <option value="Finance & Payouts" className="bg-[#1a1f2e]">Finance &amp; Payouts</option>
              </select>
            </div>

            <button
              type="button"
              onClick={loadPartners}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </div>
        </header>

        {/* Role Permission Matrix Strip */}
        <section className="bg-[#1a1f2e] border border-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
          <span className="font-black text-[#EAA823] flex items-center gap-1.5">
            <SlidersHorizontal className="w-4 h-4" />
            {currentRole} Permissions:
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: 'Approve Accounts', allowed: permissions.canApprovePartners },
              { label: 'Toggle Dashboard Access', allowed: permissions.canToggleDashboard },
              { label: 'Control Kitchens', allowed: permissions.canControlKitchen },
              { label: 'Manage Menus', allowed: permissions.canManageMenus },
              { label: 'Message Vendors', allowed: permissions.canMessageVendor },
            ].map((perm) => (
              <span
                key={perm.label}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1 ${
                  perm.allowed
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-white/5 text-gray-500 border border-white/10'
                }`}
              >
                {perm.allowed ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
                {perm.label}
              </span>
            ))}
          </div>
        </section>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#1a1f2e] p-5 rounded-3xl border border-white/10">
            <p className="text-[11px] font-bold uppercase text-gray-400">Total Partners</p>
            <p className="text-3xl font-black text-white mt-1">{counts.total}</p>
          </div>
          <div className="bg-[#1a1f2e] p-5 rounded-3xl border border-emerald-500/20">
            <p className="text-[11px] font-bold uppercase text-gray-400">DB Approved</p>
            <p className="text-3xl font-black text-emerald-400 mt-1">{counts.approved}</p>
          </div>
          <div className="bg-[#1a1f2e] p-5 rounded-3xl border border-amber-500/20">
            <p className="text-[11px] font-bold uppercase text-gray-400">Pending Approval</p>
            <p className="text-3xl font-black text-[#EAA823] mt-1">{counts.pending}</p>
          </div>
          <div className="bg-[#1a1f2e] p-5 rounded-3xl border border-sky-500/20">
            <p className="text-[11px] font-bold uppercase text-gray-400">Active Dashboards</p>
            <p className="text-3xl font-black text-sky-400 mt-1">{counts.activeDashboards}</p>
          </div>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search partner name, email, Bayelsa, city..."
              className="w-full bg-[#1a1f2e] border border-white/15 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-gray-400 outline-none"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto">
            {(['all', 'pending', 'approved', 'suspended', 'rejected'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black capitalize cursor-pointer transition ${
                  statusFilter === st
                    ? 'bg-[#EAA823] text-[#072d1d]'
                    : 'bg-[#1a1f2e] text-gray-300 hover:bg-white/10 border border-white/10'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        {/* Partners List */}
        {loading ? (
          <div className="py-16 text-center text-amber-300 font-bold">
            Loading partner accounts...
          </div>
        ) : (
          <div className="space-y-4">
            {filteredPartners.map((partner) => {
              const isApproved = partner.status === 'approved'
              const dashboardLive = isApproved && partner.dashboard_enabled
              const passwordVisible = Boolean(visiblePasswords[partner.id])

              return (
                <div
                  key={partner.id}
                  className="bg-[#1a1f2e] border border-white/10 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-black text-white flex items-center gap-2">
                          <Store className="w-5 h-5 text-[#EAA823]" />
                          {partner.business_name}
                        </h3>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black uppercase ${
                            isApproved
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                              : partner.status === 'pending'
                              ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
                              : 'bg-red-500/20 text-red-300 border border-red-400/40'
                          }`}
                        >
                          DB Status: {partner.status}
                        </span>

                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                            dashboardLive
                              ? 'bg-sky-500/20 text-sky-300 border border-sky-400/40'
                              : 'bg-white/10 text-gray-400 border border-white/10'
                          }`}
                        >
                          Dashboard: {dashboardLive ? 'ACTIVE FOR VENDOR' : 'LOCKED'}
                        </span>
                      </div>

                      {/* Registered Email & Password Box */}
                      <div className="flex flex-wrap items-center gap-3 bg-black/30 border border-white/10 rounded-2xl px-3.5 py-2 text-xs">
                        <span className="inline-flex items-center gap-1.5 text-gray-300">
                          <Mail className="w-3.5 h-3.5 text-[#EAA823]" />
                          <strong className="text-gray-400">Email:</strong>
                          <span className="font-mono text-white">{partner.email || '—'}</span>
                          <button
                            type="button"
                            onClick={() => copyToClipboard(partner.email, 'email')}
                            className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                            title="Copy registered email"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </span>

                        <span className="text-white/15">|</span>

                        <span className="inline-flex items-center gap-1.5 text-gray-300">
                          <KeyRound className="w-3.5 h-3.5 text-emerald-400" />
                          <strong className="text-gray-400">Password:</strong>
                          <span className="font-mono text-emerald-300">
                            {partner.password
                              ? passwordVisible
                                ? partner.password
                                : '••••••••••••'
                              : 'Not stored on record'}
                          </span>
                          {partner.password && (
                            <>
                              <button
                                type="button"
                                onClick={() => togglePasswordVisibility(partner.id)}
                                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                                title={passwordVisible ? 'Hide password' : 'Show password'}
                              >
                                {passwordVisible ? (
                                  <EyeOff className="w-3.5 h-3.5" />
                                ) : (
                                  <Eye className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => copyToClipboard(partner.password || '', 'password')}
                                className="p-1 rounded hover:bg-white/10 text-gray-400 hover:text-white cursor-pointer"
                                title="Copy registered password"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </>
                          )}
                        </span>
                      </div>

                      <p className="text-xs text-gray-400 flex flex-wrap items-center gap-3">
                        <span>Owner: <strong className="text-gray-200">{partner.contact_name}</strong></span>
                        <span>•</span>
                        <span>{partner.phone || 'No phone'}</span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                          <MapPin className="w-3.5 h-3.5" />
                          {partner.city}, {partner.state}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-300" />
                          {partner.opening_time || '08:00'} – {partner.closing_time || '22:00'}
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Utensils className="w-3.5 h-3.5 text-amber-300" />
                          {partner.selected_menu_count ?? 12} Bayelsa Menus Selected
                        </span>
                      </p>
                    </div>

                    {/* Action Controls */}
                    <div className="flex flex-wrap items-center gap-2">
                      {!isApproved && (
                        <button
                          type="button"
                          disabled={!permissions.canApprovePartners}
                          onClick={() => handleApprovePartner(partner)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-[#072d1d] text-xs font-black flex items-center gap-1.5 cursor-pointer transition"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          Approve &amp; Activate Dashboard
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={!permissions.canToggleDashboard}
                        onClick={() => handleToggleDashboardAccess(partner)}
                        className="px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 disabled:opacity-40 text-sky-200 border border-sky-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                      >
                        {dashboardLive ? (
                          <>
                            <Lock className="w-3.5 h-3.5" /> Lock Dashboard
                          </>
                        ) : (
                          <>
                            <Unlock className="w-3.5 h-3.5" /> Enable Dashboard
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={!permissions.canControlKitchen}
                        onClick={() => handleToggleKitchen(partner)}
                        className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 text-amber-200 border border-amber-400/30 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                      >
                        {partner.kitchen_online ? (
                          <>
                            <PauseCircle className="w-3.5 h-3.5" /> Pause Kitchen
                          </>
                        ) : (
                          <>
                            <PlayCircle className="w-3.5 h-3.5" /> Resume Kitchen
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={!permissions.canManageMenus}
                        onClick={() => handleResetBayelsaMenuGate(partner)}
                        className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 disabled:opacity-40 text-gray-200 border border-white/15 text-xs font-bold cursor-pointer transition"
                      >
                        Re-open Menu Setup
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPartner(partner)
                          setDirectMessage(partner.admin_notes || '')
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#EAA823]/20 hover:bg-[#EAA823]/30 text-[#EAA823] border border-[#EAA823]/40 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <MessageSquare className="w-3.5 h-3.5" /> Control &amp; Note
                      </button>

                      {isApproved && (
                        <button
                          type="button"
                          disabled={!permissions.canApprovePartners}
                          onClick={() => handleSuspendOrReject(partner, 'suspended')}
                          className="px-3 py-2 rounded-xl bg-red-500/15 hover:bg-red-500/25 disabled:opacity-40 text-red-300 border border-red-400/30 text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Suspend
                        </button>
                      )}
                    </div>
                  </div>

                  {partner.admin_notes && (
                    <p className="text-xs text-gray-300 bg-black/30 px-3.5 py-2 rounded-xl border border-white/5">
                      <strong className="text-[#EAA823]">Admin Note:</strong> {partner.admin_notes}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        )}

        {/* Drawer / Modal for Direct Vendor Control & Notes */}
        {selectedPartner && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-lg rounded-3xl bg-[#1a1f2e] border border-[#EAA823]/40 p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <h3 className="text-base font-black text-[#EAA823]">
                    {selectedPartner.business_name}
                  </h3>
                  <p className="text-xs text-gray-400">
                    Role: {currentRole} • Status: {selectedPartner.status}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPartner(null)}
                  className="p-1.5 rounded-lg bg-white/10 text-gray-300 hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-black/35 border border-white/10 rounded-2xl p-3.5 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Registered Email:</span>
                  <span className="font-mono font-bold text-white">{selectedPartner.email || '—'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-400">Registered Password:</span>
                  <span className="font-mono font-bold text-emerald-300">
                    {selectedPartner.password || 'Not stored on record'}
                  </span>
                </div>
              </div>

              <form onSubmit={handleSendAdminNote} className="space-y-3">
                <label className="text-xs font-bold text-gray-300 block">
                  Send Admin Instruction / Approval Note to Vendor
                </label>
                <textarea
                  rows={3}
                  value={directMessage}
                  onChange={(e) => setDirectMessage(e.target.value)}
                  placeholder="Write an instruction for the vendor's dashboard..."
                  className="w-full bg-black/40 border border-white/15 rounded-xl p-3 text-xs text-white"
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPartner(null)}
                    className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-gray-300 cursor-pointer"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#EAA823] text-[#072d1d] text-xs font-black cursor-pointer"
                  >
                    Save &amp; Send Note
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}