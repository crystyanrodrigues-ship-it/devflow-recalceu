const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
const PORTA = 3000;

// middlewares
app.use(cors());          // libera o front-end acessar a API
app.use(express.json());  // permite ler o req.body em JSON

// função pra conferir se veio tudo no body
function dadosValidos(body) {
    const { codigo, titulo, descricao, orcamento, chave_acesso } = body;
    if (!codigo || !titulo || !descricao || !chave_acesso) {
        return false;
    }
    if (orcamento === undefined || orcamento === null || orcamento === '' || isNaN(Number(orcamento))) {
        return false;
    }
    if (descricao.length > 140) {
        return false;
    }
    return true;
}

// LISTAR todos os projetos
app.get('/projetos', (req, res) => {
    db.query('SELECT * FROM projetos ORDER BY id', (erro, resultados) => {
        if (erro) {
            console.log(erro);
            return res.status(500).json({ erro: 'Erro ao buscar os projetos.' });
        }
        res.status(200).json(resultados);
    });
});

// CADASTRAR projeto
app.post('/projetos', (req, res) => {
    if (!dadosValidos(req.body)) {
        return res.status(400).json({ erro: 'Dados inválidos ou faltando campos.' });
    }

    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;

    const sql = 'INSERT INTO projetos (codigo, titulo, descricao, orcamento, chave_acesso) VALUES (?, ?, ?, ?, ?)';

    db.query(sql, [codigo, titulo, descricao, orcamento, chave_acesso], (erro, resultado) => {
        if (erro) {
            // codigo repetido (UNIQUE)
            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Já existe um projeto com o código ' + codigo + '.' });
            }
            console.log(erro);
            return res.status(500).json({ erro: 'Erro ao cadastrar o projeto.' });
        }
        res.status(201).json({ mensagem: 'Projeto cadastrado com sucesso!', id: resultado.insertId });
    });
});

// ATUALIZAR projeto
app.put('/projetos/:id', (req, res) => {
    if (!dadosValidos(req.body)) {
        return res.status(400).json({ erro: 'Dados inválidos ou faltando campos.' });
    }

    const id = req.params.id;
    const { codigo, titulo, descricao, orcamento, chave_acesso } = req.body;

    const sql = 'UPDATE projetos SET codigo = ?, titulo = ?, descricao = ?, orcamento = ?, chave_acesso = ? WHERE id = ?';

    // a ordem tem que ser a mesma dos "?" do SQL, com o id por último
    const valores = [codigo, titulo, descricao, orcamento, chave_acesso];

    db.query(sql, [...valores, id], (erro, resultado) => {
        if (erro) {
            if (erro.code === 'ER_DUP_ENTRY') {
                return res.status(409).json({ erro: 'Já existe um projeto com o código ' + codigo + '.' });
            }
            console.log(erro);
            return res.status(500).json({ erro: 'Erro ao atualizar o projeto.' });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }
        res.status(200).json({ mensagem: 'Projeto atualizado com sucesso!' });
    });
});

// EXCLUIR projeto
app.delete('/projetos/:id', (req, res) => {
    const id = req.params.id;

    db.query('DELETE FROM projetos WHERE id = ?', [id], (erro, resultado) => {
        if (erro) {
            console.log(erro);
            return res.status(500).json({ erro: 'Erro ao excluir o projeto.' });
        }
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: 'Projeto não encontrado.' });
        }
        res.status(200).json({ mensagem: 'Projeto excluído com sucesso!' });
    });
});

app.listen(PORTA, () => {
    console.log('Servidor rodando em http://localhost:' + PORTA);
});
