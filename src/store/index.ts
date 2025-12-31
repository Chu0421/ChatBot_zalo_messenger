import { create } from 'zustand';
import type { Account, Conversation, Message, Attachment } from '../types';
import { api } from '../api/mockApi';
import { zaloService } from '../api/zaloService';
import { messengerService } from '../api/messengerService';

interface AppState {
  // Accounts
  accounts: Account[];
  selectedAccountId: string | null;
  isLoadingAccounts: boolean;
  
  // Conversations
  conversations: Conversation[];
  selectedConversationId: string | null;
  isLoadingConversations: boolean;
  
  // Messages
  messages: Message[];
  isLoadingMessages: boolean;
  
  // UI State
  showLoginModal: boolean;
  zaloQRCode: string | null;
  zaloLoginInProgress: boolean;
  
  // AI State
  aiMode: 'auto' | 'suggest' | 'manual';
  aiEnabled: boolean;
  aiSuggestion: {
    content: string;
    role: 'sales' | 'marketing' | 'support';
    conversationId: string;
  } | null;
  
  // Actions
  loadAccounts: () => Promise<void>;
  selectAccount: (accountId: string | null) => Promise<void>;
  addAccount: (account: Omit<Account, 'id'> & { id?: string }) => Promise<string>;
  removeAccount: (accountId: string) => Promise<void>;
  updateAccount: (accountId: string, updates: Partial<Account>) => void;
  loginZaloQR: (accountId: string) => Promise<{ success: boolean; qrCode?: string; error?: string }>;
  loginZaloWithCredentials: (accountId: string) => Promise<{ success: boolean; error?: string }>;
  
  setAIMode: (mode: 'auto' | 'suggest' | 'manual') => void;
  setAIEnabled: (enabled: boolean) => void;
  setAISuggestion: (suggestion: { content: string; role: 'sales' | 'marketing' | 'support'; conversationId: string } | null) => void;
  dismissAISuggestion: () => void;
  
  loadConversations: (accountId: string) => Promise<void>;
  selectConversation: (conversationId: string | null) => void;
  
  loadMessages: (conversationId: string) => Promise<void>;
  addMessage: (message: Omit<Message, 'id'>) => void;
  
  setShowLoginModal: (show: boolean) => void;
}

// Helper: Load from localStorage
const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

// Helper: Sanitize text content (convert objects to strings)
const sanitizeText = (text: any): string => {
  if (typeof text === 'string') {
    return text;
  }
  if (text && typeof text === 'object') {
    return text.title || text.description || '[Link]';
  }
  return '';
};

// Helper: Sanitize messages (fix any object text fields)
const sanitizeMessages = (messages: Message[]): Message[] => {
  return messages.map(msg => ({
    ...msg,
    text: sanitizeText(msg.text)
  }));
};

// Helper: Save to localStorage
const saveToStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

// One-time migration: Fix old messages with object text
const migrateOldMessages = () => {
  try {
    const messages = loadFromStorage<Message[]>('messages', []);
    const needsMigration = messages.some(msg => typeof msg.text !== 'string');
    
    if (needsMigration) {
      console.log('🔄 Migrating old messages with object text...');
      const sanitized = sanitizeMessages(messages);
      saveToStorage('messages', sanitized);
      console.log('✅ Migration complete');
    }
  } catch (error) {
    console.error('Migration failed:', error);
  }
};

// Run migration once on load
migrateOldMessages();

// Message polling intervals
const pollingIntervals = new Map<string, number>();

