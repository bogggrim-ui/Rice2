const { execSync } = require('child_process');
const os = require('os');

console.log('🔍 Kiểm tra môi trường Docker...');

try {
  // Check if docker is installed
  execSync('docker --version', { stdio: 'ignore' });
} catch (error) {
  console.error('\n❌ Không tìm thấy Docker trên máy của bạn!');
  console.error('Vui lòng cài đặt Docker Desktop trước khi tiếp tục.');
  if (os.platform() === 'win32') {
    console.error('👉 Tải cho Windows: https://docs.docker.com/desktop/install/windows-install/');
  } else if (os.platform() === 'darwin') {
    console.error('👉 Tải cho macOS: https://docs.docker.com/desktop/install/mac-install/');
  } else {
    console.error('👉 Tải Docker: https://docs.docker.com/get-docker/');
  }
  console.error('\nSau khi cài đặt xong, hãy mở Docker Desktop và chạy lại lệnh này.\n');
  process.exit(1);
}

try {
  // Check if docker-compose is installed (v1 or v2)
  try {
    execSync('docker compose version', { stdio: 'ignore' });
  } catch (e) {
    execSync('docker-compose --version', { stdio: 'ignore' });
  }
} catch (error) {
  console.error('\n❌ Không tìm thấy Docker Compose!');
  console.error('Vui lòng kiểm tra lại cài đặt Docker Desktop của bạn.\n');
  process.exit(1);
}

console.log('✅ Đã tìm thấy Docker & Docker Compose.');
console.log('🚀 Đang khởi động Database & pgAdmin...');

try {
  // Start docker-compose
  execSync('docker compose up -d', { stdio: 'inherit' });
  console.log('\n✅ Môi trường đã sẵn sàng!');
  console.log('👉 PostgreSQL chạy ở cổng 5432');
  console.log('👉 pgAdmin chạy ở cổng http://localhost:5050 (Tài khoản: admin@agrisystem.local / admin123)\n');
} catch (error) {
  console.error('\n❌ Có lỗi xảy ra khi khởi động Docker Compose.');
  console.error('Vui lòng đảm bảo Docker Desktop đang chạy và không có cổng nào bị xung đột (5432, 5050).\n');
  process.exit(1);
}
