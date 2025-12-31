/**
 * Messenger API Service - Frontend wrapper
 * Gọi backend API server để tương tác với Facebook Messenger
 */

const API_BASE_URL = 'http://localhost:3001/api/messenger';

export interface MessengerLoginResponse {
  success: boolean;
  message?: string;
  accountInfo?: {
    userId: string;
    name: string;
    profileUrl?: string;
  };
  error?: string;
}

export interface MessengerAccountInfoResponse {
  success: boolean;
  data?: {
    userId: string;
    name: string;
    profileUrl?: string;
    firstName?: string;
    vanity?: string;
  };
  error?: string;
}

export interface MessengerConversationsResponse {
  success: boolean;
  data?: Array<{
    id: string;
    accountId: string;
    title: string;
    participants: Array<{
      id: string;
      name: string;
      avatarUrl?: string;
    }>;
    avatarUrl?: string;
    lastMessageSnippet?: string;
    lastTimestamp?: string;
    unreadCount?: number;
    type: 'friend' | 'group';
    threadId?: string;
  }>;
  error?: string;
}

export interface MessengerSendMessageResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export const messengerService = {
  /**
   * Auto-restore all accounts from appstate
   */
  async autoRestore(): Promise<{
    success: boolean;
    accounts: Array<{
      accountId: string;
      success: boolean;
      name?: string;
      profileUrl?: string;
      error?: string;
    }>;
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auto-restore`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Messenger Auto-restore Error:', error);
      return {
        success: false,
        accounts: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Login bằng email/password
   */
  async login(credentials: {
    email: string;
    password: string;
    accountId?: string;
  }): Promise<MessengerLoginResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Messenger Login Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Login bằng appstate đã lưu
   */
  async loginWithAppState(accountId: string): Promise<MessengerLoginResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/login-appstate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Messenger Login with AppState Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Lấy thông tin account
   */
  async getAccountInfo(accountId: string): Promise<MessengerAccountInfoResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/account-info/${accountId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get Messenger Account Info Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Lấy danh sách conversations (threads)
   */
  async getConversations(
    accountId: string,
    limit: number = 20
  ): Promise<MessengerConversationsResponse> {
    try {
      const response = await fetch(
        `${API_BASE_URL}/conversations/${accountId}?limit=${limit}`
      );
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get Messenger Conversations Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Gửi tin nhắn
   */
  async sendMessage(
    accountId: string,
    options: {
      threadId: string;
      message: string;
    }
  ): Promise<MessengerSendMessageResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          accountId,
          ...options,
        }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Send Messenger Message Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Start listener cho real-time messages
   */
  async startListener(accountId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/start-listener`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          error: data.error || `Request failed with status ${response.status}`,
        };
      }

      return data;
    } catch (error) {
      console.error('Start Messenger Listener Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Poll for new messages
   */
  async pollMessages(accountId: string): Promise<{
    success: boolean;
    messages?: any[];
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/poll-messages/${accountId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Poll Messenger Messages Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Stop listener
   */
  async stopListener(accountId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/stop-listener`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Stop Messenger Listener Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Delete account
   */
  async deleteAccount(accountId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/account/${accountId}`, {
        method: 'DELETE',
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Delete Messenger Account Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Logout account
   */
  async logout(accountId: string): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Messenger Logout Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },
};
