interface UserAvatarProps {
  name: string;
  photoDataUrl?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export function UserAvatar({ name, photoDataUrl, size = 'md' }: UserAvatarProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-xs'
      : size === 'lg'
      ? 'h-16 w-16 text-xl'
      : size === 'xl'
      ? 'h-20 w-20 text-2xl'
      : 'h-11 w-11 text-sm';

  const initials = (name || 'TH')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  if (photoDataUrl && photoDataUrl.startsWith('data:image/')) {
    return (
      <img
        src={photoDataUrl}
        alt={`${name} profile`}
        className={`${sizeClass} rounded-full border border-slate-300 object-cover dark:border-white/20 shrink-0`}
      />
    );
  }

  return (
    <div
      aria-label={`${name} avatar`}
      className={`${sizeClass} flex items-center justify-center rounded-full border border-[#7C3AED]/40 bg-[#7C3AED]/20 font-display font-bold text-[#7C3AED] dark:text-[#00E5FF] shrink-0`}
    >
      {initials || 'TH'}
    </div>
  );
}
