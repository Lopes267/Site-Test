
const sqlite3 = require('sqlite3').verbose();

//conexao ao banco de dados do sql
const db = new sqlite3.Database('./login.db', (err) => {
    if (err) {
        console.error('Erro ao conectar ao banco de dados:', err.message);
    } else {
        console.log('Conectado ao banco de dados SQLite com sucesso.');
    }
});

// criacao de tabelas
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT NOT NULL UNIQUE,
            password TEXT NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error("Erro ao criar tabela:", err.message);
        } else {
            console.log("Tabela 'users' pronta para uso.");
        }
    });

    const sqlInsert = `INSERT OR IGNORE INTO users (username, password) VALUES (?, ?)`;
    db.run(sqlInsert, ['admin', '123456']);
});

module.exports = db;
