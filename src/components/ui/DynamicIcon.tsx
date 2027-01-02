import { icons, type LucideProps } from 'lucide-react';

type IconName = keyof typeof icons;

interface DynamicIconProps extends Omit<LucideProps, 'name'> {
  /** A lucide icon name from the CMS: "BrainCircuit", "brain-circuit" or "brain circuit". */
  name?: string | null;
  fallback?: IconName;
}

const toPascal = (name: string) =>
  name
    .trim()
    .replace(/Icon$/, '')
    .split(/[-_\s]+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');

/** Renders a lucide icon by name; unknown or empty names get the fallback. */
const DynamicIcon = ({ name, fallback = 'Sparkles', ...props }: DynamicIconProps) => {
  const key = name ? (name in icons ? name : toPascal(name)) : '';
  const Icon = icons[key as IconName] ?? icons[fallback] ?? icons.Circle;
  return <Icon {...props} />;
};

export default DynamicIcon;
