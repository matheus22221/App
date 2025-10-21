#!/bin/bash

echo "🚀 Instalando Whop Integration App..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para imprimir mensagens coloridas
print_message() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    print_error "Node.js não está instalado. Instale Node.js 18+ primeiro."
    exit 1
fi

# Verificar versão do Node.js
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    print_error "Node.js versão 18+ é necessário. Versão atual: $(node -v)"
    exit 1
fi

print_message "Node.js $(node -v) detectado"

# Instalar dependências
print_info "Instalando dependências..."
npm install

if [ $? -ne 0 ]; then
    print_error "Falha ao instalar dependências"
    exit 1
fi

print_message "Dependências instaladas com sucesso"

# Criar diretórios necessários
print_info "Criando diretórios..."
mkdir -p data logs public

# Copiar arquivo de configuração
if [ ! -f .env ]; then
    print_info "Criando arquivo .env..."
    cp env.example .env
    print_warning "Configure suas credenciais no arquivo .env"
fi

# Verificar se o arquivo .env tem as configurações necessárias
if ! grep -q "WHOP_API_KEY" .env; then
    print_warning "Configure WHOP_API_KEY no arquivo .env"
fi

if ! grep -q "DISCORD_BOT_TOKEN" .env; then
    print_warning "Configure DISCORD_BOT_TOKEN no arquivo .env (opcional)"
fi

if ! grep -q "NOTION_API_KEY" .env; then
    print_warning "Configure NOTION_API_KEY no arquivo .env (opcional)"
fi

if ! grep -q "GOOGLE_CLIENT_ID" .env; then
    print_warning "Configure GOOGLE_CLIENT_ID no arquivo .env (opcional)"
fi

print_message "Instalação concluída!"

echo ""
echo "🎯 PRÓXIMOS PASSOS:"
echo "1. Configure suas credenciais no arquivo .env"
echo "2. Execute: npm run dev"
echo "3. Acesse: http://localhost:3000"
echo "4. Configure os mapeamentos de produtos"
echo "5. Teste com uma compra real"

echo ""
echo "📚 DOCUMENTAÇÃO:"
echo "- README.md: Documentação completa"
echo "- GUIA_INSTALACAO.md: Guia do usuário"
echo "- WHOP_CONFIG.md: Configuração para venda"

echo ""
echo "🔗 LINKS ÚTEIS:"
echo "- Whop Developers: https://whop.com/developers"
echo "- Discord Developer Portal: https://discord.com/developers/applications"
echo "- Notion Integrations: https://www.notion.so/my-integrations"
echo "- Google Cloud Console: https://console.developers.google.com/"

echo ""
print_message "Whop Integration App instalado com sucesso! 🎉"
