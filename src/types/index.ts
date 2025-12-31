export type Platform = 'zalo' | 'messenger';

export interface Account {
  id: string;
  platform: Platform;
  name: string;
  avatarUrl?: string;
  accessToken?: string;
  isConnected: boolean;
  lastSync?: string;
  useRealAPI?: boolean; // Flag để dùng real API hoặc mock
  zaloUserId?: string; // Zalo User ID khi đăng nhập thành công
}

export interface Participant {
  id: string;
  name: string;
  avatarUrl?: string;
}

export interface Conversation {
  id: string;
  accountId: string;
  title: string;
  participants: Participant[];
  lastMessageSnippet?: string;
  lastTimestamp?: string;
  avatarUrl?: string;
  unreadCount?: number;
  type?: 'friend' | 'group'; // Zalo: phân biệt chat 1-1 vs nhóm
  zaloUserId?: string; // Zalo friend user ID
  zaloGroupId?: string; // Zalo group ID
}

export interface Attachment {
  type: 'image' | 'file' | 'video' | 'audio';
  url: string;
  name?: string;
  size?: number;
  thumbnail?: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  text?: string;
  attachments?: Attachment[];
  timestamp: string;
  isOwn: boolean;
  isAI?: boolean;
  aiRole?: 'sales' | 'marketing' | 'support';
  aiIntent?: string;
}
