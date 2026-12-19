import {
  Baby, Cross, Droplets, HeartPulse, Leaf, Pill, ShieldPlus, Smile, Sparkles, Stethoscope, Sun, Thermometer, Wind,
  Apple, Dumbbell, Eye, Syringe, type LucideIcon,
} from 'lucide-react'

export const categoryIcons: Record<string, LucideIcon> = {
  pill: Pill, thermometer: Thermometer, wind: Wind, sparkles: Sparkles, baby: Baby, droplets: Droplets,
  cross: Cross, 'heart-pulse': HeartPulse, stethoscope: Stethoscope, leaf: Leaf, sun: Sun, smile: Smile,
  shield: ShieldPlus, apple: Apple, dumbbell: Dumbbell, eye: Eye, syringe: Syringe,
}

export function CategoryIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const Icon = categoryIcons[name ?? ''] ?? Pill
  return <Icon className={className} strokeWidth={1.6} aria-hidden="true" />
}