export const useStore = create<AppState>((set, get) => ({
  // Initial State - Load from localStorage
  accounts: loadFromStorage<Account[]>('accounts', []),
  selectedAccountId: loadFromStorage<string | null>('selectedAccountId', null),
  isLoadingAccounts: false,
  
  conversations: [],
  selectedConversationId: null,
  isLoadingConversations: false,
  
  messages: sanitizeMessages(loadFromStorage<Message[]>('messages', [])),
  isLoadingMessages: false,
  
  showLoginModal: false,
  zaloQRCode: null,
  zaloLoginInProgress: false,
  
  // AI State
  aiMode: loadFromStorage<'auto' | 'suggest' | 'manual'>('aiMode', 'suggest'),
  aiEnabled: loadFromStorage<boolean>('aiEnabled', true),
  aiSuggestion: null,
  
  // Account Actions
  loadAccounts: async () => {
    set({ isLoadingAccounts: true });
    try {
      // Auto-restore accounts from both Zalo and Messenger
      console.log('🔄 Auto-restoring accounts from credentials...');
      
      // Restore Zalo accounts
      const zaloRestoreResult = await zaloService.autoRestore();
      
      // Restore Messenger accounts
      const messengerRestoreResult = await messengerService.autoRestore();
      
      const currentAccounts = get().accounts;
      let hasUpdates = false;

      // Process Zalo accounts
      if (zaloRestoreResult.success && zaloRestoreResult.accounts.length > 0) {
        for (const restored of zaloRestoreResult.accounts) {
          if (restored.success) {
            const existing = currentAccounts.find(a => a.id === restored.accountId);
            
            if (existing) {
              // Update existing account to connected state
              if (!existing.isConnected) {
                console.log(`✅ Restored Zalo: ${restored.displayName} (${restored.accountId})`);
                get().updateAccount(restored.accountId, {
                  isConnected: true,
                  name: restored.displayName || existing.name,
                  avatarUrl: restored.avatar || existing.avatarUrl
                });
                hasUpdates = true;
              }
            } else {
              // Add new account that we didn't know about
              console.log(`➕ Found new Zalo account: ${restored.displayName} (${restored.accountId})`);
              get().addAccount({
                id: restored.accountId,
                platform: 'zalo' as const,
                name: restored.displayName || `Account ${restored.accountId}`,
                avatarUrl: restored.avatar,
                useRealAPI: true,
                isConnected: true
              });
              hasUpdates = true;
            }
          } else {
            // Mark as disconnected if restore failed
            const existing = currentAccounts.find(a => a.id === restored.accountId);
            if (existing && existing.isConnected) {
              console.log(`⚠️ Failed to restore Zalo: ${restored.accountId}`);
              get().updateAccount(restored.accountId, { isConnected: false });
              hasUpdates = true;
            }
          }
        }
      }

      // Process Messenger accounts
      if (messengerRestoreResult.success && messengerRestoreResult.accounts.length > 0) {
        for (const restored of messengerRestoreResult.accounts) {
          if (restored.success) {
            const existing = currentAccounts.find(a => a.id === restored.accountId);
            
            if (existing) {
              // Update existing account to connected state
              if (!existing.isConnected) {
                console.log(`✅ Restored Messenger: ${restored.name} (${restored.accountId})`);
                get().updateAccount(restored.accountId, {
                  isConnected: true,
                  name: restored.name || existing.name,
                  avatarUrl: restored.profileUrl || existing.avatarUrl
                });
                hasUpdates = true;
              }
            } else {
              // Add new account that we didn't know about
              console.log(`➕ Found new Messenger account: ${restored.name} (${restored.accountId})`);
              get().addAccount({
                id: restored.accountId,
                platform: 'messenger' as const,
                name: restored.name || `Account ${restored.accountId}`,
                avatarUrl: restored.profileUrl,
                useRealAPI: true,
                isConnected: true
              });
              hasUpdates = true;
            }
          } else {
            // Mark as disconnected if restore failed
            const existing = currentAccounts.find(a => a.id === restored.accountId);
            if (existing && existing.isConnected) {
              console.log(`⚠️ Failed to restore Messenger: ${restored.accountId}`);
              get().updateAccount(restored.accountId, { isConnected: false });
              hasUpdates = true;
            }
          }
        }
      }

      if (hasUpdates) {
        const zaloCount = zaloRestoreResult.accounts?.filter(a => a.success).length || 0;
        const messengerCount = messengerRestoreResult.accounts?.filter(a => a.success).length || 0;
        console.log(`✅ Auto-restore complete: ${zaloCount} Zalo + ${messengerCount} Messenger`);
      } else {
        console.log('✅ All accounts already up-to-date');
      }

      set({ isLoadingAccounts: false });
    } catch (error) {
      console.error('Failed to load accounts:', error);
      set({ isLoadingAccounts: false });
    }
  },
  
  selectAccount: async (accountId) => {
    // Stop polling for previous account
    const prevAccountId = get().selectedAccountId;
    if (prevAccountId) {
      const interval = pollingIntervals.get(prevAccountId);
      if (interval) {
        clearInterval(interval);
        pollingIntervals.delete(prevAccountId);
      }
    }

    saveToStorage('selectedAccountId', accountId);
    set({
      selectedAccountId: accountId,
      selectedConversationId: null,
      conversations: [],
      messages: [],
    });
    
    if (accountId) {
      // Only load conversations if account is connected (for real API) or is mock
      const account = get().accounts.find(a => a.id === accountId);
      if (account && (!account.useRealAPI || account.isConnected)) {
        get().loadConversations(accountId);
      }
      
      // Start polling for new messages if account is connected
      if (account?.isConnected && account.useRealAPI) {
        // Start listener (handle errors gracefully)
        try {
          const listenerResult = await zaloService.startListener(accountId);
          if (!listenerResult.success) {
            console.warn(`Failed to start listener for ${accountId}:`, listenerResult.error);
            // Mark account as disconnected if authentication failed
            if (listenerResult.error?.includes('Not logged in')) {
              set((state) => ({
                accounts: state.accounts.map(acc =>
                  acc.id === accountId ? { ...acc, isConnected: false } : acc
                ),
              }));
              return; // Don't start polling if not authenticated
            }
          }
        } catch (err) {
          console.error(`Error starting listener for ${accountId}:`, err);
          return; // Don't start polling if listener failed
        }
        
        // Poll every 2 seconds
        const interval = setInterval(async () => {
          try {
            const result = await zaloService.pollMessages(accountId);
            if (result.success && result.messages && result.messages.length > 0) {
              console.log(`Received ${result.messages.length} new messages for account ${accountId}`);
              
              // Process each message
              for (const msg of result.messages) {
                // Find or create conversation
                let conversation = get().conversations.find(
                  c => c.zaloUserId === msg.uidFrom
                );
                
                if (!conversation) {
                  // Create new conversation
                  // Parse timestamp safely (msg.ts is in milliseconds)
                  const timestamp = msg.ts ? new Date(Number(msg.ts)).toISOString() : new Date().toISOString();
                  
                  // Handle content - might be string or object
                  let contentSnippet = '';
                  if (typeof msg.content === 'string') {
                    contentSnippet = msg.content;
                  } else if (msg.content && typeof msg.content === 'object') {
                    contentSnippet = msg.content.title || msg.content.description || '[Link]';
                  }
                  
                  const newConv: Conversation = {
                    id: `conv-${msg.uidFrom}`,
                    accountId: accountId,
                    title: msg.dName || 'Unknown',
                    participants: [
                      {
                        id: msg.uidFrom,
                        name: msg.dName || 'Unknown',
                      }
                    ],
                    lastMessageSnippet: contentSnippet,
                    lastTimestamp: timestamp,
                    unreadCount: 1,
                    type: 'friend',
                    zaloUserId: msg.uidFrom,
                  };
                  set((state) => ({
                    conversations: [...state.conversations, newConv],
                  }));
                  conversation = newConv;
                }
                
                // Add message
                // Parse timestamp safely
                const messageTimestamp = msg.ts ? new Date(Number(msg.ts)).toISOString() : new Date().toISOString();
                
                // Handle content and attachments
                let messageText = '';
                let attachments: Attachment[] | undefined = undefined;
                
                if (typeof msg.content === 'string') {
                  messageText = msg.content;
                } else if (msg.content && typeof msg.content === 'object') {
                  // If content is an object (link, etc.), extract title or description
                  messageText = msg.content.title || msg.content.description || '[Link]';
                }
                
                // Parse attachments from backend metadata
                console.log('📦 Processing message:', { messageType: msg.messageType, mediaUrl: msg.mediaUrl, content: msg.content });
                
                if (msg.messageType && msg.messageType !== 'text') {
                  console.log('🖼️ Parsing image attachment:', msg);
                  if (msg.messageType === 'image') {
                    attachments = [{
                      type: 'image',
                      url: msg.mediaUrl || msg.content?.href || '',
                      thumbnail: msg.thumbUrl || msg.content?.thumb,
                      name: 'Image',
                    }];
                    messageText = messageText || '[Hình ảnh]';
                    console.log('✅ Created attachment:', attachments);
                  } else if (msg.messageType === 'sticker') {
                    // Zalo stickers không có public URL
                    if (msg.fileMetadata?.isZaloSticker) {
                      messageText = `😊 Sticker #${msg.fileMetadata.stickerId}`;
                      // Không tạo attachment vì không có URL
                    } else {
                      // Sticker từ nguồn khác (có URL)
                      attachments = [{
                        type: 'image',
                        url: msg.mediaUrl || msg.content?.href || '',
                        thumbnail: msg.thumbUrl || msg.content?.thumb,
                        name: 'Sticker',
                      }];
                      messageText = messageText || '[Sticker]';
                    }
                  } else if (msg.messageType === 'file') {
                    attachments = [{
                      type: 'file',
                      url: msg.mediaUrl || msg.content?.href || '',
                      name: msg.fileMetadata?.title || 'File',
                      size: msg.fileMetadata?.size,
                    }];
                    messageText = messageText || `[File: ${msg.fileMetadata?.title || 'Unknown'}]`;
                  }
                }
                
                get().addMessage({
                  conversationId: conversation.id,
                  senderId: msg.uidFrom,
                  senderName: msg.dName || 'Unknown',
                  text: messageText,
                  attachments: attachments,
                  timestamp: messageTimestamp,
                  isOwn: false,
                  isAI: msg.isAI,
                  aiRole: msg.aiRole,
                  aiIntent: msg.aiIntent,
                });
              }
            }
          } catch (error) {
            console.error('Failed to poll messages:', error);
          }
        }, 2000);
        
        pollingIntervals.set(accountId, interval);
      }
    }
  },  addAccount: async (account) => {
    try {
      let newAccount: Account;
      
      // If account has custom ID (for real API), use it directly
      if (account.id) {
        newAccount = { ...account } as Account;
      } else {
        // Otherwise use mock API to generate ID
        newAccount = await api.addAccount(account);
      }
      
      set((state) => {
        const newAccounts = [...state.accounts, newAccount];
        saveToStorage('accounts', newAccounts);
        return { accounts: newAccounts };
      });
      
      return newAccount.id;
    } catch (error) {
      console.error('Failed to add account:', error);
      throw error;
    }
  },
  
  removeAccount: async (accountId) => {
    try {
      // Stop polling if active
      const interval = pollingIntervals.get(accountId);
      if (interval) {
        clearInterval(interval);
        pollingIntervals.delete(accountId);
      }

      const account = get().accounts.find(a => a.id === accountId);
      
      // Delete from backend if using real API
      if (account?.useRealAPI) {
        if (account.platform === 'zalo') {
          await zaloService.deleteAccount(accountId);
        } else if (account.platform === 'messenger') {
          await messengerService.deleteAccount(accountId);
        }
      }

      await api.removeAccount(accountId);
      
      set((state) => {
        const newAccounts = state.accounts.filter(a => a.id !== accountId);
        const newSelectedId = state.selectedAccountId === accountId ? null : state.selectedAccountId;
        
        // Clear messages for this account's conversations
        const accountConvIds = state.conversations
          .filter(c => c.accountId === accountId)
          .map(c => c.id);
        
        const allMessages = sanitizeMessages(loadFromStorage<Message[]>('messages', []));
        const newMessages = allMessages.filter(m => !accountConvIds.includes(m.conversationId));
        
        saveToStorage('accounts', newAccounts);
        saveToStorage('selectedAccountId', newSelectedId);
        saveToStorage('messages', newMessages);
        
        return {
          accounts: newAccounts,
          selectedAccountId: newSelectedId,
          conversations: state.conversations.filter(c => c.accountId !== accountId),
          messages: newSelectedId ? state.messages : [],
        };
      });
    } catch (error) {
      console.error('Failed to remove account:', error);
    }
  },
  
  updateAccount: (accountId, updates) => {
    try {
      set((state) => {
        const newAccounts = state.accounts.map(a => 
          a.id === accountId 
            ? { ...a, ...updates } 
            : a
        );
        saveToStorage('accounts', newAccounts);
        return { accounts: newAccounts };
      });
    } catch (error) {
      console.error('Failed to update account:', error);
    }
  },
  
  // Conversation Actions
  loadConversations: async (accountId) => {
    set({ isLoadingConversations: true });
    try {
      const account = get().accounts.find(a => a.id === accountId);
      
      if (!account) {
        throw new Error('Account not found');
      }

      // Check if account is connected for real API
      if (account.useRealAPI && !account.isConnected) {
        throw new Error('Account not logged in yet. Please complete login first.');
      }
      
      let conversations: Conversation[];
      
      // Nếu account dùng real API
      if (account.useRealAPI) {
        if (account.platform === 'zalo') {
          const response = await zaloService.getConversations(accountId);
          if (response.success && response.data) {
            conversations = response.data;
          } else {
            throw new Error(response.error || 'Failed to load Zalo conversations');
          }
        } else if (account.platform === 'messenger') {
          const response = await messengerService.getConversations(accountId);
          if (response.success && response.data) {
            conversations = response.data;
          } else {
            throw new Error(response.error || 'Failed to load Messenger conversations');
          }
        } else {
          throw new Error(`Unsupported platform: ${account.platform}`);
        }
      } else {
        // Dùng mock API
        conversations = await api.getConversations(accountId);
      }
      
      set({ conversations, isLoadingConversations: false });
    } catch (error) {
      console.error('Failed to load conversations:', error);
      set({ isLoadingConversations: false, conversations: [] });
    }
  },
  
  selectConversation: (conversationId) => {
    if (conversationId) {
      // Load messages from localStorage first
      const allMessages = sanitizeMessages(loadFromStorage<Message[]>('messages', []));
      const conversationMessages = allMessages.filter(m => m.conversationId === conversationId);
      set({ 
        selectedConversationId: conversationId, 
        messages: conversationMessages 
      });
      
      // Then try to load from API (for mock accounts or real-time updates)
      get().loadMessages(conversationId);
    } else {
      set({ selectedConversationId: conversationId, messages: [] });
    }
  },
  
  // Message Actions
  loadMessages: async (conversationId) => {
    set({ isLoadingMessages: true });
    try {
      // For mock API only - real API needs listener
      const account = get().accounts.find(a => a.id === get().selectedAccountId);
      if (account && !account.useRealAPI) {
        const messages = await api.getMessages(conversationId);
        set({ messages, isLoadingMessages: false });
      } else {
        // Real API - just keep localStorage messages
        set({ isLoadingMessages: false });
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
      set({ isLoadingMessages: false });
    }
  },
  
  addMessage: (message) => {
    const newMessage: Message = {
      ...message,
      id: `msg_${Date.now()}_${Math.random()}`,
    };
    set((state) => {
      // Add to current conversation messages (in state)
      const newMessages = [...state.messages, newMessage];
      
      // Also add to ALL messages in localStorage
      const allMessages = sanitizeMessages(loadFromStorage<Message[]>('messages', []));
      const updatedMessages = [...allMessages, newMessage];
      saveToStorage('messages', updatedMessages);
      
      return { messages: newMessages };
    });
  },
  
  // UI Actions
  setShowLoginModal: (show) => {
    set({ showLoginModal: show });
  },
  
  // Zalo Real API Actions
  loginZaloQR: async (accountId) => {
    set({ zaloLoginInProgress: true, zaloQRCode: null });
    try {
      // Start QR login session
      const response = await zaloService.loginQR(accountId);
      
      if (response.success) {
        // Session started, will poll via LoginModal
        return { 
          success: true, 
          message: 'Login session started'
        };
      } else {
        set({ zaloLoginInProgress: false });
        return { 
          success: false, 
          error: response.error || 'Failed to start QR login' 
        };
      }
    } catch (error) {
      set({ zaloLoginInProgress: false });
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  },
  
  loginZaloWithCredentials: async (accountId) => {
    set({ zaloLoginInProgress: true });
    try {
      const response = await zaloService.login(accountId);
      
      if (response.success) {
        // Update account
        get().updateAccount(accountId, { 
          isConnected: true,
          useRealAPI: true,
          lastSync: new Date().toISOString()
        });
        
        set({ zaloLoginInProgress: false });
        return { success: true };
      } else {
        set({ zaloLoginInProgress: false });
        return { 
          success: false, 
          error: response.error || 'Login failed' 
        };
      }
    } catch (error) {
      set({ zaloLoginInProgress: false });
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      return { success: false, error: errorMessage };
    }
  },
  
  // AI Actions
  setAIMode: (mode) => {
    saveToStorage('aiMode', mode);
    set({ aiMode: mode });
  },
  
  setAIEnabled: (enabled) => {
    saveToStorage('aiEnabled', enabled);
    set({ aiEnabled: enabled });
  },
  
  setAISuggestion: (suggestion) => {
    set({ aiSuggestion: suggestion });
  },
  
  dismissAISuggestion: () => {
    set({ aiSuggestion: null });
  },
}));
