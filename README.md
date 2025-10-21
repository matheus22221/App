# Whop Integration App

Um aplicativo Node.js que integra Whop com Discord, Notion e Google Drive para liberar acessos automaticamente após compras aprovadas.

## 🚀 Funcionalidades

- ✅ **Webhook do Whop** - Recebe notificações de compras aprovadas
- ✅ **Validação de Assinatura** - Verifica a autenticidade dos webhooks
- ✅ **Integração Discord** - Atribui roles automaticamente
- ✅ **Integração Notion** - Cria páginas de acesso
- ✅ **Integração Google Drive** - Compartilha pastas com usuários
- ✅ **Mensagens de Boas-vindas** - Envia notificações personalizadas
- ✅ **Sistema de Logs** - Registra todas as operações
- ✅ **Interface Admin** - Painel web para configuração
- ✅ **Banco de Dados SQLite** - Armazena configurações e logs

## 📋 Pré-requisitos

- Node.js 18+
- Conta Whop com API habilitada
- Bot Discord (opcional)
- Conta Notion com API (opcional)
- Conta Google com Drive API (opcional)

## 🛠️ Instalação

### 1. Clone e Configure

```bash
# Clone o repositório
git clone <seu-repositorio>
cd whop-integration-app

# Execute o script de configuração
npm run setup

# Instale as dependências
npm install
```

### 2. Configure as Variáveis de Ambiente

Edite o arquivo `.env` com suas credenciais:

```env
# Whop Configuration
WHOP_API_KEY=sua_api_key_whop
NEXT_PUBLIC_WHOP_APP_ID=seu_app_id_whop
NEXT_PUBLIC_WHOP_AGENT_USER_ID=seu_agent_user_id
NEXT_PUBLIC_WHOP_COMPANY_ID=seu_company_id

# Server Configuration
PORT=3001
NODE_ENV=development
WHOP_WEBHOOK_SECRET=seu_webhook_secret

# Discord Configuration (opcional)
DISCORD_BOT_TOKEN=seu_bot_token_discord
DISCORD_GUILD_ID=seu_guild_id_discord

# Notion Configuration (opcional)
NOTION_API_KEY=seu_api_key_notion
NOTION_DATABASE_ID=seu_database_id_notion

# Google Drive Configuration (opcional)
GOOGLE_CLIENT_ID=seu_client_id_google
GOOGLE_CLIENT_SECRET=seu_client_secret_google
GOOGLE_REFRESH_TOKEN=seu_refresh_token_google
```

### 3. Configure as Integrações

