import {
  Building2,
  Cog,
  Factory,
  GraduationCap,
  Layers,
  Lightbulb,
  Microscope,
  Rocket,
  ShieldCheck,
  Sprout,
} from 'lucide-react';

const iconMap = {
  Factory,
  Rocket,
  GraduationCap,
  Cog,
  Lightbulb,
  Sprout,
  Layers,
  Microscope,
  Building2,
  ShieldCheck,
};

const LUXURY_ICON_BACKGROUNDS = [
  'var(--crpf-midnight-sapphire)',
  'var(--crpf-secondary-sapphire)',
  'var(--crpf-royal-slate-blue)',
  'var(--crpf-dark-gold)',
] as const;

export function getLuxuryVerticalBg(index: number): string {
  return LUXURY_ICON_BACKGROUNDS[index % LUXURY_ICON_BACKGROUNDS.length];
}

export function VerticalIcon({
  name,
  className = 'h-6 w-6',
}: {
  name?: string;
  className?: string;
}) {
  const Icon = iconMap[(name as keyof typeof iconMap) || 'Layers'] || Layers;
  return <Icon className={className} aria-hidden="true" />;
}
