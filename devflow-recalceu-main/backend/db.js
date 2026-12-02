// Conexão com o MySQL
const mysql = require('mysql2');

// Se a sua senha do MySQL for diferente, troque aqui
const db = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: process.env.DB_PASSWORD || '',
    database: 'devflow_db'
});

module.exports = db;
