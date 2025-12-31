/**
 * Script để import Messenger AppState từ browser cookies
 * Chạy: node scripts/import-messenger-appstate.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise((resolve) => rl.question(query, resolve));
}

async function main() {
  console.log('╔════════════════════════════════════════════════════════════╗');
  console.log('║   Facebook Messenger AppState Importer                    ║');
  console.log('╚════════════════════════════════════════════════════════════╝\n');

  console.log('📋 Hướng dẫn:');
  console.log('1. Đăng nhập Facebook trên browser (Chrome/Firefox)');
  console.log('2. Cài extension: EditThisCookie (Chrome) hoặc Cookie-Editor (Firefox)');
  console.log('3. Mở facebook.com → Click extension → Export cookies');
  console.log('4. Copy toàn bộ JSON và paste vào đây\n');

  const accountName = await question('Tên tài khoản (vd: FB Chính): ');
  
  console.log('\n📎 Paste toàn bộ JSON cookies (nhấn Enter 2 lần để kết thúc):\n');
  
  let cookiesJson = '';
  
  // Read multi-line input
  const readInput = () => {
    return new Promise((resolve) => {
      let emptyLines = 0;
      rl.on('line', (line) => {
        if (line.trim() === '') {
          emptyLines++;
          if (emptyLines >= 2) {
            resolve();
          }
        } else {
          emptyLines = 0;
          cookiesJson += line + '\n';
        }
      });
    });
  };

  await readInput();

  try {
    // Parse cookies
    const cookies = JSON.parse(cookiesJson.trim());
    
    if (!Array.isArray(cookies)) {
      throw new Error('Invalid cookies format. Expected an array.');
    }

    // Convert to AppState format
    const appState = cookies.map(cookie => ({
      key: cookie.name,
      value: cookie.value,
      domain: cookie.domain || '.facebook.com',
      path: cookie.path || '/',
      hostOnly: cookie.hostOnly || false,
      creation: cookie.creation || new Date().toISOString(),
      lastAccessed: cookie.lastAccessed || new Date().toISOString()
    }));

    // Save to credentials folder
    const accountId = `acc_messenger_${Date.now()}`;
    const credentialsDir = path.join(__dirname, '../server/credentials');
    
    if (!fs.existsSync(credentialsDir)) {
      fs.mkdirSync(credentialsDir, { recursive: true });
    }

    const appStatePath = path.join(credentialsDir, `messenger_${accountId}.json`);
    fs.writeFileSync(appStatePath, JSON.stringify(appState, null, 2));

    console.log('\n✅ AppState đã được lưu thành công!');
    console.log(`📁 File: ${appStatePath}`);
    console.log(`🆔 Account ID: ${accountId}`);
    console.log(`📝 Tên: ${accountName}`);
    console.log('\n🚀 Bây giờ bạn có thể:');
    console.log('1. Refresh trang web');
    console.log('2. Tài khoản Messenger sẽ tự động xuất hiện');
    console.log('3. Hoặc restart server: npm run dev:server\n');

  } catch (error) {
    console.error('\n❌ Lỗi:', error.message);
    console.error('Đảm bảo bạn đã copy đúng JSON từ cookie editor\n');
  }

  rl.close();
}

main().catch(console.error);
