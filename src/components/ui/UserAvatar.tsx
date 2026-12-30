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
      indicator: 'w-2 h-2 bottom-0 right-0 border',
    },
    md: {
      container: 'w-10 h-10 text-sm',
      indicator: 'w-2.5 h-2.5 bottom-0 right-0 border-2',
    },
    lg: {
      container: 'w-14 h-14 text-base',
      indicator: 'w-3 h-3 bottom-0.5 right-0.5 border-2',
    },
    xl: {
      container: 'w-20 h-20 text-xl',
      indicator: 'w-3.5 h-3.5 bottom-1 right-1 border-2',
    },
  }[size];

  const colors = [
    'bg-surface-subtle text-ink',
    'bg-neutral-light text-neutral-text',
    'bg-success-light text-success-text',
    'bg-warning-light text-warning-text',
    'bg-accent-soft text-ink',
  ];
  const charSum = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  const colorClass = colors[charSum % colors.length];

  return (
    <div className="relative inline-block shrink-0">
      <div
        className={`rounded-full overflow-hidden border border-border-subtle font-medium flex items-center justify-center ${sizeStyles.container} ${
          src ? 'bg-surface-subtle' : colorClass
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
          className={`absolute rounded-full border-surface ${sizeStyles.indicator} ${
            isOnline ? 'bg-success-dot' : 'bg-neutral-dot'
          }`}
          title={isOnline ? 'Online' : 'Offline'}
        />
      )}
    </div>
  );
}
