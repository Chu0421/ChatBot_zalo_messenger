/**
 * AI Badge - Hiển thị badge [AI] trên tin nhắn
 */

import React from 'react';
import { Sparkles } from 'lucide-react';

interface AIBadgeProps {
  role: 'sales' | 'marketing' | 'support';
  size?: 'sm' | 'md';
}

const roleColors = {
  sales: 'bg-blue-100 text-blue-700',
  marketing: 'bg-purple-100 text-purple-700',
  support: 'bg-green-100 text-green-700',
};

const roleLabels = {
  sales: 'Sales',
  marketing: 'Marketing',
  support: 'Support',
};

export function AIBadge({ role, size = 'sm' }: AIBadgeProps) {
  const sizeClasses = size === 'sm' ? 'text-xs px-1.5 py-0.5' : 'text-sm px-2 py-1';
  
  return (
    <span
      className={`
        inline-flex items-center gap-1 rounded-md font-medium
        ${roleColors[role]} ${sizeClasses}
      `}
      title={`AI Generated - ${roleLabels[role]} Assistant`}
    >
      <Sparkles className={size === 'sm' ? 'w-3 h-3' : 'w-4 h-4'} />
      AI {roleLabels[role]}
    </span>
  );
}
