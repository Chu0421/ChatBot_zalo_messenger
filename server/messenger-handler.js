/**
 * Messenger Handler - Backend API endpoints
 * Xử lý Facebook Messenger login, conversations, messages
 */

import login from 'facebook-chat-api';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Store active Messenger instances by accountId
const messengerInstances = new Map();

// Store message queues for each account
const messageQueues = new Map();

// Appstate storage directory
const APPSTATE_DIR = path.join(__dirname, 'credentials');
if (!fs.existsSync(APPSTATE_DIR)) {
  fs.mkdirSync(APPSTATE_DIR, { recursive: true });
}

// Helper: Get appstate file path
function getAppStatePath(accountId) {
  return path.join(APPSTATE_DIR, `messenger_${accountId}.json`);
}

// Helper: Get or create Messenger instance
async function getMessengerInstance(accountId) {
  if (messengerInstances.has(accountId)) {
    return messengerInstances.get(accountId);
  }
  return null;
}

/**
 * Auto-restore all messenger accounts from appstate files
 */
export async function autoRestoreMessengerAccounts() {
  const files = fs.readdirSync(APPSTATE_DIR);
  const messengerFiles = files.filter((f) => f.startsWith('messenger_') && f.endsWith('.json'));

  const results = [];

  for (const file of messengerFiles) {
    const accountId = file.replace('messenger_', '').replace('.json', '');
    const appStatePath = getAppStatePath(accountId);

    try {
      const appState = JSON.parse(fs.readFileSync(appStatePath, 'utf8'));

      // Login with appstate
      const api = await new Promise((resolve, reject) => {
        login({ appState }, (err, api) => {
          if (err) return reject(err);
          resolve(api);
        });
      });

      // Store instance
      messengerInstances.set(accountId, api);

      // Get user info
      const userId = api.getCurrentUserID();
      const userInfo = await new Promise((resolve, reject) => {
        api.getUserInfo(userId, (err, ret) => {
          if (err) return reject(err);
          resolve(ret[userId]);
        });
      });

      console.log(`[Messenger ${accountId}] ✅ Auto-restored: ${userInfo.name}`);

      results.push({
        accountId,
        success: true,
        name: userInfo.name,
        profileUrl: userInfo.profileUrl,
      });
    } catch (error) {
      console.log(`[Messenger ${accountId}] ⚠️ Auto-restore failed:`, error.message);
      results.push({
        accountId,
        success: false,
        error: error.message,
      });
    }
  }

  return {
    success: true,
    accounts: results,
  };
}

/**
 * Login with email/password
 */
export async function loginMessenger(email, password, accountId) {
  try {
    // Login
    const api = await new Promise((resolve, reject) => {
      login({ email, password }, (err, api) => {
        if (err) {
          console.error(`[Messenger ${accountId}] Login error:`, err);
          return reject(err);
        }
        resolve(api);
      });
    });

    // Save appstate
    const appState = api.getAppState();
    const appStatePath = getAppStatePath(accountId);
    fs.writeFileSync(appStatePath, JSON.stringify(appState, null, 2));

    // Store instance
    messengerInstances.set(accountId, api);

    // Get user info
    const userId = api.getCurrentUserID();
    const userInfo = await new Promise((resolve, reject) => {
      api.getUserInfo(userId, (err, ret) => {
        if (err) return reject(err);
        resolve(ret[userId]);
      });
    });

    console.log(`[Messenger ${accountId}] ✅ Logged in: ${userInfo.name}`);

    return {
      success: true,
      message: 'Login successful',
      accountInfo: {
        userId,
        name: userInfo.name,
        profileUrl: userInfo.profileUrl,
      },
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Login failed:`, error);
    return {
      success: false,
      error: error.error || error.message || 'Login failed',
    };
  }
}

/**
 * Login with saved appstate
 */
export async function loginWithAppState(accountId) {
  try {
    const appStatePath = getAppStatePath(accountId);
    if (!fs.existsSync(appStatePath)) {
      return {
        success: false,
        error: 'No saved session found',
      };
    }

    const appState = JSON.parse(fs.readFileSync(appStatePath, 'utf8'));

    const api = await new Promise((resolve, reject) => {
      login({ appState }, (err, api) => {
        if (err) return reject(err);
        resolve(api);
      });
    });

    messengerInstances.set(accountId, api);

    const userId = api.getCurrentUserID();
    const userInfo = await new Promise((resolve, reject) => {
      api.getUserInfo(userId, (err, ret) => {
        if (err) return reject(err);
        resolve(ret[userId]);
      });
    });

    console.log(`[Messenger ${accountId}] ✅ Logged in with appstate: ${userInfo.name}`);

    return {
      success: true,
      message: 'Login successful',
      accountInfo: {
        userId,
        name: userInfo.name,
        profileUrl: userInfo.profileUrl,
      },
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Login with appstate failed:`, error);
    return {
      success: false,
      error: error.message || 'Login failed',
    };
  }
}

