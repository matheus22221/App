# Guia de Deploy - Whop Integration App

Este guia explica como fazer deploy do Whop Integration App em diferentes plataformas.

## 🚀 Deploy Rápido

### 1. Vercel (Recomendado)

```bash
# Instale o Vercel CLI
npm i -g vercel

# Faça login
vercel login

# Deploy
vercel

# Configure as variáveis de ambiente
vercel env add WHOP_API_KEY
vercel env add DISCORD_BOT_TOKEN
# ... outras variáveis
```

### 2. Heroku

```bash
# Instale o Heroku CLI
# https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Crie o app
heroku create whop-integration-app

# Configure as variáveis
heroku config:set WHOP_API_KEY=sua_api_key
heroku config:set DISCORD_BOT_TOKEN=seu_bot_token
# ... outras variáveis

# Deploy
git push heroku main
```

### 3. Railway

```bash
# Instale o Railway CLI
npm install -g @railway/cli

# Login
railway login

# Deploy
railway up
```

## 🐳 Deploy com Docker

### 1. Build da Imagem

```bash
# Build
docker build -t whop-integration-app .

# Run
docker run -p 3001:3001 --env-file .env whop-integration-app
```

### 2. Docker Compose

```bash
# Start
docker-compose up -d

# Stop
docker-compose down
```

## 🖥️ Deploy em VPS

### 1. Preparação do Servidor

```bash
# Atualize o sistema
sudo apt update && sudo apt upgrade -y

# Instale Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# Instale PM2
sudo npm install -g pm2

# Instale Nginx
sudo apt install nginx -y
```

### 2. Configuração do App

```bash
# Clone o repositório
git clone <seu-repositorio>
cd whop-integration-app

# Instale dependências
npm install

# Configure as variáveis de ambiente
cp env.example .env
nano .env

# Configure o PM2
pm2 start ecosystem.config.js --env production
pm2 save
pm2 startup
```

### 3. Configuração do Nginx

```bash
# Copie a configuração
sudo cp nginx.conf /etc/nginx/sites-available/whop-app
sudo ln -s /etc/nginx/sites-available/whop-app /etc/nginx/sites-enabled/

# Configure SSL (Let's Encrypt)
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d seu-dominio.com

# Reinicie o Nginx
sudo systemctl restart nginx
```

## 🔧 Configurações de Produção

### 1. Variáveis de Ambiente

```env
NODE_ENV=production
PORT=3001
WHOP_API_KEY=sua_api_key_producao
WHOP_WEBHOOK_SECRET=seu_webhook_secret_producao
# ... outras variáveis
```

### 2. Configuração do Whop

1. Acesse [Whop Developers](https://whop.com/developers)
2. Configure o webhook URL: `https://seu-dominio.com/api/webhooks/whop`
3. Ative os eventos: `purchase.approved`, `purchase.cancelled`, `purchase.refunded`

### 3. Monitoramento

```bash
# PM2 logs
pm2 logs whop-integration-app

# PM2 monitor
pm2 monit

# Restart
pm2 restart whop-integration-app
```

## 🔒 Segurança

### 1. Firewall

```bash
# Configure UFW
sudo ufw allow 22
sudo ufw allow 80
sudo ufw allow 443
sudo ufw enable
```

### 2. SSL/TLS

- Use Let's Encrypt para certificados gratuitos
- Configure HSTS headers
- Force HTTPS redirects

### 3. Rate Limiting

- Configure rate limiting no Nginx
- Use PM2 com cluster mode para alta disponibilidade

## 📊 Monitoramento e Logs

### 1. Logs

```bash
# Logs da aplicação
tail -f logs/combined.log

# Logs do PM2
pm2 logs

# Logs do Nginx
sudo tail -f /var/log/nginx/access.log
```

### 2. Métricas

- Use PM2 Plus para monitoramento
- Configure alertas para falhas
- Monitore uso de CPU e memória

## 🚨 Troubleshooting

### 1. App não inicia

```bash
# Verifique os logs
pm2 logs whop-integration-app

# Verifique as variáveis de ambiente
pm2 env 0

# Restart
pm2 restart whop-integration-app
```

### 2. Webhook não funciona

```bash
# Teste o endpoint
curl -X POST https://seu-dominio.com/api/webhooks/test

# Verifique os logs de webhook
grep "webhook" logs/combined.log
```

### 3. Integrações falham

```bash
# Teste as conexões
curl https://seu-dominio.com/api/admin/discord/test
curl https://seu-dominio.com/api/admin/notion/test
curl https://seu-dominio.com/api/admin/google-drive/test
```

## 🔄 Backup e Restore

### 1. Backup do Banco

```bash
# Backup
cp data/app.db backup/app-$(date +%Y%m%d).db

# Restore
cp backup/app-20231201.db data/app.db
```

### 2. Backup das Configurações

```bash
# Backup
tar -czf backup/config-$(date +%Y%m%d).tar.gz .env ecosystem.config.js nginx.conf
```

## 📈 Escalabilidade

### 1. Load Balancer

```nginx
upstream whop_app {
    server 127.0.0.1:3001;
    server 127.0.0.1:3002;
    server 127.0.0.1:3003;
}
```

### 2. Database

- Migre para PostgreSQL para produção
- Configure replicação de leitura
- Use Redis para cache

### 3. CDN

- Use CloudFlare para CDN
- Configure cache de assets estáticos
- Use edge locations para baixa latência

---

**Dicas de Produção:**
- Sempre teste em ambiente de staging primeiro
- Configure backups automáticos
- Monitore logs regularmente
- Mantenha as dependências atualizadas
- Use HTTPS em produção
