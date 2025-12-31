import { useState } from 'react';
import type { Attachment } from '../types';
import { AIBadge } from './AIBadge';

interface MessageBubbleProps {
  id: string;
  text?: string;
  senderId: string;
  senderName?: string;
  isOwn: boolean;
  timestamp: string;
  attachments?: Attachment[];
  isAI?: boolean;
  aiRole?: 'sales' | 'marketing' | 'support';
}

export default function MessageBubble({
  text,
  senderName,
  isOwn,
  timestamp,
  attachments,
  isAI = false,
  aiRole = 'sales',
}: MessageBubbleProps) {
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);

  const formatTime = (isoString: string) => {
    const date = new Date(isoString);
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  };

  return (
    <>
      <div
        className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}
        role="article"
        aria-label={`Message from ${senderName || 'Unknown'}`}
      >
        <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'} flex flex-col`}>
          {!isOwn && senderName && (
            <div className="flex items-center gap-2 mb-1 px-2">
              <span className="text-xs text-gray-600">{senderName}</span>
              {isAI && <AIBadge role={aiRole} size="sm" />}
            </div>
          )}
          
          <div
            className={`rounded-2xl px-4 py-2 ${
              isOwn
                ? 'bg-primary-500 text-white rounded-br-sm'
                : 'bg-gray-200 text-gray-900 rounded-bl-sm'
            }`}
          >
            {text && <p className="whitespace-pre-wrap break-words">{text}</p>}
            
            {attachments && attachments.length > 0 && (
              <div className={`grid gap-2 ${text ? 'mt-2' : ''}`}>
                {attachments.map((attachment, index) => {
                  if (attachment.type === 'image') {
                    return (
                      <img
                        key={index}
                        src={attachment.thumbnail || attachment.url}
                        alt="Attachment"
                        className="rounded-lg cursor-pointer hover:opacity-90 transition-opacity max-w-full h-auto"
                        onClick={() => setLightboxImage(attachment.url)}
                        loading="lazy"
                      />
                    );
                  }
                  return (
                    <a
                      key={index}
                      href={attachment.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 bg-white bg-opacity-20 rounded hover:bg-opacity-30 transition-colors"
                    >
                      <span className="text-sm">{attachment.name || 'File'}</span>
                    </a>
                  );
                })}
              </div>
            )}
          </div>
          
          <span className="text-xs text-gray-500 mt-1 px-2">
            {formatTime(timestamp)}
          </span>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Image preview"
        >
          <button
            className="absolute top-4 right-4 text-white text-2xl hover:text-gray-300 transition-colors"
            onClick={() => setLightboxImage(null)}
            aria-label="Close lightbox"
          >
            ✕
          </button>
          <img
            src={lightboxImage}
            alt="Full size"
            className="max-w-full max-h-full object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </>
  );
}
