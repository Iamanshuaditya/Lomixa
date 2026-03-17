import React from 'react';
import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
  firstName: string;
  lastName: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeClasses = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
  xl: 'w-16 h-16 text-lg',
};

const gradients = [
  'from-primary-400 to-cyan-400',
  'from-violet-400 to-purple-400',
  'from-emerald-400 to-teal-400',
  'from-amber-400 to-orange-400',
  'from-rose-400 to-pink-400',
  'from-blue-400 to-indigo-400',
];

export function Avatar({ firstName, lastName, size = 'md', className }: AvatarProps) {
  const initials = getInitials(firstName, lastName);
  const gradientIndex = (firstName.charCodeAt(0) + lastName.charCodeAt(0)) % gradients.length;

  return (
    <div className={cn(
      'rounded-full bg-gradient-to-br flex items-center justify-center font-semibold text-white shrink-0',
      gradients[gradientIndex],
      sizeClasses[size],
      className
    )}>
      {initials}
    </div>
  );
}
