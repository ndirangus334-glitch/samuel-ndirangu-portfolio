// Lucide icons (via react-icons/lu), used only where an icon helps navigation.
import {
  LuBrainCircuit,
  LuFlaskConical,
  LuFolderKanban,
  LuLayers,
  LuLayoutDashboard,
  LuMail,
  LuRoute,
  LuUser,
} from 'react-icons/lu';

export const icons = {
  dashboard: LuLayoutDashboard,
  user: LuUser,
  layers: LuLayers,
  folder: LuFolderKanban,
  brain: LuBrainCircuit,
  flask: LuFlaskConical,
  route: LuRoute,
  mail: LuMail,
} as const;

export type IconName = keyof typeof icons;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const C = icons[name];
  return <C aria-hidden="true" className={className} />;
}