#### Whop
1. Acesse [Whop Developers](https://whop.com/developers)
2. Crie um novo app ou selecione existente
3. Copie as credenciais para o arquivo `.env`
4. Configure o webhook URL: `https://seu-dominio.com/api/webhooks/whop`

#### Discord (Opcional)
1. Acesse [Discord Developer Portal](https://discord.com/developers/applications)
2. Crie um novo bot
3. Copie o token e adicione ao `.env`
4. Convide o bot para seu servidor
5. Copie o ID do servidor para `DISCORD_GUILD_ID`

#### Notion (Opcional)
1. Acesse [Notion Integrations](https://www.notion.so/my-integrations)
2. Crie uma nova integração
3. Copie a API key para o `.env`
4. Crie um banco de dados e copie o ID para `NOTION_DATABASE_ID`

#### Google Drive (Opcional)
1. Acesse [Google Cloud Console](https://console.developers.google.com/)
2. Ative a Google Drive API
3. Crie credenciais OAuth 2.0
4. Configure as credenciais no `.env`

### 4. Execute o Aplicativo

```bash
# Modo desenvolvimento
npm run dev

# Modo produção
npm start
```

## 🎯 Como Usar

### 1. Acesse o Painel Admin

Abra seu navegador em `http://localhost:3001`

### 2. Configure os Mapeamentos de Produtos

1. Vá para a aba "Mapeamentos"
2. Clique em "Novo Mapeamento"
3. Preencha:
   - **ID do Produto Whop**: ID do produto no Whop
   - **Nome do Produto**: Nome descritivo
   - **ID do Role Discord**: ID do role a ser atribuído (opcional)
   - **ID da Página Notion**: ID da página a ser criada (opcional)
   - **ID da Pasta Google Drive**: ID da pasta a ser compartilhada (opcional)
   - **Mensagem de Boas-vindas**: Mensagem personalizada

### 3. Configure as Mensagens

1. Vá para a aba "Configurações"
2. Edite a mensagem de boas-vindas padrão
3. Salve as configurações

### 4. Teste a Integração

1. Faça uma compra de teste no Whop
2. Verifique os logs no painel admin
3. Confirme se as integrações foram executadas

## 📊 Monitoramento

### Dashboard
- Estatísticas de compras processadas
- Status das integrações
- Compras recentes

### Logs
- Logs de webhooks recebidos
- Logs de processamento de compras
- Logs de integrações

### API Endpoints

```bash
# Health check
GET /health

# Dashboard
GET /api/admin/dashboard

# Mapeamentos
GET /api/admin/product-mappings
POST /api/admin/product-mappings
DELETE /api/admin/product-mappings/:id

# Configurações
GET /api/config
PUT /api/config

# Webhooks
POST /api/webhooks/whop
GET /api/webhooks/logs
```

## 🔧 Estrutura do Projeto

```
whop-integration-app/
├── src/
│   ├── services/          # Serviços de integração
│   │   ├── whopService.js
│   │   ├── discordService.js
│   │   ├── notionService.js
│   │   └── googleDriveService.js
│   ├── routes/            # Rotas da API
│   │   ├── webhooks.js
│   │   ├── admin.js
│   │   └── config.js
│   ├── database/          # Configuração do banco
│   │   └── init.js
│   ├── utils/             # Utilitários
│   │   └── logger.js
│   └── server.js          # Servidor principal
├── public/                # Interface web
│   └── index.html
├── scripts/               # Scripts de configuração
│   └── setup.js
├── data/                  # Banco de dados SQLite
├── logs/                  # Arquivos de log
└── package.json
```

## 🚨 Tratamento de Erros

O aplicativo possui tratamento robusto de erros:

- **Validação de Webhooks**: Verifica assinaturas
- **Retry Logic**: Tenta novamente em caso de falha
- **Logging Detalhado**: Registra todos os erros
- **Graceful Degradation**: Continua funcionando mesmo se uma integração falhar

## 🔒 Segurança

- Validação de assinatura de webhooks
- Rate limiting para APIs
- Sanitização de dados de entrada
- Logs de auditoria
- Headers de segurança

## 📈 Escalabilidade

- Banco de dados SQLite para desenvolvimento
- Fácil migração para PostgreSQL/MySQL
- Processamento assíncrono
- Sistema de filas (pode ser adicionado)

## 🧪 Testes

```bash
# Execute os testes
npm test

# Teste de webhook
curl -X POST http://localhost:3001/api/webhooks/test
```

## 🚀 Deploy

### Vercel
1. Conecte seu repositório
2. Configure as variáveis de ambiente
3. Deploy automático

### Heroku
1. Crie um app Heroku
2. Configure as variáveis de ambiente
3. Deploy via Git

### VPS
1. Configure um servidor Linux
2. Instale Node.js e PM2
3. Configure nginx como proxy reverso
4. Configure SSL

## 📝 Logs

Os logs são salvos em:
- `logs/combined.log` - Todos os logs
- `logs/error.log` - Apenas erros
- Console - Logs em tempo real

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature
3. Commit suas mudanças
4. Push para a branch
5. Abra um Pull Request

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

## 🆘 Suporte

- **Documentação**: [README.md](README.md)
- **Issues**: [GitHub Issues](https://github.com/seu-usuario/whop-integration-app/issues)
- **Discord**: [Servidor de Suporte](https://discord.gg/seu-servidor)

## 🔄 Changelog

### v1.0.0
- ✅ Integração com Whop
- ✅ Integração com Discord
- ✅ Integração com Notion
- ✅ Integração com Google Drive
- ✅ Interface web admin
- ✅ Sistema de logs
- ✅ Tratamento de erros

---

**Desenvolvido com ❤️ para automatizar seu negócio Whop**
