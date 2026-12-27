import { useState } from 'react'
import {
  ArrowUpRight,
  BookOpen,
  Camera,
  Check,
  ChevronDown,
  Clock3,
  Handshake,
  Hotel,
  Layers,
  Mic,
  Newspaper,
  Package,
  Palette,
  Phone,
  RefreshCw,
  ShoppingBasket,
  UsersRound,
} from 'lucide-react'
import { useApp } from './context'
import { useUI } from '../i18n/locale'
import { kit } from '../features/workshops/catalogue'
import { jobs } from '../../shared/rules'
import { catalogue } from '../features/practice/catalogue'

const icons = {
  leadership: UsersRound,
  family: Phone,
  stage: Mic,
  reporting: Newspaper,
  negotiation: Handshake,
  delivery: Package,
  classroom: BookOpen,
  film: Camera,
  hotel: Hotel,
  retail: ShoppingBasket,
  design: Palette,
}

function Status({ item }) {
  const ui = useUI()
  const { latest, duration, practice, studio } = item
  if (!latest)
    return duration ? (
      <>
        <Clock3 />
        {ui(duration)} {ui('min')}
      </>
    ) : (
      <>
        <Layers />
        {ui(studio ? 'From your studio' : 'Practice case')}
      </>
    )
  if (!latest.ok)
    return (
      <>
        <RefreshCw />
        {ui('Review needed')}
      </>
    )
  if (!practice)
    return (
      <>
        <Check />
        {ui('Completed')}
      </>
    )
  return (
    <>
      <Check />
      {ui(latest.independent ? 'Solved unaided' : 'Solved with guidance')}
    </>
  )
}

function Card({ item, theme }) {
  const ui = useUI()
  const { href, art, field, icon: Icon, title, description } = item
  return (
    <a href={href} className={'card theme' + theme}>
      <div className="cover">
        <img
          src={art || '/mark.svg'}
          className={!art ? 'studioArt' : item.practice ? 'caseArt' : undefined}
          alt=""
          loading="lazy"
          decoding="async"
        />
        <span className="duration">
          <Status item={item} />
        </span>
      </div>
      <div className="cardCopy">
        <div className="eyebrow">
          <Icon />
          {ui(field)}
        </div>
        <div className="line between">
          <h3>{ui(title)}</h3>
          <span className="circle">
            <ArrowUpRight />
          </span>
        </div>
        <p>{ui(description)}</p>
      </div>
    </a>
  )
}

export function WorkshopGrid() {
  const ui = useUI()
  const { history, practices, cases } = useApp()
  const [filter, setFilter] = useState('All')
  // Attempts are newest first. Keep shared wedding receipts out of solo results.
  const cards = [
    ...kit.map((k, i) => ({
      ...k,
      href: '#work/' + i,
      field: k.label,
      title: jobs[i],
      description: k.desc,
      latest: history.find((h) => h.job === i && !h.custom && h.variant !== 'wedding' && !h.team),
    })),
    ...[...catalogue, ...practices].map((item) => {
      const studio = !catalogue.includes(item)
      return {
        studio,
        practice: true,
        href: '#practice/' + item.id,
        field: item.field,
        title: item.title,
        description: item.opening,
        art: studio ? null : '/art/' + item.id + '.webp',
        icon: studio ? BookOpen : icons[item.id] || BookOpen,
        latest: history.find((h) => h.practice === item.id),
      }
    }),
    ...cases.map((item) => ({
      studio: true,
      href: '#work/0/' + item.id,
      icon: kit[0].icon,
      art: kit[0].art,
      field: kit[0].label,
      title: item.title,
      description: item.opening,
      latest: history.find((h) => h.custom && h.variant === item.id),
    })),
  ]
  const review = cards.filter((item) => item.latest && !item.latest.ok)
  const studio = cards.filter((item) => item.studio)
  const filters = new Map([['All', { label: ui('All skills'), items: cards }]])
  if (review.length)
    filters.set('review-needed', {
      label: ui('Review needed') + ' (' + review.length + ')',
      items: review,
    })
  if (studio.length) filters.set('studio', { label: ui('From your studio'), items: studio })
  for (const item of cards) {
    const key = ':' + item.field
    if (!filters.has(key)) filters.set(key, { label: ui(item.field), items: [] })
    filters.get(key).items.push(item)
  }
  const selected = filters.get(filter) || filters.get('All')
  return (
    <section className="workshops">
      <div className="sectionHeading">
        <h2>{ui('Choose a workshop')}</h2>
        <div className="filter">
          <Layers />
          {selected.label}
          <ChevronDown size={15} />
          <select
            aria-label={ui('Filter workshops')}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            {Array.from(filters, ([key, group]) => (
              <option key={key} value={key}>
                {group.label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="grid">
        {selected.items.map((item, i) => (
          <Card key={item.href} item={item} theme={i % 3} />
        ))}
      </div>
    </section>
  )
}
