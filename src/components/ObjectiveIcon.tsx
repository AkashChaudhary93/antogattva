import {
  BookOpen,
  Briefcase,
  Flower2,
  HandHeart,
  HeartPulse,
  Landmark,
  Leaf,
  Scale,
  ShieldCheck,
  Sprout,
  Trophy,
} from 'lucide-react';
import type { ObjectiveIconName } from '../types';

interface ObjectiveIconProps {
  name: ObjectiveIconName;
  color: string;
  isActive?: boolean;
  className?: string;
}

export function ObjectiveIcon({
  name,
  color,
  isActive = false,
  className = 'w-5 h-5',
}: ObjectiveIconProps) {
  const props = {
    className: `${className} transition-colors duration-200`,
    style: { color: isActive ? '#FFFFFF' : color },
    strokeWidth: 1.85,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'HeartPulse':
      return <HeartPulse {...props} />;
    case 'BookOpen':
      return <BookOpen {...props} />;
    case 'Scale':
      return <Scale {...props} />;
    case 'Leaf':
      return <Leaf {...props} />;
    case 'Landmark':
      return <Landmark {...props} />;
    case 'ShieldCheck':
      return <ShieldCheck {...props} />;
    case 'Trophy':
      return <Trophy {...props} />;
    case 'Briefcase':
      return <Briefcase {...props} />;
    case 'Sprout':
      return <Sprout {...props} />;
    case 'Flower2':
      return <Flower2 {...props} />;
    case 'HandHeart':
      return <HandHeart {...props} />;
  }
}
