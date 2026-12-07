import React from 'react';

interface UserAvatarProps {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showOnlineStatus?: boolean;
  isOnline?: boolean;
}

export function UserAvatar({
  src,
  name,
  size = 'md',
  showOnlineStatus = false,
  isOnline = true,
}: UserAvatarProps) {
  const getInitials = (str: string) => {
    return str
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  };

  const sizeStyles = {
    sm: {
      container: 'w-8 h-8 text-xs',
      indicator: 'w-2.5 h-2.5 bottom-0 right-0 border-2',
    },
    md: {
      container: 'w-10 h-10 text-sm',
      indicator: 'w-3 h-3 bottom-0 right-0 border-2',
    },
    lg: {
      container: 'w-14 h-14 text-base',
      indicator: 'w-3.5 h-3.5 bottom-0.5 right-0.5 border-2',
    },
    xl: {
      container: 'w-20 h-20 text-xl',
      indicator: 'w-4 h-4 bottom-1 right-1 border-3',
    },
  }[size];

  // Deterministic soft color based on name
  const colors = [
    'bg-[#1CB0F6] text-white',
    'bg-[#58CC02] text-white',
    'bg-[#FF9600] text-white',
    'bg-[#CE82FF] text-white',
    'bg-[#00BFA6] text-white',
    'bg-[#FFC800] text-slate-900',
  ];
  const charSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colorClass = colors[charSum % colors.length];

  return (
    <div className="relative inline-block shrink-0">
      <div
        className={`rounded-2xl overflow-hidden border-2 border-slate-200 font-extrabold flex items-center justify-center shadow-xs ${sizeStyles.container} ${
          src ? 'bg-slate-100' : colorClass
        }`}
      >
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={name}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.currentTarget as HTMLElement).style.display = 'none';
            }}
          />
        ) : (
          <span>{getInitials(name)}</span>
        )}
      </div>

      {showOnlineStatus && (
        <span
          className={`absolute rounded-full border-white ${sizeStyles.indicator} ${
            isOnline ? 'bg-[#58CC02]' : 'bg-slate-400'
          }`}
          title={isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
}