/**
 * Login with manual appstate (from browser)
 */
export async function loginWithAppStateManual(accountId, appState) {
  try {
    // Validate appState
    if (!Array.isArray(appState)) {
      return {
        success: false,
        error: 'AppState must be an array',
      };
    }

    // Login with provided appState
    const api = await new Promise((resolve, reject) => {
      login({ appState }, (err, api) => {
        if (err) {
          console.error(`[Messenger ${accountId}] Login error:`, err);
          return reject(err);
        }
        resolve(api);
      });
    });

    // Save appstate for future use
    const appStatePath = getAppStatePath(accountId);
    const newAppState = api.getAppState();
    fs.writeFileSync(appStatePath, JSON.stringify(newAppState, null, 2));

    // Store instance
    messengerInstances.set(accountId, api);

    // Get user info
    const userId = api.getCurrentUserID();
    const userInfo = await new Promise((resolve, reject) => {
      api.getUserInfo(userId, (err, ret) => {
        if (err) return reject(err);
        resolve(ret[userId]);
      });
    });

    console.log(`[Messenger ${accountId}] ✅ Logged in with manual appstate: ${userInfo.name}`);

    return {
      success: true,
      message: 'Login successful',
      accountInfo: {
        userId,
        name: userInfo.name,
        profileUrl: userInfo.profileUrl,
      },
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Login with manual appstate failed:`, error);
    return {
      success: false,
      error: error.error || error.message || 'Login failed. Please verify your AppState is valid.',
    };
  }
}

/**
 * Get account info
 */
export async function getMessengerAccountInfo(accountId) {
  try {
    const api = await getMessengerInstance(accountId);
    if (!api) {
      return {
        success: false,
        error: 'Not logged in',
      };
    }

    const userId = api.getCurrentUserID();
    const userInfo = await new Promise((resolve, reject) => {
      api.getUserInfo(userId, (err, ret) => {
        if (err) return reject(err);
        resolve(ret[userId]);
      });
    });

    return {
      success: true,
      data: {
        userId,
        name: userInfo.name,
        profileUrl: userInfo.profileUrl,
        firstName: userInfo.firstName,
        vanity: userInfo.vanity,
      },
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Get account info failed:`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Get conversations (threads)
 */
export async function getMessengerConversations(accountId, limit = 20) {
  try {
    const api = await getMessengerInstance(accountId);
    if (!api) {
      return {
        success: false,
        error: 'Not logged in',
      };
    }

    const threads = await new Promise((resolve, reject) => {
      api.getThreadList(limit, null, [], (err, list) => {
        if (err) return reject(err);
        resolve(list);
      });
    });

    // Format conversations
    const conversations = threads.map((thread) => {
      const isGroup = thread.isGroup;
      const threadId = thread.threadID;

      return {
        id: `messenger_${accountId}_${threadId}`,
        accountId,
        title: thread.name || (thread.participants && thread.participants.length > 0 
          ? thread.participants.map(p => p.name).join(', ') 
          : 'Conversation'),
        participants: thread.participants
          ? thread.participants.map((p) => ({
              id: p.userID,
              name: p.name,
              avatarUrl: p.profileUrl,
            }))
          : [],
        avatarUrl: thread.imageSrc,
        lastMessageSnippet: thread.snippet,
        lastTimestamp: thread.timestamp ? new Date(parseInt(thread.timestamp)).toISOString() : undefined,
        unreadCount: thread.unreadCount || 0,
        type: isGroup ? 'group' : 'friend',
        threadId,
      };
    });

    return {
      success: true,
      data: conversations,
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Get conversations failed:`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Send message
 */
export async function sendMessengerMessage(accountId, threadId, message) {
  try {
    const api = await getMessengerInstance(accountId);
    if (!api) {
      return {
        success: false,
        error: 'Not logged in',
      };
    }

    await new Promise((resolve, reject) => {
      api.sendMessage(message, threadId, (err, info) => {
        if (err) return reject(err);
        resolve(info);
      });
    });

    return {
      success: true,
      data: { sent: true },
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Send message failed:`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Start listener for incoming messages
 */
export async function startMessengerListener(accountId) {
  try {
    const api = await getMessengerInstance(accountId);
    if (!api) {
      return {
        success: false,
        error: 'Not logged in',
      };
    }

    // Initialize message queue if not exists
    if (!messageQueues.has(accountId)) {
      messageQueues.set(accountId, []);
    }

    // Set up listener
    api.listenMqtt((err, event) => {
      if (err) {
        console.error(`[Messenger ${accountId}] Listener error:`, err);
        return;
      }

      if (event.type === 'message') {
        const queue = messageQueues.get(accountId);
        queue.push({
          id: event.messageID,
          threadId: event.threadID,
          senderId: event.senderID,
          body: event.body,
          attachments: event.attachments,
          timestamp: new Date().toISOString(),
        });
        console.log(`[Messenger ${accountId}] 📩 New message from ${event.senderID}`);
      }
    });

    console.log(`[Messenger ${accountId}] ✅ Listener started`);

    return {
      success: true,
      message: 'Listener started',
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Start listener failed:`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Poll messages from queue
 */
export function pollMessengerMessages(accountId) {
  const queue = messageQueues.get(accountId);
  if (!queue || queue.length === 0) {
    return {
      success: true,
      messages: [],
    };
  }

  // Return all messages and clear queue
  const messages = [...queue];
  messageQueues.set(accountId, []);

  return {
    success: true,
    messages,
  };
}

/**
 * Stop listener
 */
export async function stopMessengerListener(accountId) {
  try {
    const api = await getMessengerInstance(accountId);
    if (!api) {
      return {
        success: false,
        error: 'Not logged in',
      };
    }

    api.stopListening();
    console.log(`[Messenger ${accountId}] ⏹️ Listener stopped`);

    return {
      success: true,
      message: 'Listener stopped',
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Stop listener failed:`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}

/**
 * Logout and delete account
 */
export async function deleteMessengerAccount(accountId) {
  try {
    const api = await getMessengerInstance(accountId);
    if (api) {
      api.logout(() => {
        console.log(`[Messenger ${accountId}] Logged out`);
      });
      messengerInstances.delete(accountId);
    }

    // Delete appstate file
    const appStatePath = getAppStatePath(accountId);
    if (fs.existsSync(appStatePath)) {
      fs.unlinkSync(appStatePath);
    }

    // Clear message queue
    messageQueues.delete(accountId);

    console.log(`[Messenger ${accountId}] ✅ Account deleted`);

    return {
      success: true,
      message: 'Account deleted',
    };
  } catch (error) {
    console.error(`[Messenger ${accountId}] Delete account failed:`, error);
    return {
      success: false,
      error: error.message,
    };
  }
}
