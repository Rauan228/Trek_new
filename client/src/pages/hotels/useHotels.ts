import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { hotelsApi } from '../../api/client'
import {
  bestOptionId,
  emptyOptionForm,
  emptyPlanForm,
  sortOptions,
  type HotelMember,
  type HotelOption,
  type HotelPlan,
} from './hotelsModel'

export function useHotels() {
  const navigate = useNavigate()
  const params = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const planId = params.id ? Number(params.id) : null

  const [plans, setPlans] = useState<HotelPlan[]>([])
  const [plan, setPlan] = useState<HotelPlan | null>(null)
  const [options, setOptions] = useState<HotelOption[]>([])
  const [members, setMembers] = useState<HotelMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sortMode, setSortMode] = useState<'score' | 'price' | 'name' | 'status'>('score')
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards')

  const [showPlanModal, setShowPlanModal] = useState(false)
  const [showOptionModal, setShowOptionModal] = useState(false)
  const [showMembersModal, setShowMembersModal] = useState(false)
  const [editingOption, setEditingOption] = useState<HotelOption | null>(null)
  const [planForm, setPlanForm] = useState(emptyPlanForm())
  const [optionForm, setOptionForm] = useState(emptyOptionForm())
  const [saving, setSaving] = useState(false)
  const [memberQuery, setMemberQuery] = useState('')
  const [userResults, setUserResults] = useState<Array<{ id: number; username: string; email: string }>>([])

  const loadPlans = useCallback(async () => {
    const data = await hotelsApi.listPlans()
    setPlans(data.plans || [])
  }, [])

  const loadPlanDetail = useCallback(async (id: number) => {
    const [p, o, m] = await Promise.all([
      hotelsApi.getPlan(id),
      hotelsApi.listOptions(id),
      hotelsApi.listMembers(id),
    ])
    setPlan(p.plan)
    setOptions(o.options || [])
    setMembers(m.members || [])
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      if (planId) {
        await loadPlanDetail(planId)
      } else {
        setPlan(null)
        setOptions([])
        setMembers([])
        await loadPlans()
      }
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { error?: string } }; message?: string })?.response?.data?.error
        || (e as Error)?.message
        || 'Ошибка загрузки'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [planId, loadPlanDetail, loadPlans])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    if (searchParams.get('create') === '1' && !planId) {
      setPlanForm(emptyPlanForm())
      setShowPlanModal(true)
      setSearchParams({}, { replace: true })
    }
    if (searchParams.get('create') === 'hotel' && planId) {
      setEditingOption(null)
      setOptionForm(emptyOptionForm(plan))
      setShowOptionModal(true)
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, planId, plan, setSearchParams])

  const sortedOptions = useMemo(() => sortOptions(options, sortMode), [options, sortMode])
  const winnerId = useMemo(() => bestOptionId(options), [options])
  const canEdit = !!(plan && (plan.is_owner || plan.role === 'owner' || plan.role === 'editor'))

  const openCreatePlan = () => {
    setPlanForm(emptyPlanForm())
    setShowPlanModal(true)
  }

  const openEditPlan = () => {
    if (!plan) return
    setPlanForm({
      title: plan.title,
      destination: plan.destination || '',
      check_in: plan.check_in || '',
      check_out: plan.check_out || '',
      guests: plan.guests,
      rooms: plan.rooms,
      budget_max: plan.budget_max != null ? String(plan.budget_max) : '',
      currency: plan.currency || 'USD',
      notes: plan.notes || '',
    })
    setShowPlanModal(true)
  }

  const savePlan = async () => {
    if (!planForm.title.trim()) {
      setError('Укажите название плана')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload = {
        title: planForm.title.trim(),
        destination: planForm.destination.trim() || null,
        check_in: planForm.check_in || null,
        check_out: planForm.check_out || null,
        guests: Number(planForm.guests) || 2,
        rooms: Number(planForm.rooms) || 1,
        budget_max: planForm.budget_max === '' ? null : Number(planForm.budget_max),
        currency: planForm.currency || 'USD',
        notes: planForm.notes.trim() || null,
      }
      if (planId && plan) {
        await hotelsApi.updatePlan(planId, payload)
        await loadPlanDetail(planId)
      } else {
        const res = await hotelsApi.createPlan(payload)
        setShowPlanModal(false)
        navigate(`/hotels/${res.plan.id}`)
        return
      }
      setShowPlanModal(false)
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось сохранить')
    } finally {
      setSaving(false)
    }
  }

  const deletePlan = async () => {
    if (!planId || !plan) return
    if (!window.confirm(`Удалить план «${plan.title}»?`)) return
    setSaving(true)
    try {
      await hotelsApi.deletePlan(planId)
      navigate('/hotels')
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось удалить')
    } finally {
      setSaving(false)
    }
  }

  const openCreateOption = () => {
    setEditingOption(null)
    setOptionForm(emptyOptionForm(plan))
    setShowOptionModal(true)
  }

  const openEditOption = (opt: HotelOption) => {
    setEditingOption(opt)
    setOptionForm({
      name: opt.name,
      city: opt.city || '',
      address: opt.address || '',
      stars: opt.stars != null ? String(opt.stars) : '',
      rating: opt.rating != null ? String(opt.rating) : '',
      price_per_night: opt.price_per_night != null ? String(opt.price_per_night) : '',
      total_price: opt.total_price != null ? String(opt.total_price) : '',
      currency: opt.currency || 'USD',
      nights: opt.nights != null ? String(opt.nights) : '',
      check_in: opt.check_in || '',
      check_out: opt.check_out || '',
      booking_url: opt.booking_url || '',
      amenities: opt.amenities || '',
      pros: opt.pros || '',
      cons: opt.cons || '',
      notes: opt.notes || '',
      score: opt.score != null ? String(opt.score) : '',
      status: opt.status,
      source: opt.source || '',
      distance_center_km: opt.distance_center_km != null ? String(opt.distance_center_km) : '',
      breakfast_included: !!opt.breakfast_included,
      free_cancellation: !!opt.free_cancellation,
    })
    setShowOptionModal(true)
  }

  const saveOption = async () => {
    if (!planId) return
    if (!optionForm.name.trim()) {
      setError('Укажите название отеля')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const payload: Record<string, unknown> = {
        name: optionForm.name.trim(),
        city: optionForm.city.trim() || null,
        address: optionForm.address.trim() || null,
        stars: optionForm.stars === '' ? null : Number(optionForm.stars),
        rating: optionForm.rating === '' ? null : Number(optionForm.rating),
        price_per_night: optionForm.price_per_night === '' ? null : Number(optionForm.price_per_night),
        total_price: optionForm.total_price === '' ? null : Number(optionForm.total_price),
        currency: optionForm.currency || 'USD',
        nights: optionForm.nights === '' ? null : Number(optionForm.nights),
        check_in: optionForm.check_in || null,
        check_out: optionForm.check_out || null,
        booking_url: optionForm.booking_url.trim() || null,
        amenities: optionForm.amenities.trim() || null,
        pros: optionForm.pros.trim() || null,
        cons: optionForm.cons.trim() || null,
        notes: optionForm.notes.trim() || null,
        score: optionForm.score === '' ? null : Number(optionForm.score),
        status: optionForm.status,
        source: optionForm.source.trim() || null,
        distance_center_km: optionForm.distance_center_km === '' ? null : Number(optionForm.distance_center_km),
        breakfast_included: optionForm.breakfast_included,
        free_cancellation: optionForm.free_cancellation,
      }
      if (editingOption) {
        await hotelsApi.updateOption(editingOption.id, payload)
      } else {
        await hotelsApi.createOption(planId, payload)
      }
      setShowOptionModal(false)
      setEditingOption(null)
      await loadPlanDetail(planId)
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось сохранить отель')
    } finally {
      setSaving(false)
    }
  }

  const deleteOption = async (opt: HotelOption) => {
    if (!window.confirm(`Удалить «${opt.name}»?`)) return
    try {
      await hotelsApi.deleteOption(opt.id)
      if (planId) await loadPlanDetail(planId)
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось удалить')
    }
  }

  const setOptionStatus = async (opt: HotelOption, status: HotelOption['status']) => {
    try {
      await hotelsApi.updateOption(opt.id, { status })
      if (status === 'booked' && planId) {
        await hotelsApi.updatePlan(planId, { status: 'decided' })
      }
      if (planId) await loadPlanDetail(planId)
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось обновить статус')
    }
  }

  const vote = async (opt: HotelOption, score: number) => {
    try {
      await hotelsApi.vote(opt.id, { score })
      if (planId) await loadPlanDetail(planId)
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось проголосовать')
    }
  }

  const searchUsers = async (q: string) => {
    setMemberQuery(q)
    if (q.trim().length < 2) {
      setUserResults([])
      return
    }
    try {
      const res = await hotelsApi.searchUsers(q.trim())
      setUserResults(res.users || [])
    } catch {
      setUserResults([])
    }
  }

  const addMember = async (userId: number) => {
    if (!planId) return
    try {
      const res = await hotelsApi.addMember(planId, { user_id: userId, role: 'editor' })
      setMembers(res.members || [])
      setMemberQuery('')
      setUserResults([])
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось добавить')
    }
  }

  const removeMember = async (userId: number) => {
    if (!planId) return
    try {
      await hotelsApi.removeMember(planId, userId)
      const res = await hotelsApi.listMembers(planId)
      setMembers(res.members || [])
    } catch (e: unknown) {
      setError((e as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Не удалось удалить')
    }
  }

  return {
    planId,
    plans,
    plan,
    options: sortedOptions,
    members,
    loading,
    error,
    setError,
    sortMode,
    setSortMode,
    viewMode,
    setViewMode,
    winnerId,
    canEdit,
    showPlanModal,
    setShowPlanModal,
    showOptionModal,
    setShowOptionModal,
    showMembersModal,
    setShowMembersModal,
    editingOption,
    planForm,
    setPlanForm,
    optionForm,
    setOptionForm,
    saving,
    memberQuery,
    userResults,
    openCreatePlan,
    openEditPlan,
    savePlan,
    deletePlan,
    openCreateOption,
    openEditOption,
    saveOption,
    deleteOption,
    setOptionStatus,
    vote,
    searchUsers,
    addMember,
    removeMember,
    navigate,
    refresh,
  }
}
