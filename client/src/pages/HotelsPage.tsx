import React from 'react'
import {
  ArrowLeft, BedDouble, Check, ExternalLink, Hotel, Plus, Star, Trash2, Users, Table2, LayoutGrid,
} from 'lucide-react'
import Navbar from '../components/Layout/Navbar'
import Modal from '../components/shared/Modal'
import { useHotels } from './hotels/useHotels'
import {
  OPTION_STATUS_COLORS,
  OPTION_STATUS_LABELS,
  PLAN_STATUS_LABELS,
  formatMoney,
  type HotelOptionStatus,
  type HotelPlanStatus,
} from './hotels/hotelsModel'
import '../styles/dashboard.css'

const inputCls =
  'w-full rounded-xl border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-sky-500/40'
const labelCls = 'block text-xs font-semibold text-zinc-500 dark:text-zinc-400 mb-1'

export default function HotelsPage(): React.ReactElement {
  const h = useHotels()

  return (
    <div className="min-h-screen bg-[var(--bg-app)] text-[var(--text-primary)]">
      <Navbar
        showBack={!!h.planId}
        onBack={() => h.navigate('/hotels')}
        tripTitle={h.plan?.title}
      />

      <main className="mx-auto max-w-6xl px-4 pt-20 pb-28 md:pb-12">
        {h.error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 dark:bg-red-950/40 dark:border-red-900 px-4 py-3 text-sm text-red-700 dark:text-red-300 flex justify-between gap-3">
            <span>{h.error}</span>
            <button type="button" onClick={() => h.setError(null)} className="opacity-70 hover:opacity-100">✕</button>
          </div>
        )}

        {h.loading ? (
          <div className="py-20 text-center text-zinc-500">Загрузка…</div>
        ) : h.planId ? (
          <PlanDetail h={h} />
        ) : (
          <PlansList h={h} />
        )}
      </main>

      {/* Create / edit plan */}
      <Modal isOpen={h.showPlanModal} onClose={() => h.setShowPlanModal(false)} title={h.planId ? 'Редактировать план' : 'Новый план отелей'}>
        <div className="space-y-3">
          <div>
            <label className={labelCls}>Название *</label>
            <input className={inputCls} value={h.planForm.title} onChange={(e) => h.setPlanForm({ ...h.planForm, title: e.target.value })} placeholder="Лето 2026 — Бали" />
          </div>
          <div>
            <label className={labelCls}>Направление / город</label>
            <input className={inputCls} value={h.planForm.destination} onChange={(e) => h.setPlanForm({ ...h.planForm, destination: e.target.value })} placeholder="Стамбул, Турция" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Заезд</label>
              <input type="date" className={inputCls} value={h.planForm.check_in} onChange={(e) => h.setPlanForm({ ...h.planForm, check_in: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Выезд</label>
              <input type="date" className={inputCls} value={h.planForm.check_out} onChange={(e) => h.setPlanForm({ ...h.planForm, check_out: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Гостей</label>
              <input type="number" min={1} className={inputCls} value={h.planForm.guests} onChange={(e) => h.setPlanForm({ ...h.planForm, guests: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>Номеров</label>
              <input type="number" min={1} className={inputCls} value={h.planForm.rooms} onChange={(e) => h.setPlanForm({ ...h.planForm, rooms: Number(e.target.value) })} />
            </div>
            <div>
              <label className={labelCls}>Валюта</label>
              <input className={inputCls} value={h.planForm.currency} onChange={(e) => h.setPlanForm({ ...h.planForm, currency: e.target.value.toUpperCase() })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Бюджет (макс.)</label>
            <input type="number" className={inputCls} value={h.planForm.budget_max} onChange={(e) => h.setPlanForm({ ...h.planForm, budget_max: e.target.value })} placeholder="за всё / за ночь — как удобно" />
          </div>
          <div>
            <label className={labelCls}>Заметки</label>
            <textarea className={inputCls} rows={3} value={h.planForm.notes} onChange={(e) => h.setPlanForm({ ...h.planForm, notes: e.target.value })} placeholder="Критерии: рядом с морем, завтрак, 2 взрослых…" />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="px-4 py-2 rounded-xl text-sm" onClick={() => h.setShowPlanModal(false)}>Отмена</button>
            <button type="button" disabled={h.saving} onClick={() => void h.savePlan()} className="px-4 py-2 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-500 disabled:opacity-50">
              {h.saving ? 'Сохранение…' : 'Сохранить'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Create / edit hotel */}
      <Modal isOpen={h.showOptionModal} onClose={() => h.setShowOptionModal(false)} title={h.editingOption ? 'Редактировать отель' : 'Добавить отель'}>
        <div className="space-y-3 max-h-[70vh] overflow-y-auto pr-1">
          <div>
            <label className={labelCls}>Название отеля *</label>
            <input className={inputCls} value={h.optionForm.name} onChange={(e) => h.setOptionForm({ ...h.optionForm, name: e.target.value })} placeholder="Rixos Downtown" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Город</label>
              <input className={inputCls} value={h.optionForm.city} onChange={(e) => h.setOptionForm({ ...h.optionForm, city: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Источник</label>
              <input className={inputCls} value={h.optionForm.source} onChange={(e) => h.setOptionForm({ ...h.optionForm, source: e.target.value })} placeholder="Booking / Airbnb / сайт" />
            </div>
          </div>
          <div>
            <label className={labelCls}>Адрес</label>
            <input className={inputCls} value={h.optionForm.address} onChange={(e) => h.setOptionForm({ ...h.optionForm, address: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Звёзды</label>
              <input type="number" min={1} max={5} className={inputCls} value={h.optionForm.stars} onChange={(e) => h.setOptionForm({ ...h.optionForm, stars: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Рейтинг гостей</label>
              <input type="number" step="0.1" min={0} max={10} className={inputCls} value={h.optionForm.rating} onChange={(e) => h.setOptionForm({ ...h.optionForm, rating: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Ваша оценка 1–10</label>
              <input type="number" min={1} max={10} className={inputCls} value={h.optionForm.score} onChange={(e) => h.setOptionForm({ ...h.optionForm, score: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Цена / ночь</label>
              <input type="number" className={inputCls} value={h.optionForm.price_per_night} onChange={(e) => h.setOptionForm({ ...h.optionForm, price_per_night: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Итого</label>
              <input type="number" className={inputCls} value={h.optionForm.total_price} onChange={(e) => h.setOptionForm({ ...h.optionForm, total_price: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Ночей</label>
              <input type="number" className={inputCls} value={h.optionForm.nights} onChange={(e) => h.setOptionForm({ ...h.optionForm, nights: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Заезд</label>
              <input type="date" className={inputCls} value={h.optionForm.check_in} onChange={(e) => h.setOptionForm({ ...h.optionForm, check_in: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Выезд</label>
              <input type="date" className={inputCls} value={h.optionForm.check_out} onChange={(e) => h.setOptionForm({ ...h.optionForm, check_out: e.target.value })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Статус</label>
              <select className={inputCls} value={h.optionForm.status} onChange={(e) => h.setOptionForm({ ...h.optionForm, status: e.target.value as HotelOptionStatus })}>
                {(Object.keys(OPTION_STATUS_LABELS) as HotelOptionStatus[]).map((s) => (
                  <option key={s} value={s}>{OPTION_STATUS_LABELS[s]}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>До центра, км</label>
              <input type="number" step="0.1" className={inputCls} value={h.optionForm.distance_center_km} onChange={(e) => h.setOptionForm({ ...h.optionForm, distance_center_km: e.target.value })} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Ссылка на бронирование</label>
            <input className={inputCls} value={h.optionForm.booking_url} onChange={(e) => h.setOptionForm({ ...h.optionForm, booking_url: e.target.value })} placeholder="https://…" />
          </div>
          <div>
            <label className={labelCls}>Удобства (через запятую)</label>
            <input className={inputCls} value={h.optionForm.amenities} onChange={(e) => h.setOptionForm({ ...h.optionForm, amenities: e.target.value })} placeholder="бассейн, Wi‑Fi, парковка" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Плюсы</label>
              <textarea className={inputCls} rows={2} value={h.optionForm.pros} onChange={(e) => h.setOptionForm({ ...h.optionForm, pros: e.target.value })} />
            </div>
            <div>
              <label className={labelCls}>Минусы</label>
              <textarea className={inputCls} rows={2} value={h.optionForm.cons} onChange={(e) => h.setOptionForm({ ...h.optionForm, cons: e.target.value })} />
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={h.optionForm.breakfast_included} onChange={(e) => h.setOptionForm({ ...h.optionForm, breakfast_included: e.target.checked })} />
              Завтрак включён
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={h.optionForm.free_cancellation} onChange={(e) => h.setOptionForm({ ...h.optionForm, free_cancellation: e.target.checked })} />
              Бесплатная отмена
            </label>
          </div>
          <div>
            <label className={labelCls}>Заметки</label>
            <textarea className={inputCls} rows={2} value={h.optionForm.notes} onChange={(e) => h.setOptionForm({ ...h.optionForm, notes: e.target.value })} />
          </div>
          <div className="flex justify-end gap-2 pt-2 sticky bottom-0 bg-[var(--bg-card,#fff)] pb-1">
            <button type="button" className="px-4 py-2 rounded-xl text-sm" onClick={() => h.setShowOptionModal(false)}>Отмена</button>
            <button type="button" disabled={h.saving} onClick={() => void h.saveOption()} className="px-4 py-2 rounded-xl text-sm font-semibold bg-sky-600 text-white hover:bg-sky-500 disabled:opacity-50">
              {h.saving ? 'Сохранение…' : 'Сохранить'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Members */}
      <Modal isOpen={h.showMembersModal} onClose={() => h.setShowMembersModal(false)} title="Совместное сравнение">
        <div className="space-y-4">
          <p className="text-sm text-zinc-500">Добавь брата (или кого угодно) по username/email — сможете вместе добавлять отели и ставить оценки.</p>
          <div>
            <label className={labelCls}>Найти пользователя</label>
            <input className={inputCls} value={h.memberQuery} onChange={(e) => void h.searchUsers(e.target.value)} placeholder="username или email" />
            {h.userResults.length > 0 && (
              <ul className="mt-2 rounded-xl border border-zinc-200 dark:border-zinc-700 divide-y divide-zinc-100 dark:divide-zinc-800">
                {h.userResults.map((u) => (
                  <li key={u.id} className="flex items-center justify-between px-3 py-2 text-sm">
                    <span>{u.username} <span className="text-zinc-400">({u.email})</span></span>
                    <button type="button" className="text-sky-600 font-semibold" onClick={() => void h.addMember(u.id)}>Добавить</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <div className={labelCls}>Участники</div>
            <ul className="space-y-2">
              {h.members.map((m) => (
                <li key={m.user_id} className="flex items-center justify-between rounded-xl bg-zinc-50 dark:bg-zinc-900 px-3 py-2 text-sm">
                  <span>{m.username || m.email} · <span className="text-zinc-400">{m.role}</span></span>
                  {m.role !== 'owner' && h.canEdit && (
                    <button type="button" className="text-red-500" onClick={() => void h.removeMember(m.user_id)}>Убрать</button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Modal>
    </div>
  )
}

function PlansList({ h }: { h: ReturnType<typeof useHotels> }) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 text-sky-600 dark:text-sky-400 text-sm font-semibold mb-2">
            <Hotel size={16} /> Сравнение отелей
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Планирование отелей</h1>
          <p className="mt-2 text-zinc-500 dark:text-zinc-400 max-w-xl">
            Собирайте варианты, сравнивайте цену/рейтинг/удобства и голосуйте вместе — чтобы выбрать куда лучше.
          </p>
        </div>
        <button
          type="button"
          onClick={h.openCreatePlan}
          className="inline-flex items-center gap-2 rounded-2xl bg-sky-600 hover:bg-sky-500 text-white px-4 py-2.5 text-sm font-semibold shadow-lg shadow-sky-600/20"
        >
          <Plus size={18} /> Новый план
        </button>
      </div>

      {h.plans.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-16 text-center">
          <BedDouble className="mx-auto mb-4 text-zinc-400" size={40} />
          <h2 className="text-lg font-semibold mb-2">Пока нет планов</h2>
          <p className="text-zinc-500 mb-6">Создайте первый план сравнения отелей для отпуска.</p>
          <button type="button" onClick={h.openCreatePlan} className="rounded-xl bg-sky-600 text-white px-4 py-2 text-sm font-semibold">
            Создать план
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {h.plans.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => h.navigate(`/hotels/${p.id}`)}
              className="text-left rounded-3xl border border-zinc-200/80 dark:border-zinc-800 bg-[var(--bg-card)] p-5 hover:border-sky-400/60 hover:shadow-lg transition"
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <span
                  className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded-full"
                  style={{ background: 'rgba(14,165,233,0.12)', color: '#0284c7' }}
                >
                  {PLAN_STATUS_LABELS[p.status as HotelPlanStatus] || p.status}
                </span>
                <span className="text-xs text-zinc-400">{p.option_count ?? 0} отелей</span>
              </div>
              <h3 className="text-lg font-semibold leading-snug mb-1">{p.title}</h3>
              <p className="text-sm text-zinc-500">{p.destination || 'Без направления'}</p>
              {(p.check_in || p.check_out) && (
                <p className="mt-3 text-xs text-zinc-400">
                  {p.check_in || '…'} → {p.check_out || '…'} · {p.guests} гост.
                </p>
              )}
            </button>
          ))}
        </div>
      )}
    </>
  )
}

function PlanDetail({ h }: { h: ReturnType<typeof useHotels> }) {
  const p = h.plan
  if (!p) return <div className="py-20 text-center text-zinc-500">План не найден</div>

  return (
    <>
      <button type="button" onClick={() => h.navigate('/hotels')} className="mb-4 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200 md:hidden">
        <ArrowLeft size={16} /> Все планы
      </button>

      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="text-xs font-bold uppercase tracking-wide text-sky-600 mb-1">
            {PLAN_STATUS_LABELS[p.status as HotelPlanStatus] || p.status}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">{p.title}</h1>
          <p className="mt-1 text-zinc-500">
            {[p.destination, p.check_in && p.check_out ? `${p.check_in} → ${p.check_out}` : null, `${p.guests} гост.`]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {p.budget_max != null && (
            <p className="mt-1 text-sm text-zinc-400">Бюджет до {formatMoney(p.budget_max, p.currency)}</p>
          )}
          {p.notes && <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-300 max-w-2xl whitespace-pre-wrap">{p.notes}</p>}
        </div>
        <div className="flex flex-wrap gap-2">
          {h.canEdit && (
            <>
              <button type="button" onClick={() => h.setShowMembersModal(true)} className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-sm">
                <Users size={16} /> Участники
              </button>
              <button type="button" onClick={h.openEditPlan} className="rounded-xl border border-zinc-200 dark:border-zinc-700 px-3 py-2 text-sm">
                План
              </button>
              <button type="button" onClick={h.openCreateOption} className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 text-white px-3 py-2 text-sm font-semibold">
                <Plus size={16} /> Отель
              </button>
            </>
          )}
          {!!p.is_owner && (
            <button type="button" onClick={() => void h.deletePlan()} className="rounded-xl border border-red-200 text-red-600 px-3 py-2 text-sm">
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-5">
        <div className="inline-flex rounded-xl border border-zinc-200 dark:border-zinc-700 p-0.5">
          {([
            ['score', 'По оценке'],
            ['price', 'По цене'],
            ['status', 'По статусу'],
            ['name', 'По имени'],
          ] as const).map(([k, label]) => (
            <button
              key={k}
              type="button"
              onClick={() => h.setSortMode(k)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg"
              style={{
                background: h.sortMode === k ? 'var(--bg-card)' : 'transparent',
                boxShadow: h.sortMode === k ? '0 1px 2px rgba(0,0,0,.08)' : 'none',
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="inline-flex rounded-xl border border-zinc-200 dark:border-zinc-700 p-0.5 ml-auto">
          <button type="button" onClick={() => h.setViewMode('cards')} className="p-1.5 rounded-lg" style={{ background: h.viewMode === 'cards' ? 'var(--bg-card)' : 'transparent' }}>
            <LayoutGrid size={16} />
          </button>
          <button type="button" onClick={() => h.setViewMode('table')} className="p-1.5 rounded-lg" style={{ background: h.viewMode === 'table' ? 'var(--bg-card)' : 'transparent' }}>
            <Table2 size={16} />
          </button>
        </div>
      </div>

      {h.options.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-700 px-6 py-14 text-center">
          <Hotel className="mx-auto mb-3 text-zinc-400" size={36} />
          <h2 className="font-semibold mb-2">Добавьте первые отели</h2>
          <p className="text-sm text-zinc-500 mb-5">Ссылки с Booking, Airbnb или с сайта отеля — всё в одном сравнении.</p>
          {h.canEdit && (
            <button type="button" onClick={h.openCreateOption} className="rounded-xl bg-sky-600 text-white px-4 py-2 text-sm font-semibold">
              Добавить отель
            </button>
          )}
        </div>
      ) : h.viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-2xl border border-zinc-200 dark:border-zinc-800">
          <table className="min-w-full text-sm">
            <thead className="bg-zinc-50 dark:bg-zinc-900/60 text-left text-xs uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-3 py-3">Отель</th>
                <th className="px-3 py-3">Цена/ночь</th>
                <th className="px-3 py-3">Итого</th>
                <th className="px-3 py-3">Рейтинг</th>
                <th className="px-3 py-3">Оценка</th>
                <th className="px-3 py-3">Статус</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {h.options.map((o) => (
                <tr key={o.id} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-3 py-3 font-medium">
                    {o.name}
                    {h.winnerId === o.id && <span className="ml-2 text-[10px] font-bold text-amber-600">TOP</span>}
                  </td>
                  <td className="px-3 py-3">{formatMoney(o.price_per_night, o.currency)}</td>
                  <td className="px-3 py-3">{formatMoney(o.total_price, o.currency)}</td>
                  <td className="px-3 py-3">{o.rating ?? '—'}</td>
                  <td className="px-3 py-3">{o.avg_vote != null ? Number(o.avg_vote).toFixed(1) : (o.score ?? '—')}</td>
                  <td className="px-3 py-3">
                    <span className="text-xs font-semibold" style={{ color: OPTION_STATUS_COLORS[o.status] }}>
                      {OPTION_STATUS_LABELS[o.status]}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">
                    {h.canEdit && (
                      <button type="button" className="text-sky-600 text-xs font-semibold" onClick={() => h.openEditOption(o)}>Изменить</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {h.options.map((o) => {
            const isWinner = h.winnerId === o.id
            return (
              <article
                key={o.id}
                className="rounded-3xl border bg-[var(--bg-card)] p-5"
                style={{
                  borderColor: isWinner ? 'rgba(245,158,11,0.55)' : 'var(--border, rgba(0,0,0,.08))',
                  boxShadow: isWinner ? '0 8px 30px rgba(245,158,11,0.12)' : undefined,
                }}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[11px] font-bold uppercase" style={{ color: OPTION_STATUS_COLORS[o.status] }}>
                        {OPTION_STATUS_LABELS[o.status]}
                      </span>
                      {isWinner && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-600 bg-amber-50 dark:bg-amber-950/40 px-1.5 py-0.5 rounded-full">
                          <Check size={12} /> Лучший по оценке
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold leading-snug">{o.name}</h3>
                    <p className="text-sm text-zinc-500">{[o.city, o.source].filter(Boolean).join(' · ')}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-bold">{formatMoney(o.price_per_night, o.currency)}</div>
                    <div className="text-[11px] text-zinc-400">за ночь</div>
                    {o.total_price != null && (
                      <div className="text-xs text-zinc-500 mt-1">итого {formatMoney(o.total_price, o.currency)}</div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-zinc-500 mb-3">
                  {o.stars != null && <span>{'★'.repeat(Math.min(5, o.stars))}</span>}
                  {o.rating != null && (
                    <span className="inline-flex items-center gap-1"><Star size={12} className="text-amber-500" /> {o.rating}</span>
                  )}
                  {o.distance_center_km != null && <span>{o.distance_center_km} км до центра</span>}
                  {!!o.breakfast_included && <span>🍳 завтрак</span>}
                  {!!o.free_cancellation && <span>✓ отмена</span>}
                </div>

                {(o.pros || o.cons) && (
                  <div className="grid grid-cols-2 gap-2 text-xs mb-3">
                    {o.pros && <div className="rounded-xl bg-emerald-50 dark:bg-emerald-950/30 p-2 text-emerald-800 dark:text-emerald-200"><b>Плюсы:</b> {o.pros}</div>}
                    {o.cons && <div className="rounded-xl bg-rose-50 dark:bg-rose-950/30 p-2 text-rose-800 dark:text-rose-200"><b>Минусы:</b> {o.cons}</div>}
                  </div>
                )}

                {o.amenities && <p className="text-xs text-zinc-500 mb-3">{o.amenities}</p>}

                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="text-xs text-zinc-500">Ваш голос:</span>
                  {[6, 7, 8, 9, 10].map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => void h.vote(o, n)}
                      className="w-8 h-8 rounded-lg text-xs font-bold border"
                      style={{
                        borderColor: o.my_vote === n ? '#0284c7' : 'rgba(0,0,0,.1)',
                        background: o.my_vote === n ? 'rgba(14,165,233,0.15)' : 'transparent',
                        color: o.my_vote === n ? '#0369a1' : undefined,
                      }}
                    >
                      {n}
                    </button>
                  ))}
                  <span className="text-xs text-zinc-400 ml-auto">
                    ср. {o.avg_vote != null ? Number(o.avg_vote).toFixed(1) : '—'}
                    {o.vote_count ? ` · ${o.vote_count} гол.` : ''}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-100 dark:border-zinc-800">
                  {h.canEdit && (
                    <>
                      <select
                        className="text-xs rounded-lg border border-zinc-200 dark:border-zinc-700 bg-transparent px-2 py-1.5"
                        value={o.status}
                        onChange={(e) => void h.setOptionStatus(o, e.target.value as HotelOptionStatus)}
                      >
                        {(Object.keys(OPTION_STATUS_LABELS) as HotelOptionStatus[]).map((s) => (
                          <option key={s} value={s}>{OPTION_STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                      <button type="button" className="text-xs font-semibold text-sky-600 px-2" onClick={() => h.openEditOption(o)}>
                        Изменить
                      </button>
                      <button type="button" className="text-xs text-red-500 px-2" onClick={() => void h.deleteOption(o)}>
                        Удалить
                      </button>
                    </>
                  )}
                  {o.booking_url && (
                    <a href={o.booking_url} target="_blank" rel="noreferrer" className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-sky-600">
                      Открыть <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </>
  )
}
