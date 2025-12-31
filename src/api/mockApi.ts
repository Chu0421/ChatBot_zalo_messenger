import type { Account, Conversation, Message } from '../types';

// Mock Accounts
export const mockAccounts: Account[] = [
  {
    id: 'acc_zalo_1',
    platform: 'zalo',
    name: 'Nguyễn Văn A',
    avatarUrl: 'https://ui-avatars.com/api/?name=Nguyen+Van+A&background=0070f3&color=fff',
    isConnected: true,
    lastSync: new Date().toISOString(),
  },
  {
    id: 'acc_messenger_1',
    platform: 'messenger',
    name: 'Trần Thị B',
    avatarUrl: 'https://ui-avatars.com/api/?name=Tran+Thi+B&background=0084ff&color=fff',
    isConnected: true,
    lastSync: new Date().toISOString(),
  },
  {
    id: 'acc_zalo_2',
    platform: 'zalo',
    name: 'Lê Văn C',
    avatarUrl: 'https://ui-avatars.com/api/?name=Le+Van+C&background=0070f3&color=fff',
    isConnected: false,
  },
];

// Mock Conversations
export const mockConversations: Conversation[] = [
  {
    id: 'conv_1',
    accountId: 'acc_zalo_1',
    title: 'Nhóm dự án ABC',
    participants: [
      { id: 'user_1', name: 'Hoàng Minh', avatarUrl: 'https://ui-avatars.com/api/?name=Hoang+Minh' },
      { id: 'user_2', name: 'Phạm Lan', avatarUrl: 'https://ui-avatars.com/api/?name=Pham+Lan' },
    ],
    lastMessageSnippet: 'Ok, tôi sẽ gửi file cho bạn sau 5 phút',
    lastTimestamp: new Date(Date.now() - 300000).toISOString(),
    avatarUrl: 'https://ui-avatars.com/api/?name=Nhom+ABC',
    unreadCount: 2,
  },
  {
    id: 'conv_2',
    accountId: 'acc_zalo_1',
    title: 'Nguyễn Thị D',
    participants: [
      { id: 'user_3', name: 'Nguyễn Thị D', avatarUrl: 'https://ui-avatars.com/api/?name=Nguyen+D' },
    ],
    lastMessageSnippet: 'Chào bạn, hẹn gặp lại nhé!',
    lastTimestamp: new Date(Date.now() - 3600000).toISOString(),
    avatarUrl: 'https://ui-avatars.com/api/?name=Nguyen+D',
    unreadCount: 0,
  },
  {
    id: 'conv_3',
    accountId: 'acc_zalo_1',
    title: 'Team Marketing',
    participants: [
      { id: 'user_4', name: 'Mai Anh', avatarUrl: 'https://ui-avatars.com/api/?name=Mai+Anh' },
      { id: 'user_5', name: 'Đức Trung', avatarUrl: 'https://ui-avatars.com/api/?name=Duc+Trung' },
    ],
    lastMessageSnippet: 'Meeting lúc 2PM nhé mọi người',
    lastTimestamp: new Date(Date.now() - 7200000).toISOString(),
    avatarUrl: 'https://ui-avatars.com/api/?name=Team+Marketing',
  },
  {
    id: 'conv_4',
    accountId: 'acc_messenger_1',
    title: 'Gia đình yêu thương',
    participants: [
      { id: 'user_6', name: 'Mẹ', avatarUrl: 'https://ui-avatars.com/api/?name=Me' },
      { id: 'user_7', name: 'Ba', avatarUrl: 'https://ui-avatars.com/api/?name=Ba' },
    ],
    lastMessageSnippet: 'Con nhớ ăn cơm đầy đủ nhé!',
    lastTimestamp: new Date(Date.now() - 1800000).toISOString(),
    avatarUrl: 'https://ui-avatars.com/api/?name=Family',
    unreadCount: 1,
  },
  {
    id: 'conv_5',
    accountId: 'acc_messenger_1',
    title: 'Bạn học cũ',
    participants: [
      { id: 'user_8', name: 'Tuấn Anh', avatarUrl: 'https://ui-avatars.com/api/?name=Tuan+Anh' },
    ],
    lastMessageSnippet: 'Lâu không gặp, đi uống cà phê không?',
    lastTimestamp: new Date(Date.now() - 86400000).toISOString(),
    avatarUrl: 'https://ui-avatars.com/api/?name=Tuan+Anh',
  },
];

