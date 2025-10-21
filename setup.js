#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Setting up your Whop Next.js App...\n');

// Check if .env.local exists
const envPath = path.join(process.cwd(), '.env.local');
if (!fs.existsSync(envPath)) {
  console.log('📝 Creating .env.local file...');
  fs.copyFileSync('env.example', '.env.local');
  console.log('✅ .env.local created! Please edit it with your Whop credentials.\n');
} else {
  console.log('✅ .env.local already exists.\n');
}

console.log('📋 Next steps:');
console.log('1. Edit .env.local with your Whop app credentials');
console.log('2. Run: npm install');
console.log('3. Run: npm run dev');
console.log('4. Open http://localhost:3000 in your browser\n');

console.log('🔗 Get your Whop credentials at: https://whop.com/developers');
console.log('📖 Read the README.md for detailed instructions\n');

console.log('🎉 Setup complete! Happy coding!');
