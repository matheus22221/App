#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando Whop Integration App...\n');

// Create necessary directories
const directories = [
  'data',
  'logs',
  'public'
];

directories.forEach(dir => {
  const dirPath = path.join(process.cwd(), dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
    console.log(`✅ Diretório criado: ${dir}`);
  } else {
    console.log(`✅ Diretório já existe: ${dir}`);
  }
});

// Check if .env exists
const envPath = path.join(process.cwd(), '.env');
if (!fs.existsSync(envPath)) {
  console.log('📝 Criando arquivo .env...');
  fs.copyFileSync('env.example', '.env');
  console.log('✅ Arquivo .env criado! Configure suas credenciais.');
} else {
  console.log('✅ Arquivo .env já existe.');
}

console.log('\n📋 Próximos passos:');
console.log('1. Configure suas credenciais no arquivo .env');
console.log('2. Execute: npm install');
console.log('3. Execute: npm run dev');
console.log('4. Acesse: http://localhost:3001');
console.log('5. Configure os mapeamentos de produtos no painel admin\n');

console.log('🔗 Links úteis:');
console.log('- Discord Bot: https://discord.com/developers/applications');
console.log('- Notion API: https://www.notion.so/my-integrations');
console.log('- Google Drive API: https://console.developers.google.com/');
console.log('- Whop API: https://whop.com/developers\n');

console.log('📖 Leia o README.md para instruções detalhadas\n');

console.log('🎉 Configuração concluída!');
