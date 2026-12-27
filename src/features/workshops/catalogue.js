import { Scissors, Mail, ChefHat } from 'lucide-react'
export const kit = [
  {
    label: 'Tailoring',
    art: '/art/tailoring.webp',
    icon: Scissors,
    desc: 'Cut an heirloom sari without losing its golden border.',
    duration: 5,
    client: 'Meera',
    tool: 'Cutting table',
  },
  {
    label: 'Pricing',
    art: '/art/printing.webp',
    icon: Mail,
    desc: 'Quote a wedding print order without losing money.',
    duration: 4,
    client: 'Arjun',
    tool: 'Print estimate',
  },
  {
    label: 'Negotiation',
    art: '/art/bakery.webp',
    icon: ChefHat,
    desc: 'Deliver 120 cupcakes on time with just one oven.',
    duration: 6,
    client: 'Priya',
    tool: 'Oven schedule',
  },
]
