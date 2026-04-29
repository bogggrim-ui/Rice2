const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('==========================================');
    console.log('   🛠️  DANG TIEN HANH SUA LOI HE THONG');
console.log('==========================================');
console.log('');

const root = path.join(__dirname, '..');
const pathsToClear = ['.next', 'node_modules', 'package-lock.json'];

pathsToClear.forEach(p => {
  const fullPath = path.join(root, p);
  if (fs.existsSync(fullPath)) {
    console.log(`[>] Dang xoa ${p}...`);
    try {
      fs.rmSync(fullPath, { recursive: true, force: true });
    } catch (e) {
      console.error(`[!] Khong the xoa ${p}: ${e.message}`);
    }
  }
});

console.log('');
console.log('[>] Dang cai dat lai cac thu vien (npm install)...');
try {
  execSync('npm install', { cwd: root, stdio: 'inherit' });
  console.log('\n✅ Da sua loi xong! Bay gio ban hay chay lai file run-agri.');
} catch (error) {
  console.error('\n❌ Loi khi cai dat lai thu vien. Vui long kiem tra ket noi mang.');
}
