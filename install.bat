@echo off
chcp 65001 >nul
echo 🚀 Instalando Whop Integration App...

:: Verificar se Node.js está instalado
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js não está instalado. Instale Node.js 18+ primeiro.
    echo 📥 Download: https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js detectado
node --version

:: Instalar dependências
echo ℹ️  Instalando dependências...
call npm install

if %errorlevel% neq 0 (
    echo ❌ Falha ao instalar dependências
    pause
    exit /b 1
)

echo ✅ Dependências instaladas com sucesso

:: Criar diretórios necessários
echo ℹ️  Criando diretórios...
if not exist "data" mkdir data
if not exist "logs" mkdir logs
if not exist "public" mkdir public

:: Copiar arquivo de configuração
if not exist ".env" (
    echo ℹ️  Criando arquivo .env...
    copy env.example .env
    echo ⚠️  Configure suas credenciais no arquivo .env
)

echo ✅ Instalação concluída!

echo.
echo 🎯 PRÓXIMOS PASSOS:
echo 1. Configure suas credenciais no arquivo .env
echo 2. Execute: npm run dev
echo 3. Acesse: http://localhost:3000
echo 4. Configure os mapeamentos de produtos
echo 5. Teste com uma compra real

echo.
echo 📚 DOCUMENTAÇÃO:
echo - README.md: Documentação completa
echo - GUIA_INSTALACAO.md: Guia do usuário
echo - WHOP_CONFIG.md: Configuração para venda

echo.
echo 🔗 LINKS ÚTEIS:
echo - Whop Developers: https://whop.com/developers
echo - Discord Developer Portal: https://discord.com/developers/applications
echo - Notion Integrations: https://www.notion.so/my-integrations
echo - Google Cloud Console: https://console.developers.google.com/

echo.
echo ✅ Whop Integration App instalado com sucesso! 🎉
pause