// Mock Messages
export const mockMessages: Message[] = [
  // Conversation 1
  {
    id: 'msg_1',
    conversationId: 'conv_1',
    senderId: 'user_1',
    senderName: 'Hoàng Minh',
    text: 'Chào mọi người, dự án tiến triển thế nào rồi?',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    isOwn: false,
  },
  {
    id: 'msg_2',
    conversationId: 'conv_1',
    senderId: 'me',
    senderName: 'Tôi',
    text: 'Mình đang làm phần UI, dự kiến xong vào cuối tuần',
    timestamp: new Date(Date.now() - 1500000).toISOString(),
    isOwn: true,
  },
  {
    id: 'msg_3',
    conversationId: 'conv_1',
    senderId: 'user_2',
    senderName: 'Phạm Lan',
    text: 'Tuyệt vời! Mình đã hoàn thành phần backend',
    attachments: [
      {
        type: 'image',
        url: 'https://picsum.photos/400/300',
        thumbnail: 'https://picsum.photos/160/160',
      },
    ],
    timestamp: new Date(Date.now() - 900000).toISOString(),
    isOwn: false,
  },
  {
    id: 'msg_4',
    conversationId: 'conv_1',
    senderId: 'me',
    senderName: 'Tôi',
    text: 'Ok, tôi sẽ gửi file cho bạn sau 5 phút',
    timestamp: new Date(Date.now() - 300000).toISOString(),
    isOwn: true,
  },
  
  // Conversation 2
  {
    id: 'msg_5',
    conversationId: 'conv_2',
    senderId: 'user_3',
    senderName: 'Nguyễn Thị D',
    text: 'Xin chào! Lâu rồi không gặp',
    timestamp: new Date(Date.now() - 7200000).toISOString(),
    isOwn: false,
  },
  {
    id: 'msg_6',
    conversationId: 'conv_2',
    senderId: 'me',
    senderName: 'Tôi',
    text: 'Chào bạn! Phải nói là lâu lắm rồi đó',
    timestamp: new Date(Date.now() - 5400000).toISOString(),
    isOwn: true,
  },
  {
    id: 'msg_7',
    conversationId: 'conv_2',
    senderId: 'user_3',
    senderName: 'Nguyễn Thị D',
    text: 'Chào bạn, hẹn gặp lại nhé!',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    isOwn: false,
  },

  // Conversation 4
  {
    id: 'msg_8',
    conversationId: 'conv_4',
    senderId: 'user_6',
    senderName: 'Mẹ',
    text: 'Con ăn cơm chưa?',
    timestamp: new Date(Date.now() - 3600000).toISOString(),
    isOwn: false,
  },
  {
    id: 'msg_9',
    conversationId: 'conv_4',
    senderId: 'me',
    senderName: 'Tôi',
    text: 'Con ăn rồi mẹ ơi, mẹ yên tâm nhé',
    timestamp: new Date(Date.now() - 2700000).toISOString(),
    isOwn: true,
  },
  {
    id: 'msg_10',
    conversationId: 'conv_4',
    senderId: 'user_6',
    senderName: 'Mẹ',
    text: 'Con nhớ ăn cơm đầy đủ nhé!',
    timestamp: new Date(Date.now() - 1800000).toISOString(),
    isOwn: false,
  },
];

// Mock API functions
export const api = {
  getAccounts: (): Promise<Account[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...mockAccounts]), 300);
    });
  },

  getConversations: (accountId: string): Promise<Conversation[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const filtered = mockConversations.filter(c => c.accountId === accountId);
        resolve(filtered);
      }, 300);
    });
  },

  getMessages: (conversationId: string): Promise<Message[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const filtered = mockMessages.filter(m => m.conversationId === conversationId);
        resolve(filtered);
      }, 300);
    });
  },

  addAccount: (account: Omit<Account, 'id'>): Promise<Account> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newAccount: Account = {
          ...account,
          id: `acc_${account.platform}_${Date.now()}`,
        };
        mockAccounts.push(newAccount);
        resolve(newAccount);
      }, 300);
    });
  },

  updateAccount: (id: string, updates: Partial<Account>): Promise<Account> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const index = mockAccounts.findIndex(a => a.id === id);
        if (index === -1) {
          reject(new Error('Account not found'));
          return;
        }
        mockAccounts[index] = { ...mockAccounts[index], ...updates };
        resolve(mockAccounts[index]);
      }, 300);
    });
  },

  removeAccount: (id: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const index = mockAccounts.findIndex(a => a.id === id);
        if (index !== -1) {
          mockAccounts.splice(index, 1);
        }
        resolve();
      }, 300);
    });
  },
};
