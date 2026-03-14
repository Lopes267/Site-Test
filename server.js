// server.js
const express = require('express');
const bodyParser = require('body-parser'); // Para ler os dados do formulário
const bcrypt = require('bcryptjs'); // Para segurança de senhas
const path = require('path');
const db = require('./database'); // Nosso arquivo do banco de dados

const app = express();
const PORT = 3000;

// Configurações do Express
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json()); // NECESSÁRIO para ler o JSON enviado pelo fetch() do frontend

// Diz ao Express para servir a pasta 'public' onde ficarão os HTMLs e o CSS
app.use(express.static(path.join(__dirname, 'public')));


// --- Rotas HTTP Principais ---

// Rota GET /login - Retorna a página de login
app.get('/login', (req, res) => {
    res.sendFile('login.html', { root: path.join(__dirname, 'public') });
});

// Rota GET /register - Retorna a página de cadastro
app.get('/register', (req, res) => {
    res.sendFile('register.html', { root: path.join(__dirname, 'public') });
});


// Rota POST /register - O Formulário envia os dados para cá!
app.post('/register', async (req, res) => {
    const { username, password } = req.body;

    try {
        // Encriptar a senha (Criptografia salt round de 10)
        const hashedPassword = await bcrypt.hash(password, 10);

        // Inserir no banco de dados SQLite
        const sql = `INSERT INTO users (username, password) VALUES (?, ?)`;

        db.run(sql, [username, hashedPassword], function (err) {
            if (err) {
                // Se der erro (ex: usuário já existe)
                console.error(err.message);
                return res.send("<script>alert('Erro no cadastro. Talvez o usuário já exista!'); window.location.href='/register';</script>");
            }
            // Sucesso!
            res.send("<script>alert('Conta criada com sucesso!'); window.location.href='/login';</script>");
        });

    } catch {
        res.status(500).send("Erro no servidor");
    }
});


// Rota POST /login - Verifica as credenciais
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const sql = `SELECT * FROM users WHERE username = ?`;

    db.get(sql, [username], async (err, user) => {
        if (err) {
            console.error(err.message);
            return res.status(500).send("Erro no banco de dados");
        }

        if (!user) {
            // Se o usuário não existe no banco
            return res.send("<script>alert('Usuário não encontrado!'); window.location.href='/login';</script>");
        }

        try {
            // Compara a senha digitada com a senha Hash que está no banco de dados SQLite
            if (await bcrypt.compare(password, user.password)) {
                // Redireciona para a home page passando o nome do usuário na URL
                res.redirect(`/home.html?user=${user.username}`);
            } else {
                res.send("<script>alert('Senha Incorreta!'); window.location.href='/login';</script>");
            }
        } catch {
            res.status(500).send();
        }
    });
});


const { GoogleGenerativeAI } = require('@google/generative-ai');
// IMPORTANTE: Você precisa colocar sua chave real do Google Gemini aqui!
const genAI = new GoogleGenerativeAI("AIzaSyA0x6d_5k3Nlv-JSjDFd9OiEbxliyIfZOM");

// ... Rotas existentes ...

app.post('/api/ia', async (req, res) => {
    // Para ler o JSON que vem do React/HTML, precisamos de outro middleware no topo, mas podemos usar express.json()
    // Mas por via das dúvidas, vamos garantir que express.json() vai ler o body:
    const pergunta = req.body.pergunta;

    if (!pergunta) {
        return res.status(400).json({ resposta: "Sua pergunta veio vazia!" });
    }

    try {
        console.log("Recebi pergunta para a IA:", pergunta);
        // Pega o modelo Gemini text
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        // Manda gerar
        const result = await model.generateContent(pergunta);
        const respostaGerada = result.response.text();

        // Devolve pro HTML (JSON)
        res.json({ resposta: respostaGerada });
    } catch (erro) {
        console.error("Erro na IA:", erro);
        res.status(500).json({ resposta: "Desculpe, a inteligência artificial teve um erro ao processar. Cheque sua API Key no server.js!" });
    }
});

// Inicia o Servidor!
app.listen(PORT, () => {
    console.log(`Servidor rodando on-line em: http://localhost:${PORT}`);
    console.log(`Para fazer login, acesse: http://localhost:${PORT}/login`);
});
