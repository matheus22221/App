const express = require('express');
const path = require('path');
const cors = require('cors');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware para permitir que o Express analise JSON
app.use(express.json());
// Middleware CORS (útil para desenvolvimento)
app.use(cors());

// Define a pasta 'public' como a pasta onde o Express deve procurar por arquivos estáticos (HTML, JS, CSS)
const publicPath = path.join(__dirname, '..', 'public');
app.use(express.static(publicPath));
console.log(`Servindo arquivos estáticos de: ${publicPath}`);

// ------------------------------------------
// 1. ROTA PRINCIPAL DO WHOP (GET)
// ------------------------------------------
// Quando o Whop carrega a experiência, ele faz um GET para esta rota.
app.get('/experiences/:experienceId', (req, res) => {
    const experienceId = req.params.experienceId;
    console.log(`Requisição Whop recebida para Experience ID: ${experienceId}. Retornando index.html.`);

    // Serve o index.html com dados do experienceId
    res.sendFile(path.join(publicPath, 'index.html'));
});

// ------------------------------------------
// 2. ROTA DE WEBHOOK DO WHOP (POST)
// ------------------------------------------
// O Whop envia webhooks POST para esta rota para notificar sobre compras.
app.post('/experiences/:experienceId', async (req, res) => {
    const experienceId = req.params.experienceId;
    const webhookData = req.body;
    const signature = req.headers['whop-signature'];

    console.log(`Webhook POST recebido para Experience ID: ${experienceId}`);
    console.log('Dados do Webhook:', webhookData);

    try {
        // Verificar assinatura do webhook (SEGURANÇA!)
        if (process.env.WHOP_WEBHOOK_SECRET && signature) {
            const expectedSignature = crypto
                .createHmac('sha256', process.env.WHOP_WEBHOOK_SECRET)
                .update(JSON.stringify(webhookData))
                .digest('hex');

            if (signature !== `sha256=${expectedSignature}`) {
                console.error('Assinatura de webhook inválida');
                return res.status(401).json({ error: 'Assinatura inválida' });
            }
        }

        // Processar webhook baseado no tipo de evento
        if (webhookData.type === 'purchase.approved') {
            await processPurchaseApproved(webhookData, experienceId);
        } else if (webhookData.type === 'purchase.cancelled') {
            await processPurchaseCancelled(webhookData, experienceId);
        } else if (webhookData.type === 'purchase.refunded') {
            await processPurchaseRefunded(webhookData, experienceId);
        }

        res.status(200).json({ success: true, message: "Webhook processado com sucesso" });
    } catch (error) {
        console.error('Erro ao processar webhook:', error);
        res.status(500).json({ error: 'Erro interno do servidor' });
    }
});

// ------------------------------------------
// 3. FUNÇÕES DE PROCESSAMENTO
// ------------------------------------------

async function processPurchaseApproved(webhookData, experienceId) {
    console.log('Processando compra aprovada:', webhookData);

    // Aqui você implementaria a lógica real:
    // 1. Buscar mapeamento do produto
    // 2. Executar ações de integração
    // 3. Registrar logs

    // Por enquanto, apenas log
    console.log(`Compra aprovada para produto ${webhookData.product_id} do usuário ${webhookData.user_id}`);
}

async function processPurchaseCancelled(webhookData, experienceId) {
    console.log('Processando compra cancelada:', webhookData);
    // Implementar lógica de cancelamento
}

async function processPurchaseRefunded(webhookData, experienceId) {
    console.log('Processando compra reembolsada:', webhookData);
    // Implementar lógica de reembolso
}

// ------------------------------------------
// 3. ROTAS DE API DO ADMIN (MOCK, para o Frontend)
// ------------------------------------------
// Estas rotas simulam o backend para que o Alpine.js não quebre ao tentar carregar dados.
app.get('/api/admin/dashboard', (req, res) => {
    // Retorna dados de exemplo para o dashboard
    res.status(200).json({ success: true, data: {
        stats: { total_purchases: 5, processed_purchases: 4, failed_purchases: 1 },
        integrations: { discord: { success: true }, notion: { success: false }, googleDrive: { success: true } },
        recentPurchases: [
            { id: 1, whop_purchase_id: 'whp_12345', user_email: 'user1@email.com', product_name: 'Produto VIP', status: 'processed', processed_at: Date.now() - 3600000 },
            { id: 2, whop_purchase_id: 'whp_12346', user_email: 'user2@email.com', product_name: 'Acesso Básico', status: 'failed', processed_at: Date.now() - 7200000 }
        ]
    }});
});

app.get('/api/admin/product-mappings', (req, res) => {
    // Retorna dados de mapeamento de exemplo
    res.status(200).json({ success: true, data: [
        { id: 'map_a', whop_product_id: 'prod_xyz', product_name: 'Produto VIP', discord_role_id: 'role_vip', notion_page_id: '', google_drive_folder_id: 'folder_g1', welcome_message: 'Bem-vindo ao VIP!' },
        { id: 'map_b', whop_product_id: 'prod_abc', product_name: 'Produto Básico', discord_role_id: 'role_basic', notion_page_id: 'page_basica', google_drive_folder_id: '', welcome_message: '' }
    ]});
});

app.post('/api/admin/product-mappings', (req, res) => {
    // Simula salvamento
    res.status(200).json({ success: true, message: "Mapeamento salvo com sucesso." });
});

app.delete('/api/admin/product-mappings/:id', (req, res) => {
    // Simula exclusão
    res.status(200).json({ success: true, message: "Mapeamento excluído com sucesso." });
});

app.get('/api/config', (req, res) => {
    // Retorna configuração de exemplo
    res.status(200).json({ success: true, data: { welcome_message: 'Olá, obrigado por sua compra!' }});
});

app.put('/api/config', (req, res) => {
    // Simula salvamento
    res.status(200).json({ success: true, message: "Configuração salva com sucesso." });
});


// Inicia o servidor
app.listen(PORT, () => {
    console.log(`Server Express rodando em http://localhost:${PORT}`);
});
