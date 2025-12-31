import { useEffect } from 'react';
import AccountList from './components/AccountList';
import ConversationList from './components/ConversationList';
import ChatWindow from './components/ChatWindow';
import LoginModal from './components/LoginModal';
import { useStore } from './store';

function App() {
  const { loadAccounts } = useStore();

  // Load accounts on app start
  useEffect(() => {
    loadAccounts();
  }, [loadAccounts]);

  return (
    <div className="h-screen flex bg-gray-100">
      {/* Account List - Left Column */}
      <AccountList />

      {/* Conversation List - Middle Column */}
      <ConversationList />

      {/* Chat Window - Right Column */}
      <ChatWindow />

      {/* Login Modal */}
      <LoginModal />
    </div>
  );
}

export default App;
