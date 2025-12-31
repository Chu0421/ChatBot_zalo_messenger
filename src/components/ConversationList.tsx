import { useStore } from '../store';
import { formatTimestamp } from '../utils/time';

export default function ConversationList() {
  const {
    conversations,
    selectedConversationId,
    selectConversation,
    isLoadingConversations,
  } = useStore();

  if (isLoadingConversations) {
    return (
      <div className="w-80 border-r border-gray-200 bg-white flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="w-80 border-r border-gray-200 bg-white flex items-center justify-center p-6">
        <p className="text-gray-500 text-center">
          Không có cuộc hội thoại nào
        </p>
      </div>
    );
  }

  return (
    <div className="w-80 border-r border-gray-200 bg-white flex flex-col">
      <div className="px-4 py-4 border-b border-gray-200">
        <h2 className="font-semibold text-lg text-gray-900">Tin nhắn</h2>
      </div>
      
      <div className="flex-1 overflow-y-auto">
        {conversations.map((conversation) => (
          <button
            key={conversation.id}
            onClick={() => selectConversation(conversation.id)}
            className={`w-full px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 ${
              selectedConversationId === conversation.id
                ? 'bg-primary-50 border-l-4 border-l-primary-500'
                : ''
            }`}
            aria-label={`Open conversation with ${conversation.title}`}
          >
            {conversation.avatarUrl && (
              <img
                src={conversation.avatarUrl}
                alt={conversation.title}
                className="w-12 h-12 rounded-full flex-shrink-0"
              />
            )}
            
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline justify-between mb-1">
                <h3 className="font-semibold text-gray-900 truncate">
                  {conversation.title}
                </h3>
                {conversation.lastTimestamp && (
                  <span className="text-xs text-gray-500 flex-shrink-0 ml-2">
                    {formatTimestamp(conversation.lastTimestamp)}
                  </span>
                )}
              </div>
              
              {conversation.lastMessageSnippet && (
                <p className="text-sm text-gray-600 truncate">
                  {conversation.lastMessageSnippet}
                </p>
              )}
              
              {conversation.unreadCount !== undefined && conversation.unreadCount > 0 && (
                <div className="mt-1">
                  <span className="inline-block px-2 py-0.5 bg-primary-500 text-white text-xs rounded-full">
                    {conversation.unreadCount}
                  </span>
                </div>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
