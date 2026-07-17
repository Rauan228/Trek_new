export type HotelPlanStatus = 'planning' | 'comparing' | 'decided' | 'archived'
export type HotelOptionStatus = 'candidate' | 'shortlist' | 'favorite' | 'booked' | 'rejected'

export interface HotelPlan {
  id: number
  owner_id: number
  title: string
  destination: string | null
  check_in: string | null
  check_out: string | null
  guests: number
  rooms: number
  budget_max: number | null
  currency: string
  notes: string | null
  status: HotelPlanStatus
  trip_id: number | null
  created_at: string
  updated_at: string
  option_count?: number
  is_owner?: boolean | number
  role?: string
}

export interface HotelOption {
  id: number
  plan_id: number
  name: string
  city: string | null
  address: string | null
  stars: number | null
  rating: number | null
  price_per_night: number | null
  total_price: number | null
  currency: string
  nights: number | null
  check_in: string | null
  check_out: string | null
  booking_url: string | null
  amenities: string | null
  pros: string | null
  cons: string | null
  notes: string | null
  score: number | null
  status: HotelOptionStatus
  source: string | null
  image_url: string | null
  distance_center_km: number | null
  breakfast_included: number | boolean
  free_cancellation: number | boolean
  created_by: number | null
  sort_order: number
  avg_vote?: number | null
  vote_count?: number
  my_vote?: number | null
  my_comment?: string | null
}

export interface HotelMember {
  user_id: number
  plan_id: number
  role: string
  username?: string
  email?: string
}

export const PLAN_STATUS_LABELS: Record<HotelPlanStatus, string> = {
  planning: 'Планирование',
  comparing: 'Сравнение',
  decided: 'Решено',
  archived: 'Архив',
}

export const OPTION_STATUS_LABELS: Record<HotelOptionStatus, string> = {
  candidate: 'Кандидат',
  shortlist: 'Шортлист',
  favorite: 'Фаворит',
  booked: 'Забронирован',
  rejected: 'Отказ',
}

export const OPTION_STATUS_COLORS: Record<HotelOptionStatus, string> = {
  candidate: '#64748b',
  shortlist: '#2563eb',
  favorite: '#d97706',
  booked: '#16a34a',
  rejected: '#dc2626',
}

export function emptyPlanForm() {
  return {
    title: '',
    destination: '',
    check_in: '',
    check_out: '',
    guests: 2,
    rooms: 1,
    budget_max: '',
    currency: 'USD',
    notes: '',
  }
}

export function emptyOptionForm(plan?: HotelPlan | null) {
  return {
    name: '',
    city: plan?.destination || '',
    address: '',
    stars: '',
    rating: '',
    price_per_night: '',
    total_price: '',
    currency: plan?.currency || 'USD',
    nights: '',
    check_in: plan?.check_in || '',
    check_out: plan?.check_out || '',
    booking_url: '',
    amenities: '',
    pros: '',
    cons: '',
    notes: '',
    score: '',
    status: 'candidate' as HotelOptionStatus,
    source: '',
    distance_center_km: '',
    breakfast_included: false,
    free_cancellation: false,
  }
}

export function formatMoney(value: number | null | undefined, currency = 'USD'): string {
  if (value == null || Number.isNaN(Number(value))) return '—'
  try {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: currency || 'USD',
      maximumFractionDigits: 0,
    }).format(Number(value))
  } catch {
    return `${value} ${currency}`
  }
}

export function sortOptions(options: HotelOption[], mode: 'score' | 'price' | 'name' | 'status'): HotelOption[] {
  const copy = [...options]
  if (mode === 'price') {
    return copy.sort((a, b) => (a.price_per_night ?? 1e12) - (b.price_per_night ?? 1e12))
  }
  if (mode === 'name') {
    return copy.sort((a, b) => a.name.localeCompare(b.name, 'ru'))
  }
  if (mode === 'status') {
    const order: HotelOptionStatus[] = ['booked', 'favorite', 'shortlist', 'candidate', 'rejected']
    return copy.sort((a, b) => order.indexOf(a.status) - order.indexOf(b.status))
  }
  return copy.sort((a, b) => (b.avg_vote ?? b.score ?? 0) - (a.avg_vote ?? a.score ?? 0))
}

export function bestOptionId(options: HotelOption[]): number | null {
  if (!options.length) return null
  const ranked = sortOptions(options.filter((o) => o.status !== 'rejected'), 'score')
  return ranked[0]?.id ?? null
}
