import {
  Accessibility, Activity, Ambulance, Baby, Bed, Bone, Brain, Droplet, Ear, Eye, FlaskConical, HeartPulse, Hospital,
  Microscope, Pill, Scan, Scissors, Siren, Smile, SmilePlus, Stethoscope, Syringe, type LucideIcon,
} from 'lucide-react'

export const departmentIcons: Record<string, LucideIcon> = {
  stethoscope: Stethoscope, siren: Siren, ambulance: Ambulance, baby: Baby, smile: Smile, 'smile-plus': SmilePlus,
  scissors: Scissors, 'heart-pulse': HeartPulse, bone: Bone, eye: Eye, ear: Ear, 'flask-conical': FlaskConical,
  microscope: Microscope, scan: Scan, pill: Pill, brain: Brain, activity: Activity, syringe: Syringe, droplet: Droplet,
  bed: Bed, accessibility: Accessibility, hospital: Hospital,
}

export function DepartmentIcon({ name, className = 'h-6 w-6' }: { name: string | null | undefined; className?: string }) {
  const Icon = departmentIcons[name ?? ''] ?? Stethoscope
  return <Icon className={className} aria-hidden="true" />
}
