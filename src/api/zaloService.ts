/**
 * Zalo API Service - Frontend wrapper
 * Gọi backend API server để tương tác với Zalo
 */

const API_BASE_URL = 'http://localhost:3001/api/zalo';

export interface ZaloLoginQRResponse {
  success: boolean;
  message?: string;
  qrCode?: {
    image: string;
    url: string;
  };
  error?: string;
}

export interface ZaloLoginResponse {
  success: boolean;
  message?: string;
  error?: string;
}

export interface ZaloAccountInfoResponse {
  success: boolean;
  data?: {
    userId: string;
    displayName: string;
    zaloName: string;
    phoneNumber?: string;
    gender?: number;
    avatar?: string;
  };
  error?: string;
}

export interface ZaloConversationsResponse {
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
    zaloUserId?: string;
    zaloGroupId?: string;
  }>;
  error?: string;
}

export interface ZaloSendMessageResponse {
  success: boolean;
  data?: any;
  error?: string;
}

export const zaloService = {
  /**
   * Auto-restore all accounts from credentials
   */
  async autoRestore(): Promise<{
    success: boolean;
    accounts: Array<{
      accountId: string;
      success: boolean;
      displayName?: string;
      avatar?: string;
      error?: string;
    }>;
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/auto-restore`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Auto-restore Error:', error);
      return {
        success: false,
        accounts: [],
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Login bằng QR Code - Start session
   */
  async loginQR(accountId: string): Promise<ZaloLoginQRResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/login-qr`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Zalo Login QR Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Check login status (polling)
   */
  async getLoginStatus(accountId: string): Promise<{
    success: boolean;
    status?: 'generating' | 'ready' | 'scanning' | 'success' | 'error' | 'expired';
    qrCode?: { image: string; url: string };
    error?: string;
  }> {
    try {
      const response = await fetch(`${API_BASE_URL}/login-status/${accountId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get Login Status Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Login bằng credentials đã lưu
   */
  async login(accountId: string): Promise<ZaloLoginResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ accountId }),
      });

      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Zalo Login Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Lấy thông tin account
   */
  async getAccountInfo(accountId: string): Promise<ZaloAccountInfoResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/account-info/${accountId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get Account Info Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Lấy danh sách conversations (friends + groups)
   */
  async getConversations(accountId: string): Promise<ZaloConversationsResponse> {
    try {
      const response = await fetch(`${API_BASE_URL}/conversations/${accountId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Get Conversations Error:', error);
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
      userId?: string;
      groupId?: string;
      message: string;
    }
  ): Promise<ZaloSendMessageResponse> {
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
      console.error('Send Message Error:', error);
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
      
      // Handle non-200 responses
      if (!response.ok) {
        return {
          success: false,
          error: data.error || `Request failed with status ${response.status}`,
        };
      }
      
      return data;
    } catch (error) {
      console.error('Start Listener Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Poll for new messages
   */
  async pollMessages(accountId: string): Promise<{ success: boolean; messages?: any[]; error?: string }> {
    try {
      const response = await fetch(`${API_BASE_URL}/poll-messages/${accountId}`);
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Poll Messages Error:', error);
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
      console.error('Stop Listener Error:', error);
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
      console.error('Delete Account Error:', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  },

  /**
   * Check server health
   */
  async checkHealth(): Promise<{ status: string; activeInstances: number }> {
    try {
      const response = await fetch('http://localhost:3001/api/health');
      const data = await response.json();
      return data;
    } catch (error) {
      console.error('Health Check Error:', error);
      throw error;
    }
  },
};
