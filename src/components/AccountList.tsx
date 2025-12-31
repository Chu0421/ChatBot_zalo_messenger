import { useEffect } from 'react';
import { useStore } from '../store';
import type { Platform } from '../types';

export default function AccountList() {
  const {
    accounts,
    selectedAccountId,
    selectAccount,
    isLoadingAccounts,
    loadAccounts,
    setShowLoginModal,
    removeAccount,
  } = useStore();

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  const getPlatformIcon = (platform: Platform) => {
    switch (platform) {
      case 'zalo':
        return '🔵';
      case 'messenger':
        return '💬';
      default:
        return '📱';
    }
  };

  const getPlatformColor = (platform: Platform) => {
    switch (platform) {
      case 'zalo':
        return 'bg-blue-500';
      case 'messenger':
        return 'bg-blue-600';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <div className="w-64 border-r border-gray-200 bg-white flex flex-col">
      <div className="px-4 py-4 border-b border-gray-200">
        <h2 className="font-semibold text-lg text-gray-900 mb-3">Tài khoản</h2>
        <button
          onClick={() => setShowLoginModal(true)}
          className="w-full px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors text-sm font-medium"
        >
          + Thêm tài khoản
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {isLoadingAccounts ? (
          <div className="flex items-center justify-center p-6">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
          </div>
        ) : accounts.length === 0 ? (
          <div className="p-6 text-center">
            <p className="text-gray-500 text-sm">
              Chưa có tài khoản nào. Thêm tài khoản để bắt đầu!
            </p>
          </div>
        ) : (
          accounts.map((account) => (
            <div
              key={account.id}
              onClick={() => selectAccount(account.id)}
              className={`w-full px-4 py-3 flex items-start gap-3 hover:bg-gray-50 transition-colors cursor-pointer border-b border-gray-100 ${
                selectedAccountId === account.id
                  ? 'bg-primary-50 border-l-4 border-l-primary-500'
                  : ''
              }`}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  selectAccount(account.id);
                }
              }}
              aria-label={`Select ${account.name} account`}
            >
              <div className="relative">
                {account.avatarUrl ? (
                  <img
                    src={account.avatarUrl}
                    alt={account.name}
                    className="w-12 h-12 rounded-full"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-full bg-gray-300 flex items-center justify-center text-2xl">
                    {getPlatformIcon(account.platform)}
                  </div>
                )}
                
                <div
                  className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${
                    account.isConnected ? 'bg-green-500' : 'bg-gray-400'
                  }`}
                  title={account.isConnected ? 'Đã kết nối' : 'Chưa kết nối'}
                />
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {account.name}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={`inline-block px-2 py-0.5 ${getPlatformColor(
                      account.platform
                    )} text-white text-xs rounded uppercase font-medium`}
                  >
                    {account.platform}
                  </span>
                  {account.lastSync && (
                    <span className="text-xs text-gray-500">
                      Đã đồng bộ
                    </span>
                  )}
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm(`Xóa tài khoản "${account.name}"?`)) {
                    removeAccount(account.id);
                  }
                }}
                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Xóa tài khoản"
                aria-label={`Xóa tài khoản ${account.name}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
