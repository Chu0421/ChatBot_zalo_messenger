import { useEffect, useRef, useState } from 'react';
import { useStore } from '../store';
import MessageBubble from './MessageBubble';
import { zaloService } from '../api/zaloService';
import { messengerService } from '../api/messengerService';
import { AISuggestionPanel } from './AISuggestionPanel';
import { AIModeToggle } from './AIModeToggle';

export default function ChatWindow() {
  const {
    selectedConversationId,
    selectedAccountId,
    accounts,
    conversations,
    messages,
    isLoadingMessages,
    addMessage,
    aiMode,
    aiEnabled,
    aiSuggestion,
    setAIMode,
    setAISuggestion,
    dismissAISuggestion,
  } = useStore();

  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const selectedConversation = conversations.find(
    (c) => c.id === selectedConversationId
  );

  // Auto scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !selectedConversationId || !selectedAccountId) return;

    const account = accounts.find(a => a.id === selectedAccountId);
    const conversation = selectedConversation;
    
    if (!account || !conversation) return;

    // Optimistic update - add message to UI immediately
    addMessage({
      conversationId: selectedConversationId,
      senderId: 'me',
      senderName: 'Tôi',
      text: inputText,
      timestamp: new Date().toISOString(),
      isOwn: true,
    });

    const messageText = inputText;
    setInputText('');

    // Send to backend if using real API
    if (account.useRealAPI) {
      try {
        if (account.platform === 'zalo') {
          const result = await zaloService.sendMessage(selectedAccountId, {
            message: messageText,
            userId: conversation.zaloUserId,
            groupId: conversation.zaloGroupId,
          });

          if (!result.success) {
            console.error('Failed to send Zalo message:', result.error);
          }
        } else if (account.platform === 'messenger') {
          const result = await messengerService.sendMessage(selectedAccountId, {
            message: messageText,
            threadId: conversation.threadId || '',
          });

          if (!result.success) {
            console.error('Failed to send Messenger message:', result.error);
          }
        }
      } catch (error) {
        console.error('Send message error:', error);
      }
    }
  };

  if (!selectedConversationId) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            Chọn một cuộc hội thoại
          </h3>
          <p className="text-gray-500">
            Chọn một cuộc hội thoại từ danh sách để bắt đầu xem tin nhắn
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-white">
      {/* Header */}
      <div className="border-b border-gray-200 px-6 py-4 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {selectedConversation?.avatarUrl && (
              <img
                src={selectedConversation.avatarUrl}
                alt={selectedConversation.title}
                className="w-10 h-10 rounded-full"
              />
            )}
            <div className="flex-1">
              <h2 className="font-semibold text-gray-900">
                {selectedConversation?.title || 'Cuộc hội thoại'}
              </h2>
              {selectedConversation?.participants && (
                <p className="text-sm text-gray-500">
                  {selectedConversation.participants.length} thành viên
                </p>
              )}
            </div>
          </div>
          
          {/* AI Mode Toggle */}
          {aiEnabled && (
            <AIModeToggle
              currentMode={aiMode}
              onChange={setAIMode}
            />
          )}
        </div>
      </div>

      {/* Messages */}
      <div
        ref={chatContainerRef}
        className="flex-1 overflow-y-auto px-6 py-4 bg-gray-50"
      >
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-full">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-500">Chưa có tin nhắn nào</p>
          </div>
        ) : (
          <>
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                id={message.id}
                text={message.text}
                senderId={message.senderId}
                senderName={message.senderName}
                isOwn={message.isOwn}
                timestamp={message.timestamp}
                attachments={message.attachments}
                isAI={message.isAI}
                aiRole={message.aiRole}
              />
            ))}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input Footer */}
      <div className="border-t border-gray-200 px-6 py-4 bg-white">
        {/* AI Suggestion Panel */}
        {aiSuggestion && aiSuggestion.conversationId === selectedConversationId && (
          <AISuggestionPanel
            suggestion={aiSuggestion.content}
            role={aiSuggestion.role}
            onAccept={async () => {
              if (!aiSuggestion) return;
              
              // Send AI suggestion
              const account = accounts.find(a => a.id === selectedAccountId);
              const conversation = selectedConversation;
              
              if (account && conversation) {
                addMessage({
                  conversationId: selectedConversationId,
                  senderId: 'me',
                  senderName: 'Tôi',
                  text: aiSuggestion.content,
                  timestamp: new Date().toISOString(),
                  isOwn: true,
                  isAI: true,
                  aiRole: aiSuggestion.role,
                });

                if (account.useRealAPI && selectedAccountId) {
                  if (account.platform === 'zalo') {
                    await zaloService.sendMessage(selectedAccountId, {
                      message: aiSuggestion.content,
                      userId: conversation.zaloUserId,
                      groupId: conversation.zaloGroupId,
                    });
                  } else if (account.platform === 'messenger') {
                    await messengerService.sendMessage(selectedAccountId, {
                      message: aiSuggestion.content,
                      threadId: conversation.threadId || '',
                    });
                  }
                }
              }
              
              dismissAISuggestion();
            }}
            onEdit={async (editedText) => {
              if (!aiSuggestion) return;
              
              // Send edited suggestion
              const account = accounts.find(a => a.id === selectedAccountId);
              const conversation = selectedConversation;
              
              if (account && conversation) {
                addMessage({
                  conversationId: selectedConversationId,
                  senderId: 'me',
                  senderName: 'Tôi',
                  text: editedText,
                  timestamp: new Date().toISOString(),
                  isOwn: true,
                  isAI: true,
                  aiRole: aiSuggestion.role,
                });

                if (account.useRealAPI && selectedAccountId) {
                  if (account.platform === 'zalo') {
                    await zaloService.sendMessage(selectedAccountId, {
                      message: editedText,
                      userId: conversation.zaloUserId,
                      groupId: conversation.zaloGroupId,
                    });
                  } else if (account.platform === 'messenger') {
                    await messengerService.sendMessage(selectedAccountId, {
                      message: editedText,
                      threadId: conversation.threadId || '',
                    });
                  }
                }
              }
              
              dismissAISuggestion();
            }}
            onDismiss={dismissAISuggestion}
          />
        )}
        
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Nhập tin nhắn..."
            className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="px-6 py-2 bg-primary-500 text-white rounded-full hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
          >
            Gửi
          </button>
        </form>
      </div>
    </div>
  );
}
