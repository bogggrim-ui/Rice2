const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const envPath = path.join(root, '.env');
const examplePath = path.join(root, '.env.example');

console.log('🔍 Checking environment setup...');

if (!fs.existsSync(envPath)) {
  if (fs.existsSync(examplePath)) {
    fs.copyFileSync(examplePath, envPath);
    console.log('✅ .env file created from .env.example');
  } else {
    console.warn('⚠️ .env.example not found, skipping auto-creation.');
  }
} else {
  console.log('ℹ️ .env file already exists.');
}
