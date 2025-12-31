/**
 * Backend Server cho Zalo API Integration
 * Chạy trên Node.js để sử dụng zalo-api-final package
 */

import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env FIRST, before any other imports that use env vars
dotenv.config({ path: path.join(__dirname, '.env') });

// Now import regular modules
import express from 'express';
import cors from 'cors';
import { Zalo, LoginQRCallbackEventType, ThreadType } from 'zalo-api-final';
import fs from 'fs';

// Dynamic import AI modules and Messenger handler after dotenv loads
let messageRouter, aiServiceClient, messengerHandler;
(async () => {
  const mrModule = await import('./ai/message-router.js');
  const aiModule = await import('./ai/ai-service-client.js');
  const messengerModule = await import('./messenger-handler.js');
  messageRouter = mrModule.messageRouter;
  aiServiceClient = aiModule.aiServiceClient;
  messengerHandler = messengerModule;
})();

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Store active Zalo instances by accountId
const zaloInstances = new Map();

// Credentials storage directory
const CREDENTIALS_DIR = path.join(__dirname, 'credentials');
if (!fs.existsSync(CREDENTIALS_DIR)) {
  fs.mkdirSync(CREDENTIALS_DIR, { recursive: true });
}

// Helper: Get credentials file path
function getCredentialsPath(accountId) {
  return path.join(CREDENTIALS_DIR, `${accountId}.json`);
}

// Helper: Get or create Zalo instance
async function getZaloInstance(accountId, skipAutoLogin = false) {
  if (!zaloInstances.has(accountId)) {
    const zalo = new Zalo({
      logging: false, // Tắt logging để giảm warnings
      selfListen: false,
      checkUpdate: false
    });
    zaloInstances.set(accountId, zalo);
    
    // Try to auto-login from credentials if exists (skip for QR login)
    if (!skipAutoLogin) {
      const credPath = getCredentialsPath(accountId);
      if (fs.existsSync(credPath)) {
        try {
          const data = JSON.parse(fs.readFileSync(credPath, 'utf8'));
          const api = await zalo.login(data);
          zalo.api = api;
          console.log(`[${accountId}] ✅ Auto-logged in from credentials`);
        } catch (error) {
          console.log(`[${accountId}] ⚠️ Auto-login failed (credentials may be expired):`, error.message);
        }
      }
    }
  }
  return zaloInstances.get(accountId);
}

// ============================================
// API ENDPOINTS
// ============================================

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'Multi-platform Chat Server (Zalo + Messenger) is running',
    activeInstances: zaloInstances.size 
  });
});

// ============================================
// MESSENGER API ENDPOINTS
// ============================================

