/**
 * AI Mode Toggle - Chuyển đổi giữa AUTO, SUGGEST, MANUAL
 */

import React from 'react';
import { Bot, BotOff, Lightbulb } from 'lucide-react';

export type AIMode = 'auto' | 'suggest' | 'manual';

interface AIModeToggleProps {
  currentMode: AIMode;
  onChange: (mode: AIMode) => void;
  className?: string;
}

const modes = [
  {
    value: 'auto' as AIMode,
    label: 'Auto',
    icon: Bot,
    color: 'bg-green-100 text-green-700 border-green-300',
    activeColor: 'bg-green-500 text-white border-green-600',
    description: 'AI tự động trả lời',
  },
  {
    value: 'suggest' as AIMode,
    label: 'Suggest',
    icon: Lightbulb,
    color: 'bg-blue-100 text-blue-700 border-blue-300',
    activeColor: 'bg-blue-500 text-white border-blue-600',
    description: 'AI gợi ý, nhân viên quyết định',
  },
  {
    value: 'manual' as AIMode,
    label: 'Manual',
    icon: BotOff,
    color: 'bg-gray-100 text-gray-700 border-gray-300',
    activeColor: 'bg-gray-500 text-white border-gray-600',
    description: 'Tắt AI, trả lời thủ công',
  },
];

export function AIModeToggle({ currentMode, onChange, className = '' }: AIModeToggleProps) {
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm font-medium text-gray-600">AI Mode:</span>
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg">
        {modes.map((mode) => {
          const Icon = mode.icon;
          const isActive = currentMode === mode.value;
          
          return (
            <button
              key={mode.value}
              onClick={() => onChange(mode.value)}
              className={`
                px-3 py-1.5 rounded-md flex items-center gap-1.5 text-sm font-medium
                border transition-all
                ${isActive ? mode.activeColor : mode.color}
                hover:shadow-sm
              `}
              title={mode.description}
            >
              <Icon className="w-4 h-4" />
              {mode.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
