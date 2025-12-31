import { useState, useEffect } from 'react';
import { useStore } from '../store';
import type { Platform } from '../types';
import { zaloService } from '../api/zaloService';
import { messengerService } from '../api/messengerService';

export default function LoginModal() {
  const { 
    showLoginModal, 
    setShowLoginModal, 
    addAccount,
    loginZaloQR,
    zaloQRCode,
    zaloLoginInProgress 
  } = useStore();
  const [platform, setPlatform] = useState<Platform>('zalo');
  const [name, setName] = useState('');
  const [accessToken, setAccessToken] = useState('');
  const [useRealAPI, setUseRealAPI] = useState(false);
  const [loginStep, setLoginStep] = useState<'form' | 'qr' | 'messenger-credentials'>('form');
  const [currentAccountId, setCurrentAccountId] = useState<string | null>(null);
  const [loginStatus, setLoginStatus] = useState<'generating' | 'ready' | 'scanning' | 'success' | 'error' | 'expired'>('generating');
  const [statusMessage, setStatusMessage] = useState('');
  
  // Messenger AppState
  const [messengerAppState, setMessengerAppState] = useState('');
  const [messengerLoading, setMessengerLoading] = useState(false);

  // Poll login status khi ở bước QR
  useEffect(() => {
    if (loginStep !== 'qr' || !currentAccountId) return;

    const pollInterval = setInterval(async () => {
      const result = await zaloService.getLoginStatus(currentAccountId);
      
      if (result.success && result.status) {
        setLoginStatus(result.status);

        // Update QR code nếu có (từ backend)
        if (result.qrCode && result.qrCode.image) {
          // Cập nhật QR vào store để có thể dùng
          useStore.setState({ zaloQRCode: result.qrCode.image });
        }

        switch (result.status) {
          case 'generating':
            setStatusMessage('Đang tạo mã QR...');
            break;
          case 'ready':
            setStatusMessage('Quét mã QR bằng app Zalo');
            break;
          case 'scanning':
            setStatusMessage('Đang xác thực...');
            break;
          case 'success':
            setStatusMessage('✅ Đăng nhập thành công!');
            clearInterval(pollInterval);
            // Update account status first (synchronous)
            useStore.getState().updateAccount(currentAccountId, {
              isConnected: true,
              useRealAPI: true,
              lastSync: new Date().toISOString()
            });
            // Now select account immediately after update
            useStore.getState().selectAccount(currentAccountId);
            // Close modal after showing success message
            setTimeout(() => handleClose(), 1500);
            break;
          case 'expired':
            setStatusMessage('⏰ QR đã hết hạn. Vui lòng thử lại.');
            clearInterval(pollInterval);
            break;
          case 'error':
            setStatusMessage('❌ Lỗi: ' + (result.error || 'Unknown error'));
            clearInterval(pollInterval);
            break;
        }
      }
    }, 1000); // Poll mỗi giây

    return () => clearInterval(pollInterval);
  }, [loginStep, currentAccountId]);

  if (!showLoginModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!name.trim()) {
      alert('Vui lòng nhập tên tài khoản');
      return;
    }

    const newAccount = {
      platform,
      name: name.trim(),
      accessToken: accessToken.trim() || undefined,
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=${platform === 'zalo' ? '0070f3' : '0084ff'}&color=fff`,
      isConnected: !!accessToken.trim(),
      lastSync: new Date().toISOString(),
      useRealAPI: useRealAPI,
    };

    await addAccount(newAccount);

    // Nếu chọn real Zalo API, chuyển sang bước QR login
    if (useRealAPI && platform === 'zalo') {
      // Get account ID just created (assume it's the last one)
      const accountId = `acc_${platform}_${Date.now()}`;
      setLoginStep('qr');
      
      // Trigger QR login
      const result = await loginZaloQR(accountId);
      if (!result.success) {
        alert('Lỗi đăng nhập Zalo: ' + result.error);
      }
    } else {
      // Reset form và đóng modal
      handleClose();
    }
  };

  const handleZaloQRLogin = async () => {
    if (!name.trim()) {
      alert('Vui lòng nhập tên tài khoản trước');
      return;
    }

    const accountId = `acc_zalo_${Date.now()}`;
    setCurrentAccountId(accountId);
    
    // Add account first with specific ID
    await addAccount({
      id: accountId,
      platform: 'zalo',
      name: name.trim(),
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0070f3&color=fff`,
      isConnected: false,
      lastSync: new Date().toISOString(),
      useRealAPI: true,
    });

    setLoginStep('qr');
    setLoginStatus('generating');
    setStatusMessage('Đang khởi tạo...');

    // Trigger QR login (non-blocking)
    const result = await loginZaloQR(accountId);
    if (!result.success) {
      alert('Lỗi khởi tạo QR: ' + result.error);
      setLoginStep('form');
      setCurrentAccountId(null);
    }
  };

  const handleMessengerLogin = async () => {
    if (!name.trim()) {
      alert('Vui lòng nhập tên tài khoản trước');
      return;
    }
    setLoginStep('messenger-credentials');
  };

  const handleMessengerAppStateUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      setMessengerAppState(text);
    } catch (error) {
      alert('❌ Không đọc được file: ' + (error instanceof Error ? error.message : 'Unknown error'));
    }
  };

  const handleMessengerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!messengerAppState.trim()) {
      alert('Vui lòng upload hoặc paste AppState');
      return;
    }

    setMessengerLoading(true);
    setStatusMessage('Đang xác thực AppState...');
    const accountId = `acc_messenger_${Date.now()}`;
    setCurrentAccountId(accountId);

    // Add account first (disconnected state)
    await addAccount({
      id: accountId,
      platform: 'messenger',
      name: name.trim(),
      avatarUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0084ff&color=fff`,
      isConnected: false,
      lastSync: new Date().toISOString(),
      useRealAPI: true,
    });

    try {
      // Parse and validate AppState
      let appState;
      try {
        appState = JSON.parse(messengerAppState);
      } catch {
        throw new Error('AppState không đúng định dạng JSON');
      }

      if (!Array.isArray(appState)) {
        throw new Error('AppState phải là một mảng');
      }

      // Send AppState to backend
      const response = await fetch('http://localhost:3001/api/messenger/login-appstate-manual', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accountId, appState }),
      });

      const result = await response.json();

      if (result.success && result.accountInfo) {
        // Update account to connected state
        useStore.getState().updateAccount(accountId, {
          isConnected: true,
          name: result.accountInfo.name || name.trim(),
          avatarUrl: result.accountInfo.profileUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=0084ff&color=fff`,
        });

        // Select the new account
        useStore.getState().selectAccount(accountId);
        
        setStatusMessage('✅ Đăng nhập thành công!');
        setTimeout(() => handleClose(), 1500);
      } else {
        // Remove failed account
        useStore.getState().removeAccount(accountId);
        alert('❌ Đăng nhập thất bại: ' + (result.error || 'Unknown error'));
        setMessengerLoading(false);
      }
    } catch (error) {
      // Remove failed account
      useStore.getState().removeAccount(accountId);
      alert('❌ Lỗi: ' + (error instanceof Error ? error.message : 'Unknown error'));
      setMessengerLoading(false);
    }
  };

  const handleClose = () => {
    setShowLoginModal(false);
    setPlatform('zalo');
    setName('');
    setAccessToken('');
    setUseRealAPI(false);
    setLoginStep('form');
    setMessengerAppState('');
    setMessengerLoading(false);
  };

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        className="bg-white rounded-lg shadow-xl max-w-md w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 id="modal-title" className="text-xl font-semibold text-gray-900">
            Thêm tài khoản
          </h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors text-2xl"
            aria-label="Đóng"
          >
            ✕
          </button>
        </div>

        {loginStep === 'qr' ? (
          // QR Code Step
          <div className="space-y-4">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-4">Quét mã QR để đăng nhập Zalo</h3>
              
              {/* Status Badge */}
              <div className="mb-4">
                <span className={`inline-block px-4 py-2 rounded-full text-sm font-medium ${
                  loginStatus === 'generating' ? 'bg-blue-100 text-blue-800' :
                  loginStatus === 'ready' ? 'bg-green-100 text-green-800' :
                  loginStatus === 'scanning' ? 'bg-yellow-100 text-yellow-800' :
                  loginStatus === 'success' ? 'bg-green-100 text-green-800' :
                  loginStatus === 'expired' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {statusMessage}
                </span>
              </div>

              {(loginStatus === 'generating' || (zaloLoginInProgress && !zaloQRCode)) && (
                <div className="flex flex-col items-center gap-4">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div>
                  <p className="text-gray-600">Đang tạo mã QR...</p>
                </div>
              )}

              {zaloQRCode && loginStatus !== 'success' && loginStatus !== 'expired' && loginStatus !== 'error' && (
                <div className="space-y-4">
                  <img 
                    src={zaloQRCode.startsWith('data:') ? zaloQRCode : `data:image/png;base64,${zaloQRCode}`} 
                    alt="Zalo QR Code" 
                    className="mx-auto w-64 h-64 border-2 border-gray-300 rounded-lg"
                  />
                  <div className="text-sm text-gray-600 space-y-2">
                    <p>📱 Mở app Zalo trên điện thoại</p>
                    <p>👤 Vào Cá nhân → Quét mã QR</p>
                    <p>✅ Quét mã và xác nhận đăng nhập</p>
                  </div>
                </div>
              )}

              {loginStatus === 'success' && (
                <div className="flex flex-col items-center gap-4">
                  <div className="text-6xl">✅</div>
                  <p className="text-green-600 font-semibold">Đăng nhập thành công!</p>
                </div>
              )}

              {(loginStatus === 'expired' || loginStatus === 'error') && (
                <div className="flex flex-col items-center gap-4">
                  <div className="text-6xl">⚠️</div>
                  <p className="text-red-600 font-semibold">{statusMessage}</p>
                  <button
                    onClick={() => {
                      setLoginStep('form');
                      setCurrentAccountId(null);
                    }}
                    className="px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
                  >
                    Thử lại
                  </button>
                </div>
              )}
            </div>

            {loginStatus !== 'success' && loginStatus !== 'expired' && loginStatus !== 'error' && (
              <button
                type="button"
                onClick={handleClose}
                className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Hủy
              </button>
            )}
          </div>
        ) : loginStep === 'messenger-credentials' ? (
          // Messenger AppState Upload Step
          <form onSubmit={handleMessengerSubmit} className="space-y-4">
            <div>
              <h3 className="text-lg font-semibold mb-2">Đăng nhập Facebook Messenger</h3>
              <p className="text-sm text-gray-600 mb-4">
                Upload file AppState hoặc paste JSON cookies từ browser
              </p>
            </div>

            <div className="space-y-3">
              {/* File Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📁 Upload file AppState (JSON)
                </label>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleMessengerAppStateUpload}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                  disabled={messengerLoading}
                />
              </div>

              {/* Divider */}
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">hoặc</span>
                </div>
              </div>

              {/* Manual Paste */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📋 Paste AppState JSON
                </label>
                <textarea
                  value={messengerAppState}
                  onChange={(e) => setMessengerAppState(e.target.value)}
                  placeholder='[{"key":"c_user","value":"...","domain":".facebook.com"}, ...]'
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-xs"
                  rows={8}
                  disabled={messengerLoading}
                />
              </div>
            </div>

            {/* Instructions */}
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-xs text-blue-900 font-medium mb-2">📖 Hướng dẫn lấy AppState:</p>
              <ol className="text-xs text-blue-800 space-y-1 ml-4 list-decimal">
                <li>Cài extension <strong>EditThisCookie</strong> (Chrome) hoặc <strong>Cookie-Editor</strong> (Firefox)</li>
                <li>Đăng nhập <strong>facebook.com</strong> trên browser</li>
                <li>Click extension → <strong>Export</strong> → Copy JSON</li>
                <li>Paste vào ô trên hoặc lưu thành file .json</li>
              </ol>
              <a 
                href="https://chrome.google.com/webstore/detail/editthiscookie/fngmhnnpilhplaeedifhccceomclgfbg"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 hover:underline mt-2 inline-block"
              >
                → Tải EditThisCookie cho Chrome
              </a>
            </div>

            {/* Status Message */}
            {messengerLoading && (
              <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-yellow-600"></div>
                  <p className="text-sm text-yellow-800">{statusMessage}</p>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  setLoginStep('form');
                  setMessengerAppState('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                disabled={messengerLoading}
              >
                Quay lại
              </button>
              
              <button
                type="submit"
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center gap-2"
                disabled={messengerLoading || !messengerAppState.trim()}
              >
                {messengerLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Đang xác thực...
                  </>
                ) : (
                  '🔐 Đăng nhập'
                )}
              </button>
            </div>
          </form>
        ) : (
          // Form Step
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nền tảng
              </label>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              >
                <option value="zalo">Zalo</option>
                <option value="messenger">Facebook Messenger</option>
              </select>
            </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tên tài khoản <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ví dụ: Tài khoản công việc"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              required
            />
          </div>

            {/* Zalo: Option để dùng Real API */}
            {platform === 'zalo' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={useRealAPI}
                    onChange={(e) => setUseRealAPI(e.target.checked)}
                    className="w-4 h-4 text-primary-500"
                  />
                  <span className="text-sm font-medium text-blue-900">
                    🔐 Sử dụng Zalo API thật (đăng nhập QR)
                  </span>
                </label>
                <p className="text-xs text-blue-700 mt-1 ml-6">
                  Kết nối tài khoản Zalo thực tế để lấy tin nhắn và bạn bè
                </p>
              </div>
            )}

            {/* Messenger: Luôn dùng Real API */}
            {platform === 'messenger' && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={true}
                    disabled
                    className="w-4 h-4 text-blue-500"
                  />
                  <span className="text-sm font-medium text-blue-900">
                    🔐 Đăng nhập Facebook bằng AppState
                  </span>
                </div>
                <p className="text-xs text-blue-700 mt-1 ml-6">
                  An toàn hơn email/password - Giống QR Code của Zalo
                </p>
              </div>
            )}

            {!useRealAPI && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Access Token (tùy chọn)
                </label>
                <input
                  type="password"
                  value={accessToken}
                  onChange={(e) => setAccessToken(e.target.value)}
                  placeholder="Nhập token để demo"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Để trống nếu chỉ dùng mock data
                </p>
              </div>
            )}

            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Hủy
              </button>
              
              {useRealAPI && platform === 'zalo' ? (
                <button
                  type="button"
                  onClick={handleZaloQRLogin}
                  className="flex-1 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors font-medium"
                >
                  🔐 Đăng nhập QR
                </button>
              ) : platform === 'messenger' ? (
                <button
                  type="button"
                  onClick={handleMessengerLogin}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                >
                  🔐 Đăng nhập Messenger
                </button>
              ) : (
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors font-medium"
                >
                  Thêm
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