// Auto-restore messenger accounts
app.get('/api/messenger/auto-restore', async (req, res) => {
  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.autoRestoreMessengerAccounts();
    res.json(result);
  } catch (error) {
    console.error('Messenger auto-restore error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login with email/password
app.post('/api/messenger/login', async (req, res) => {
  const { email, password, accountId } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: 'Email and password required' });
  }

  const finalAccountId = accountId || `acc_messenger_${Date.now()}`;

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.loginMessenger(email, password, finalAccountId);
    res.json(result);
  } catch (error) {
    console.error('Messenger login error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login with saved appstate
app.post('/api/messenger/login-appstate', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ success: false, error: 'accountId required' });
  }

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.loginWithAppState(accountId);
    res.json(result);
  } catch (error) {
    console.error('Messenger login with appstate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Login with manual appstate (from browser)
app.post('/api/messenger/login-appstate-manual', async (req, res) => {
  const { accountId, appState } = req.body;

  if (!accountId || !appState) {
    return res.status(400).json({ success: false, error: 'accountId and appState required' });
  }

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.loginWithAppStateManual(accountId, appState);
    res.json(result);
  } catch (error) {
    console.error('Messenger login with manual appstate error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get account info
app.get('/api/messenger/account-info/:accountId', async (req, res) => {
  const { accountId } = req.params;

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.getMessengerAccountInfo(accountId);
    res.json(result);
  } catch (error) {
    console.error('Get messenger account info error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get conversations
app.get('/api/messenger/conversations/:accountId', async (req, res) => {
  const { accountId } = req.params;
  const limit = parseInt(req.query.limit) || 20;

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.getMessengerConversations(accountId, limit);
    res.json(result);
  } catch (error) {
    console.error('Get messenger conversations error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Send message
app.post('/api/messenger/send-message', async (req, res) => {
  const { accountId, threadId, message } = req.body;

  if (!accountId || !threadId || !message) {
    return res.status(400).json({ 
      success: false, 
      error: 'accountId, threadId, and message required' 
    });
  }

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.sendMessengerMessage(accountId, threadId, message);
    res.json(result);
  } catch (error) {
    console.error('Send messenger message error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Start listener
app.post('/api/messenger/start-listener', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ success: false, error: 'accountId required' });
  }

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.startMessengerListener(accountId);
    res.json(result);
  } catch (error) {
    console.error('Start messenger listener error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Poll messages
app.get('/api/messenger/poll-messages/:accountId', async (req, res) => {
  const { accountId } = req.params;

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = messengerHandler.pollMessengerMessages(accountId);
    res.json(result);
  } catch (error) {
    console.error('Poll messenger messages error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Stop listener
app.post('/api/messenger/stop-listener', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ success: false, error: 'accountId required' });
  }

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.stopMessengerListener(accountId);
    res.json(result);
  } catch (error) {
    console.error('Stop messenger listener error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Delete account
app.delete('/api/messenger/account/:accountId', async (req, res) => {
  const { accountId } = req.params;

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.deleteMessengerAccount(accountId);
    res.json(result);
  } catch (error) {
    console.error('Delete messenger account error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Logout
app.post('/api/messenger/logout', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ success: false, error: 'accountId required' });
  }

  try {
    if (!messengerHandler) {
      return res.status(503).json({ success: false, error: 'Messenger handler not ready' });
    }
    const result = await messengerHandler.deleteMessengerAccount(accountId);
    res.json(result);
  } catch (error) {
    console.error('Messenger logout error:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ============================================
// ZALO API ENDPOINTS
// ============================================

// Store login sessions
const loginSessions = new Map(); // accountId -> { qrCode, status, error }

// 1. Login với QR Code - Start session
app.post('/api/zalo/login-qr', async (req, res) => {
  const { accountId } = req.body;
  
  if (!accountId) {
    return res.status(400).json({ error: 'accountId is required' });
  }

  try {
    // Skip auto-login for QR login flow
    const zalo = await getZaloInstance(accountId, true);
    
    // Initialize session
    loginSessions.set(accountId, {
      qrCode: null,
      status: 'generating', // generating, ready, scanning, success, error, expired
      error: null
    });

    // Start login process (non-blocking)
    console.log(`[${accountId}] 🚀 Starting QR login...`);
    zalo.loginQR({
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      language: "vi"
    }, async (event) => {
      console.log(`[${accountId}] QR Event:`, event.type);
      const session = loginSessions.get(accountId);
      if (!session) return;

      switch (event.type) {
        case LoginQRCallbackEventType.QRCodeGenerated:
          console.log(`[${accountId}] ✅ QR Generated`);
          session.qrCode = {
            image: event.data.image,
            url: event.data.url
          };
          session.status = 'ready';
          break;

        case LoginQRCallbackEventType.QRCodeScanned:
          console.log(`[${accountId}] 📱 QR Scanned by:`, event.data.display_name);
          session.status = 'scanning';
          break;

        case LoginQRCallbackEventType.QRCodeExpired:
          console.log(`[${accountId}] ⏰ QR Expired`);
          session.status = 'expired';
          session.error = 'QR code đã hết hạn. Vui lòng thử lại.';
          break;

        case LoginQRCallbackEventType.QRCodeDeclined:
          console.log(`[${accountId}] ❌ QR Declined`);
          session.status = 'error';
          session.error = 'Người dùng đã từ chối đăng nhập';
          break;

        case LoginQRCallbackEventType.GotLoginInfo:
          console.log(`[${accountId}] ✅ Got Login Info`);
          // Save credentials to file
          const credentialsPath = getCredentialsPath(accountId);
          fs.writeFileSync(credentialsPath, JSON.stringify(event.data, null, 2));
          
          // IMPORTANT: Login returns the api object
          try {
            const api = await zalo.login(event.data);
            console.log(`[${accountId}] ✅ Zalo instance logged in successfully`);
            console.log(`[${accountId}] API object exists:`, !!api);
            
            if (!api) {
              console.error(`[${accountId}] ❌ Login returned null/undefined API`);
              session.status = 'error';
              session.error = 'API initialization failed. Please try again.';
              break;
            }
            
            // Store API in zalo instance for later use
            zalo.api = api;
            console.log(`[${accountId}] ✅ API stored in zalo.api`);
          } catch (loginError) {
            console.error(`[${accountId}] ❌ Failed to login Zalo instance:`, loginError);
            session.status = 'error';
            session.error = 'Failed to initialize session: ' + loginError.message;
            break;
          }
          
          session.status = 'success';
          break;
      }
    }).catch((error) => {
      console.error(`[${accountId}] ❌ Login error:`, error);
      const session = loginSessions.get(accountId);
      if (session) {
        session.status = 'error';
        if (error.cause?.code === 'UND_ERR_CONNECT_TIMEOUT') {
          session.error = 'Không thể kết nối tới server Zalo. Vui lòng kiểm tra kết nối mạng và thử lại.';
        } else {
          session.error = error.message || 'Lỗi không xác định';
        }
      }
    });

    // Return immediately
    res.json({
      success: true,
      message: 'QR login session started. Poll /api/zalo/login-status/:accountId for updates.',
      accountId: accountId
    });

  } catch (error) {
    console.error('Login QR Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 1b. Check login status (polling endpoint)
app.get('/api/zalo/login-status/:accountId', (req, res) => {
  const { accountId } = req.params;
  
  const session = loginSessions.get(accountId);
  
  if (!session) {
    return res.status(404).json({
      success: false,
      error: 'Login session not found. Please start login first.'
    });
  }

  res.json({
    success: true,
    status: session.status,
    qrCode: session.qrCode,
    error: session.error
  });

  // Cleanup if success or terminal error
  if (session.status === 'success' || session.status === 'error') {
    setTimeout(() => {
      loginSessions.delete(accountId);
    }, 5000); // Keep for 5s for final poll
  }
});

// 2. Auto-restore all accounts from credentials
app.get('/api/zalo/auto-restore', async (req, res) => {
  try {
    // Scan credentials folder
    const credentialsDir = path.join(__dirname, 'credentials');
    console.log('📂 Scanning credentials dir:', credentialsDir);
    
    if (!fs.existsSync(credentialsDir)) {
      console.log('⚠️ Credentials directory does not exist');
      return res.json({ success: true, accounts: [] });
    }

    const files = fs.readdirSync(credentialsDir);
    console.log(`📁 Found ${files.length} files:`, files.slice(0, 3), '...');
    
    const accountIds = files
      .filter(f => f.startsWith('acc_zalo_') && f.endsWith('.json'))
      .map(f => f.replace('acc_zalo_', '').replace('.json', ''));
    
    console.log(`🔑 Found ${accountIds.length} account IDs:`, accountIds.slice(0, 3), '...');

    const results = [];
    
    for (const accountId of accountIds) {
      try {
        console.log(`[${accountId}] 🔄 Attempting auto-restore...`);
        const zalo = await getZaloInstance(accountId);
        
        if (zalo && zalo.api) {
          console.log(`[${accountId}] 📞 Getting account info...`);
          const userInfo = await zalo.api.getAccountInfo();
          results.push({
            accountId,
            success: true,
            displayName: userInfo.displayName,
            avatar: userInfo.zaloProfilePicture
          });
          console.log(`[${accountId}] ✅ Auto-restored: ${userInfo.displayName}`);
        } else {
          console.log(`[${accountId}] ⚠️ No API instance (credentials may be expired)`);
          results.push({
            accountId,
            success: false,
            error: 'Failed to login from credentials'
          });
        }
      } catch (error) {
        console.log(`[${accountId}] ⚠️ Auto-restore failed:`, error.message);
        results.push({
          accountId,
          success: false,
          error: error.message
        });
      }
    }
    
    console.log(`\n✅ Auto-restore complete: ${results.filter(r => r.success).length}/${results.length} succeeded\n`);

    res.json({
      success: true,
      accounts: results
    });

  } catch (error) {
    console.error('Auto-restore Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 3. Login với credentials đã lưu (manual)
app.post('/api/zalo/login', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ error: 'accountId is required' });
  }

  try {
    const zalo = await getZaloInstance(accountId);
    const credentialsPath = getCredentialsPath(accountId);

    if (!fs.existsSync(credentialsPath)) {
      return res.status(404).json({ 
        success: false,
        error: 'Credentials not found. Please login with QR code first.' 
      });
    }

    const credentials = JSON.parse(fs.readFileSync(credentialsPath, 'utf8'));
    const api = await zalo.login(credentials);
    zalo.api = api;

    res.json({
      success: true,
      message: 'Đăng nhập thành công'
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 4. Lấy thông tin account
app.get('/api/zalo/account-info/:accountId', async (req, res) => {
  const { accountId } = req.params;

  try {
    const zalo = await getZaloInstance(accountId);
    
    if (!zalo.api) {
      return res.status(401).json({ 
        error: 'Not logged in. Please login first.' 
      });
    }

    const accountInfo = await zalo.api.fetchAccountInfo();
    
    res.json({
      success: true,
      data: accountInfo
    });

  } catch (error) {
    console.error('Get Account Info Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 4. Lấy danh sách conversations (bạn bè + nhóm)
app.get('/api/zalo/conversations/:accountId', async (req, res) => {
  const { accountId } = req.params;

  try {
    console.log(`[${accountId}] 📋 Getting conversations...`);
    const zalo = await getZaloInstance(accountId);
    console.log(`[${accountId}] Zalo instance exists:`, !!zalo);
    console.log(`[${accountId}] Zalo.api exists:`, !!zalo.api);
    
    if (!zalo.api) {
      console.log(`[${accountId}] ❌ Zalo.api not available`);
      console.log(`[${accountId}] ❌ This usually means login hasn't completed yet or session expired`);
      
      const credentialsPath = getCredentialsPath(accountId);
      const hasCredentials = fs.existsSync(credentialsPath);
      console.log(`[${accountId}] Credentials file exists:`, hasCredentials);
      
      return res.status(401).json({ 
        error: 'Not logged in. Please scan QR code to login first.',
        hasCredentials: hasCredentials
      });
    }

    console.log(`[${accountId}] 📞 Calling getAllFriends and getAllGroups...`);
    // Lấy danh sách bạn bè và nhóm
    let friends = [];
    let groups = [];
    
    try {
      friends = await zalo.api.getAllFriends();
      console.log(`[${accountId}] ✅ Got ${friends?.length || 0} friends`);
    } catch (err) {
      console.error(`[${accountId}] getAllFriends error:`, err.message);
    }
    
    try {
      const groupsResult = await zalo.api.getAllGroups();
      console.log(`[${accountId}] getAllGroups raw result:`, JSON.stringify(groupsResult).substring(0, 300));
      
      // Extract groups from gridVerMap
      if (groupsResult && groupsResult.gridVerMap && typeof groupsResult.gridVerMap === 'object') {
        const groupIds = Object.keys(groupsResult.gridVerMap);
        console.log(`[${accountId}] 🔍 Found ${groupIds.length} group IDs in gridVerMap`);
        
        // Fetch group info for all groups at once
        if (groupIds.length > 0) {
          try {
            const groupInfoResult = await zalo.api.getGroupInfo(groupIds);
            console.log(`[${accountId}] Group info result:`, JSON.stringify(groupInfoResult).substring(0, 300));
            
            // Extract from gridInfoMap
            if (groupInfoResult && groupInfoResult.gridInfoMap) {
              for (const groupId of groupIds) {
                const groupData = groupInfoResult.gridInfoMap[groupId];
                if (groupData) {
                  groups.push({
                    groupId: groupId,
                    groupName: groupData.name || `Group ${groupId.substring(0, 8)}...`,
                    avatar: groupData.fullAvt || groupData.avt
                  });
                  console.log(`[${accountId}] ✅ Added group: ${groupData.name} (${groupId})`);
                } else {
                  console.log(`[${accountId}] ⚠️ No data for group ${groupId}`);
                  groups.push({
                    groupId: groupId,
                    groupName: `Group ${groupId.substring(0, 8)}...`,
                    avatar: undefined
                  });
                }
              }
            }
          } catch (err) {
            console.error(`[${accountId}] Failed to get group info:`, err.message);
            // Add groups with just IDs if we can't get full info
            for (const groupId of groupIds) {
              groups.push({
                groupId: groupId,
                groupName: `Group ${groupId.substring(0, 8)}...`,
                avatar: undefined
              });
            }
          }
        }
        
        console.log(`[${accountId}] ✅ Processed ${groups.length} groups`);
      } else {
        console.log(`[${accountId}] ⚠️ No gridVerMap found in getAllGroups result`);
      }
    } catch (err) {
      console.error(`[${accountId}] getAllGroups error:`, err.message);
    }
    
    console.log(`[${accountId}] 📊 Final result: ${friends?.length || 0} friends + ${groups?.length || 0} groups = ${(friends?.length || 0) + (groups?.length || 0)} conversations`);

    // Convert sang format Conversation
    const conversations = [
      // Map friends to conversations
      ...(friends || []).map(friend => ({
        id: `zalo_friend_${friend.userId}`,
        accountId: accountId,
        title: friend.displayName,
        participants: [{
          id: friend.userId,
          name: friend.displayName,
          avatarUrl: friend.avatar
        }],
        avatarUrl: friend.avatar,
        lastMessageSnippet: '',
        lastTimestamp: new Date().toISOString(),
        unreadCount: 0,
        type: 'friend',
        zaloUserId: friend.userId
      })),
      // Map groups to conversations
      ...(groups || []).map(group => ({
        id: `zalo_group_${group.groupId}`,
        accountId: accountId,
        title: group.groupName,
        participants: [],
        avatarUrl: group.avatar,
        lastMessageSnippet: '',
        lastTimestamp: new Date().toISOString(),
        unreadCount: 0,
        type: 'group',
        zaloGroupId: group.groupId
      }))
    ];

    res.json({
      success: true,
      data: conversations
    });

  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 5. Gửi tin nhắn
app.post('/api/zalo/send-message', async (req, res) => {
  const { accountId, userId, groupId, message } = req.body;

  if (!accountId || (!userId && !groupId) || !message) {
    return res.status(400).json({ 
      error: 'accountId, (userId or groupId), and message are required' 
    });
  }

  try {
    const zalo = await getZaloInstance(accountId);
    
    if (!zalo.api) {
      return res.status(401).json({ 
        error: 'Not logged in. Please login first.' 
      });
    }

    // Zalo API uses threadId (which is userId for personal chat, groupId for group)
    const threadId = userId || groupId;
    const threadType = groupId ? ThreadType.Group : ThreadType.User;

    console.log(`[${accountId}] 📤 Sending message to ${groupId ? 'group' : 'user'}: ${threadId}`);
    
    const result = await zalo.api.sendMessage(message, threadId, threadType);

    console.log(`[${accountId}] ✅ Message sent successfully`);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('Send Message Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 6. Lấy lịch sử tin nhắn (Note: Zalo API không có endpoint này, cần dùng listener)
app.get('/api/zalo/messages/:accountId/:conversationId', async (req, res) => {
  const { accountId, conversationId } = req.params;

  // Zalo API không có endpoint để lấy history messages
  // Cần implement listener để lưu messages vào database
  res.json({
    success: true,
    data: [],
    message: 'Message history requires listener implementation. Use mock data for now.'
  });
});

// Store for new messages (in-memory, should use database in production)
const messageQueues = new Map(); // accountId -> Message[]

// 7. Start listener cho account
app.post('/api/zalo/start-listener', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ error: 'accountId is required' });
  }

  try {
    const zalo = await getZaloInstance(accountId);
    
    // Check if zalo.api exists, if not try to restore from credentials
    if (!zalo.api) {
      console.log(`[${accountId}] ⚠️ API not found, attempting to restore from credentials...`);
      const credPath = getCredentialsPath(accountId);
      if (fs.existsSync(credPath)) {
        try {
          const data = JSON.parse(fs.readFileSync(credPath, 'utf8'));
          const api = await zalo.login(data);
          zalo.api = api;
          console.log(`[${accountId}] ✅ API restored from credentials`);
        } catch (error) {
          console.log(`[${accountId}] ❌ Failed to restore API:`, error.message);
          return res.status(401).json({ 
            error: 'Not logged in. Please login first.',
            details: 'Credentials may be expired'
          });
        }
      } else {
        return res.status(401).json({ 
          error: 'Not logged in. Please login first.',
          details: 'No credentials found'
        });
      }
    }

    if (!zalo.api.listener) {
      return res.status(500).json({ 
        error: 'Listener not available. API may not be initialized properly.' 
      });
    }

    // Initialize message queue for this account
    if (!messageQueues.has(accountId)) {
      messageQueues.set(accountId, []);
    }

    // Check if listener already running
    try {
      // Start listener (listener is from api object, not zalo)
      zalo.api.listener.start();
      console.log(`[${accountId}] 👂 Listener started`);
    } catch (startError) {
      // Listener might already be running
      console.log(`[${accountId}] ⚠️ Listener start warning:`, startError.message);
    }

    // Setup event handlers (remove old ones first to avoid duplicates)
    zalo.api.listener.removeAllListeners('message');
    zalo.api.listener.removeAllListeners('error');
    
    zalo.api.listener.on('message', async (event) => {
      console.log(`[${accountId}] 📨 New message received:`, {
        from: event.data.uidFrom,
        to: event.data.idTo,
        groupId: event.data.groupId,
        uidTo: event.data.uidTo,
        ttl: event.data.ttl,
        type: event.type,
        content: event.data.content,
        fullData: JSON.stringify(event.data).substring(0, 500)
      });
      
      // Add to message queue
      const queue = messageQueues.get(accountId) || [];
      // Detect if group message
      const isGroupMsg = event.data.idTo && event.data.idTo.length > 15;
      
      // Parse message content based on type
      let parsedContent = event.data.content;
      let messageType = 'text';
      let mediaUrl = null;
      let thumbUrl = null;
      let fileMetadata = null;
      
      // Detect message type from msgType field in fullData
      const fullDataStr = JSON.stringify(event.data);
      if (fullDataStr.includes('chat.photo')) {
        messageType = 'image';
        if (typeof event.data.content === 'object' && event.data.content !== null) {
          mediaUrl = event.data.content.href || event.data.content.hd;
          thumbUrl = event.data.content.thumb;
          try {
            const params = JSON.parse(event.data.content.params || '{}');
            fileMetadata = {
              width: params.width,
              height: params.height,
              thumbWidth: params.thumb_width,
              thumbHeight: params.thumb_height
            };
          } catch (e) {}
          parsedContent = '[Hình ảnh]';
        }
      } else if (fullDataStr.includes('chat.sticker')) {
        messageType = 'sticker';
        if (typeof event.data.content === 'object' && event.data.content !== null) {
          // Sticker có structure: { id: number, catId: number, type: number }
          const stickerId = event.data.content.id;
          const catId = event.data.content.catId;
          const stickerType = event.data.content.type;
          
          // Zalo stickers không có public URL, lưu metadata để hiển thị placeholder
          parsedContent = `[Sticker ${stickerId}]`;
          fileMetadata = {
            stickerId: stickerId,
            catId: catId,
            type: stickerType,
            isZaloSticker: true
          };
          // Set mediaUrl = null để frontend biết đây là Zalo sticker (không có ảnh)
          mediaUrl = null;
          thumbUrl = null;
        }
      } else if (fullDataStr.includes('chat.file')) {
        messageType = 'file';
        if (typeof event.data.content === 'object' && event.data.content !== null) {
          mediaUrl = event.data.content.href;
          parsedContent = `[File: ${event.data.content.title || 'Unknown'}]`;
          fileMetadata = {
            title: event.data.content.title,
            size: event.data.content.size,
            extension: event.data.content.extension
          };
        }
      }
      
      const newMessage = {
        msgId: event.data.msgId,
        uidFrom: event.data.uidFrom,
        idTo: event.data.idTo,
        groupId: isGroupMsg ? event.data.idTo : undefined,
        content: parsedContent,
        ts: event.data.ts,
        type: event.type,
        dName: event.data.dName,
        timestamp: new Date().toISOString(),
        // Media metadata
        messageType: messageType,
        mediaUrl: mediaUrl,
        thumbUrl: thumbUrl,
        fileMetadata: fileMetadata
      };
      queue.push(newMessage);
      messageQueues.set(accountId, queue);
      console.log(`[${accountId}] 📥 Message queued. Queue size: ${queue.length}`);

      // 🤖 AI AUTO-REPLY: Process message through AI router
      try {
        const messageContent = event.data.content;
        const conversationId = event.data.uidFrom;
        const idTo = event.data.idTo; // This is groupId if message is from group
        
        // Detect if this is a group message
        // Group IDs are typically long numbers (19 digits), user IDs are shorter
        const isGroupMessage = idTo && idTo.length > 15;
        const groupId = isGroupMessage ? idTo : null;

        console.log(`[${accountId}] 🔍 Message type: ${isGroupMessage ? 'GROUP' : 'USER'}, idTo: ${idTo}, groupId: ${groupId}`);
        console.log(`[${accountId}] 📝 Content type: ${typeof messageContent}, event.type: ${event.type}`);
        
        // Get message type and media URL from queue
        const lastMsg = queue[queue.length - 1];
        let imageUrl = null;
        
        if (lastMsg && lastMsg.messageType === 'image' && lastMsg.mediaUrl) {
          imageUrl = lastMsg.mediaUrl;
          console.log(`[${accountId}] 🖼️ Image detected: ${imageUrl}`);
        }

        // Skip non-text content for AI processing (unless it's an image with text)
        if (!messageContent || typeof messageContent !== 'string') {
          // If it's an image message, allow AI to process it with vision
          if (imageUrl) {
            console.log(`[${accountId}] 🖼️ Processing image with AI Vision`);
            // Use placeholder text for image-only messages
            const processContent = 'What do you see in this image?';
            
            // Process through AI router with image context
            const result = await messageRouter.processMessage(
              processContent,
              accountId,
              conversationId,
              { imageUrl } // Pass image URL to AI service
            );

            console.log(`[${accountId}] 🎯 AI Vision Decision: ${result.action}`);

            // If AI decided to auto-reply
            if (result.action === 'auto' && result.aiResponse) {
              console.log(`[${accountId}] 🤖 Sending AI Vision auto-reply to ${isGroupMessage ? 'group' : 'user'}...`);

              // Send AI response back to group or user
              const aiReply = result.aiResponse.content;
              const threadId = isGroupMessage ? groupId : conversationId;
              const threadType = isGroupMessage ? ThreadType.Group : ThreadType.User;
              
              await zalo.api.sendMessage(
                aiReply,
                threadId,
                threadType
              );

              console.log(`[${accountId}] ✅ AI Vision auto-reply sent`);

              // Add AI reply to message queue
              const aiMessage = {
                msgId: `ai_${Date.now()}`,
                uidFrom: accountId,
                idTo: isGroupMessage ? groupId : conversationId,
                groupId: isGroupMessage ? groupId : undefined,
                content: aiReply,
                ts: Date.now().toString(),
                type: 'text',
                dName: 'AI Assistant (Vision)',
                timestamp: new Date().toISOString(),
                isAI: true,
                aiRole: result.role,
                aiIntent: result.intent
              };
              queue.push(aiMessage);
              messageQueues.set(accountId, queue);
            }
          } else {
            console.log(`[${accountId}] ⏭️ Skipping AI for non-text message (type: ${event.type})`);
          }
          return;
        }

        // Process through AI router (text message, may have accompanying image)
        const result = await messageRouter.processMessage(
          messageContent,
          accountId,
          conversationId,
          imageUrl ? { imageUrl } : undefined // Pass image URL if available
        );

        console.log(`[${accountId}] 🎯 AI Decision: ${result.action}`);

        // If AI decided to auto-reply
        if (result.action === 'auto' && result.aiResponse) {
          console.log(`[${accountId}] 🤖 Sending AI auto-reply to ${isGroupMessage ? 'group' : 'user'}...`);

          // Send AI response back to group or user
          const aiReply = result.aiResponse.content;
          const threadId = isGroupMessage ? groupId : conversationId; // Use groupId for group, userId for personal
          const threadType = isGroupMessage ? ThreadType.Group : ThreadType.User;
          
          await zalo.api.sendMessage(
            aiReply,                  // message
            threadId,                 // threadId (userId or groupId)
            threadType                // threadType
          );

          console.log(`[${accountId}] ✅ AI auto-reply sent to ${isGroupMessage ? `group ${threadId}` : `user ${threadId}`}: "${aiReply.substring(0, 50)}..."`);

          // Add AI reply to message queue so frontend sees it
          const aiMessage = {
            msgId: `ai_${Date.now()}`,
            uidFrom: accountId, // From our account
            idTo: isGroupMessage ? groupId : conversationId,
            groupId: isGroupMessage ? groupId : undefined, // Include groupId if it's a group message
            content: aiReply,
            ts: Date.now().toString(),
            type: 'text',
            dName: 'AI Assistant',
            timestamp: new Date().toISOString(),
            isAI: true, // Mark as AI-generated
            aiRole: result.role,
            aiIntent: result.intent
          };
          queue.push(aiMessage);
          messageQueues.set(accountId, queue);
        }

        // If AI suggested reply (for frontend to show)
        if (result.action === 'suggest' && result.aiResponse) {
          console.log(`[${accountId}] 💡 AI suggestion available (not auto-sent)`);
          
          // Store suggestion in a separate queue for frontend to retrieve
          // (We'll add this feature later)
        }

      } catch (aiError) {
        console.error(`[${accountId}] ❌ AI processing error:`, aiError.message);
        // Don't break the flow, message is already queued
      }
    });

    zalo.api.listener.on('error', (error) => {
      console.error(`[${accountId}] ❌ Listener error:`, error);
    });

    res.json({
      success: true,
      message: 'Listener started successfully'
    });

  } catch (error) {
    console.error('Start Listener Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 7b. Poll for new messages
app.get('/api/zalo/poll-messages/:accountId', (req, res) => {
  const { accountId } = req.params;

  try {
    const queue = messageQueues.get(accountId) || [];
    
    if (queue.length > 0) {
      console.log(`[${accountId}] 📤 Polling: Returning ${queue.length} messages`);
    }
    
    // Return all messages and clear queue
    messageQueues.set(accountId, []);
    
    res.json({
      success: true,
      messages: queue
    });
  } catch (error) {
    console.error('Poll Messages Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 8. Stop listener
app.post('/api/zalo/stop-listener', async (req, res) => {
  const { accountId } = req.body;

  if (!accountId) {
    return res.status(400).json({ error: 'accountId is required' });
  }

  try {
    const zalo = await getZaloInstance(accountId);
    
    if (zalo && zalo.api && zalo.api.listener) {
      zalo.api.listener.stop();
    }

    res.json({
      success: true,
      message: 'Listener stopped successfully'
    });

  } catch (error) {
    console.error('Stop Listener Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// 9. Delete account (remove credentials)
app.delete('/api/zalo/account/:accountId', async (req, res) => {
  const { accountId } = req.params;

  try {
    // Stop listener if running
    const zalo = await getZaloInstance(accountId);
    if (zalo && zalo.api && zalo.api.listener) {
      try {
        zalo.api.listener.stop();
      } catch (e) {
        console.log(`[${accountId}] Listener already stopped`);
      }
    }

    // Remove from instances map
    zaloInstances.delete(accountId);

    // Delete credentials file
    const credPath = getCredentialsPath(accountId);
    if (fs.existsSync(credPath)) {
      fs.unlinkSync(credPath);
      console.log(`[${accountId}] 🗑️ Credentials file deleted`);
    }

    // Clear message queue
    messageQueues.delete(accountId);

    res.json({
      success: true,
      message: 'Account deleted successfully'
    });

  } catch (error) {
    console.error('Delete Account Error:', error);
    res.status(500).json({ 
      success: false,
      error: error.message 
    });
  }
});

// Start server
app.listen(PORT, () => {
  console.log('='.repeat(60));
  console.log(`🚀 Zalo API Server is running on http://localhost:${PORT}`);
  console.log('='.repeat(60));
  console.log('\nAvailable endpoints:');
  console.log('  GET  /api/health');
  console.log('  GET  /api/zalo/auto-restore                 ← 🔄 Auto-login all');
  console.log('  POST /api/zalo/login-qr                     ← Start QR login');
  console.log('  GET  /api/zalo/login-status/:accountId     ← Poll status');
  console.log('  POST /api/zalo/login');
  console.log('  GET  /api/zalo/account-info/:accountId');
  console.log('  GET  /api/zalo/conversations/:accountId');
  console.log('  POST /api/zalo/send-message');
  console.log('  GET  /api/zalo/messages/:accountId/:conversationId');
  console.log('  POST /api/zalo/start-listener');
  console.log('  GET  /api/zalo/poll-messages/:accountId');
  console.log('  POST /api/zalo/stop-listener');
  console.log('  DELETE /api/zalo/account/:accountId');
  console.log('='.repeat(60));
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n⏹️  Shutting down server...');
  
  // Stop all listeners
  for (const [accountId, zalo] of zaloInstances) {
    if (zalo && zalo.api && zalo.api.listener) {
      console.log(`Stopping listener for account: ${accountId}`);
      zalo.api.listener.stop();
    }
  }
  
  process.exit(0);
});
