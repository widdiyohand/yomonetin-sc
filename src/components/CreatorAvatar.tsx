import type { Creator } from '../types/showcase';

interface CreatorAvatarProps {
  creator: Creator;
  size?: 'sm' | 'md' | 'lg';
}

export function CreatorAvatar({ creator, size = 'md' }: CreatorAvatarProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9 text-xs'
      : size === 'lg'
        ? 'h-20 w-20 text-2xl sm:h-24 sm:w-24 sm:text-3xl'
        : 'h-14 w-14 text-lg';

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full border border-[#6E9CFF]/40 bg-gradient-to-br from-[#2348B8]/70 via-[#111A36] to-[#0A0E1A] font-serif font-medium tracking-tight text-[#EAF1FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] ${sizeClass}`}
    >
      {creator.initials}
    </div>
  );
}
