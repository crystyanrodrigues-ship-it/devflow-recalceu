# DevFlow - Gestão de Projetos e Produtividade

**Aluno:** [COLOQUE SEU NOME COMPLETO AQUI]
**Turma:** [COLOQUE SUA TURMA AQUI]
**Curso:** Técnico em Desenvolvimento de Sistemas - SENAI/SC
**Unidade Curricular:** Programação de Aplicativos
**Docente:** Alceu Matteucci Junior

## Descrição do projeto

O DevFlow é uma aplicação web Full-Stack para gerenciar projetos. Dá para cadastrar, listar, editar e excluir projetos (CRUD) que ficam salvos em um banco MySQL, e a comunicação é feita por uma API REST feita em Node.js com Express.

Além do CRUD, a página tem:

- Contador de caracteres da descrição (limite de 140) que bloqueia o botão Salvar quando está vazia ou passou do limite
- Campo de chave de acesso com "olhinho" (mostra a chave enquanto o mouse está pressionado) e barra de força da chave (fraca, média e forte)
- Controle de orçamento com limite global de R$ 5.000,00, mostrando Total Alocado e Saldo Disponível, com tarja de alerta quando passa de 80% do limite
- Proteção anti-spam: depois de salvar, o botão fica bloqueado por 3 segundos
- Alternância entre modo claro e modo escuro
- Cronômetro Pomodoro (25 min, 5 min ou 1 min para teste) com Iniciar, Pausar e Reiniciar
- Contador de ciclos concluídos na sessão

## Tecnologias utilizadas

- HTML5, CSS3 e JavaScript (DOM, eventos e Fetch API)
- Node.js
- Express
- CORS
- mysql2
- MySQL

## Estrutura de pastas

```
devflow-recuperacao/
├── backend/
│   ├── server.js
│   ├── db.js
│   └── package.json
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── prints/
├── database.sql
├── .gitignore
└── README.md
```

## Como executar

### 1. Importar o banco de dados

Com o MySQL instalado e rodando, abra o terminal na pasta do projeto e execute:

```
mysql -u root -p < database.sql
```

Isso cria o banco `devflow_db` e a tabela `projetos`. Também dá para abrir o `database.sql` no MySQL Workbench e executar o script.

### 2. Configurar a senha do MySQL

O arquivo `backend/db.js` usa o usuário `root` e senha vazia. Se o seu MySQL tem senha, troque no arquivo ou defina a variável de ambiente `DB_PASSWORD` antes de iniciar o servidor.

### 3. Instalar as dependências e iniciar o servidor

```
cd backend
npm install
node server.js
```

Se aparecer `Servidor rodando em http://localhost:3000`, está funcionando.

### 4. Abrir o front-end

Abra o arquivo `frontend/index.html` no navegador (pode ser com a extensão Live Server do VS Code ou dando dois cliques no arquivo). O servidor do passo 3 precisa estar rodando.

## Rotas da API

| Método | Rota | Descrição | Status |
|--------|------|-----------|--------|
| GET | /projetos | Lista todos os projetos | 200 |
| POST | /projetos | Cadastra um projeto | 201 |
| PUT | /projetos/:id | Atualiza um projeto | 200 |
| DELETE | /projetos/:id | Exclui um projeto | 200 |

Se o `codigo` já existir no banco (restrição UNIQUE), a API responde com status **409** e uma mensagem em JSON, sem derrubar o servidor. Campos faltando retornam **400** e projeto inexistente retorna **404**.

## Prints da aplicação

### Modo claro

![Modo claro](prints/modo-claro.png)

### Modo escuro

![Modo escuro](prints/modo-escuro.png)
