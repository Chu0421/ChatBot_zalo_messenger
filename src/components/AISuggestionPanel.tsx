/**
 * AI Suggestion Panel - Hiển thị draft reply từ AI
 */

import React from 'react';
import { Sparkles, Copy, Send, X } from 'lucide-react';

interface AISuggestionPanelProps {
  suggestion: string;
  role: 'sales' | 'marketing' | 'support';
  onAccept: () => void;
  onEdit: (text: string) => void;
  onDismiss: () => void;
}

const roleColors = {
  sales: 'bg-blue-50 border-blue-200 text-blue-900',
  marketing: 'bg-purple-50 border-purple-200 text-purple-900',
  support: 'bg-green-50 border-green-200 text-green-900',
};

const roleLabels = {
  sales: 'Sales',
  marketing: 'Marketing',
  support: 'Support',
};

export function AISuggestionPanel({
  suggestion,
  role,
  onAccept,
  onEdit,
  onDismiss,
}: AISuggestionPanelProps) {
  const [isEditing, setIsEditing] = React.useState(false);
  const [editedText, setEditedText] = React.useState(suggestion);

  const handleCopy = () => {
    navigator.clipboard.writeText(suggestion);
  };

  const handleSave = () => {
    onEdit(editedText);
    setIsEditing(false);
  };

  return (
    <div className={`rounded-lg border-2 p-4 mb-4 ${roleColors[role]}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4" />
          <span className="font-semibold text-sm">
            AI Suggestion ({roleLabels[role]})
          </span>
        </div>
        <button
          onClick={onDismiss}
          className="text-gray-500 hover:text-gray-700"
          title="Dismiss"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Content */}
      {isEditing ? (
        <textarea
          value={editedText}
          onChange={(e) => setEditedText(e.target.value)}
          className="w-full p-2 border rounded-md mb-3 min-h-[100px] text-sm"
          autoFocus
        />
      ) : (
        <div className="text-sm mb-3 whitespace-pre-wrap">{suggestion}</div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        {isEditing ? (
          <>
            <button
              onClick={handleSave}
              className="px-3 py-1.5 bg-white border rounded-md text-sm hover:bg-gray-50 flex items-center gap-1"
            >
              <Send className="w-3 h-3" />
              Lưu & Gửi
            </button>
            <button
              onClick={() => {
                setEditedText(suggestion);
                setIsEditing(false);
              }}
              className="px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
            >
              Hủy
            </button>
          </>
        ) : (
          <>
            <button
              onClick={onAccept}
              className="px-3 py-1.5 bg-white border rounded-md text-sm hover:bg-gray-50 flex items-center gap-1"
            >
              <Send className="w-3 h-3" />
              Gửi
            </button>
            <button
              onClick={() => setIsEditing(true)}
              className="px-3 py-1.5 bg-white border rounded-md text-sm hover:bg-gray-50"
            >
              Sửa
            </button>
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 bg-white border rounded-md text-sm hover:bg-gray-50 flex items-center gap-1"
            >
              <Copy className="w-3 h-3" />
              Copy
            </button>
          </>
        )}
      </div>
    </div>
  );
}
