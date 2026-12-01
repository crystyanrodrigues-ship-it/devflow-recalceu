// ==========================================
// DevFlow - script do front-end
// ==========================================

const API_URL = 'http://localhost:3000/projetos';

// limite global de orçamento
const LIMITE_ORCAMENTO = 5000;
const PERCENTUAL_ALERTA = 0.8; // 80%

// ---------- elementos da página ----------
const formProjeto = document.getElementById('formProjeto');
const inputId = document.getElementById('projetoId');
const inputCodigo = document.getElementById('codigo');
const inputTitulo = document.getElementById('titulo');
const inputDescricao = document.getElementById('descricao');
const inputOrcamento = document.getElementById('orcamento');
const inputChave = document.getElementById('chave');
const btnSalvar = document.getElementById('btnSalvar');
const btnCancelar = document.getElementById('btnCancelar');
const tituloForm = document.getElementById('tituloForm');
const mensagem = document.getElementById('mensagem');
const contador = document.getElementById('contador');
const btnOlho = document.getElementById('btnOlho');
const barraForca = document.getElementById('barraForca');
const textoForca = document.getElementById('textoForca');
const tabelaProjetos = document.getElementById('tabelaProjetos');
const tarja = document.getElementById('tarja');
const btnTema = document.getElementById('btnTema');

// lista de projetos que veio da API (guardo aqui pra usar no editar e no total)
let projetos = [];
let totalAlocado = 0;

// ==========================================
// Mensagens
// ==========================================
function mostrarMensagem(texto, tipo) {
    mensagem.textContent = texto;
    mensagem.className = tipo; // 'sucesso' ou 'erro'
}

function formatarDinheiro(valor) {
    return 'R$ ' + valor.toFixed(2);
}

// ==========================================
// Contador de caracteres da descrição
// ==========================================
function validarDescricao() {
    const tamanho = inputDescricao.value.length;
    const restantes = 140 - tamanho;

    if (restantes >= 0) {
        contador.textContent = restantes + ' caracteres restantes';
        contador.classList.remove('erro');
    } else {
        contador.textContent = 'Passou do limite em ' + Math.abs(restantes) + ' caracteres!';
        contador.classList.add('erro');
    }

    // só deixa salvar com 1 a 140 caracteres
    if (tamanho === 0 || tamanho > 140) {
        btnSalvar.disabled = true;
    } else {
        btnSalvar.disabled = false;
    }
}

inputDescricao.addEventListener('input', validarDescricao);

// ==========================================
// Chave de acesso: olhinho + força
// ==========================================
function mostrarChave() {
    inputChave.type = 'text';
}

function esconderChave() {
    inputChave.type = 'password';
}

btnOlho.addEventListener('mousedown', mostrarChave);
btnOlho.addEventListener('mouseup', esconderChave);
btnOlho.addEventListener('mouseleave', esconderChave); // se arrastar o mouse pra fora

function verificarForca() {
    const tamanho = inputChave.value.length;

    // tira as classes antigas antes
    barraForca.classList.remove('fraca', 'media', 'forte');

    // a ordem importa: começa do maior pro menor
    if (tamanho >= 12) {
        barraForca.classList.add('forte');
        textoForca.textContent = 'Força: forte';
    } else if (tamanho >= 8) {
        barraForca.classList.add('media');
        textoForca.textContent = 'Força: média';
    } else if (tamanho >= 4) {
        barraForca.classList.add('fraca');
        textoForca.textContent = 'Força: fraca';
    } else {
        textoForca.textContent = '';
    }
}

inputChave.addEventListener('input', verificarForca);

// ==========================================
// Orçamento
// ==========================================
function atualizarOrcamento() {
    let soma = 0;

    for (let i = 0; i < projetos.length; i++) {
        // o MySQL devolve o DECIMAL como texto, por isso o Number()
        soma = soma + Number(projetos[i].orcamento);
    }

    totalAlocado = soma;
    const saldo = LIMITE_ORCAMENTO - totalAlocado;

    document.getElementById('limiteOrcamento').textContent = formatarDinheiro(LIMITE_ORCAMENTO);
    document.getElementById('totalAlocado').textContent = formatarDinheiro(totalAlocado);
    document.getElementById('saldoDisponivel').textContent = formatarDinheiro(saldo);

    // tarja de alerta (add/remove, sem toggle)
    if (totalAlocado >= LIMITE_ORCAMENTO * PERCENTUAL_ALERTA) {
        tarja.classList.add('visivel');
    } else {
        tarja.classList.remove('visivel');
    }
}

// ==========================================
// Listagem (GET)
// ==========================================
async function carregarProjetos() {
    try {
        const resposta = await fetch(API_URL);
        projetos = await resposta.json();
        renderizarTabela();
        atualizarOrcamento();
    } catch (erro) {
        console.log(erro);
        mostrarMensagem('Não foi possível carregar os projetos. O servidor está rodando?', 'erro');
    }
}

function renderizarTabela() {
    // limpa as linhas antigas pra não duplicar
    tabelaProjetos.innerHTML = '';

    if (projetos.length === 0) {
        const linhaVazia = document.createElement('tr');
        const celula = document.createElement('td');
        celula.colSpan = 5;
        celula.textContent = 'Nenhum projeto cadastrado ainda.';
        linhaVazia.appendChild(celula);
        tabelaProjetos.appendChild(linhaVazia);
        return;
    }

    projetos.forEach(function (projeto) {
        const linha = document.createElement('tr');

        const tdCodigo = document.createElement('td');
        tdCodigo.textContent = projeto.codigo;

        const tdTitulo = document.createElement('td');
        tdTitulo.textContent = projeto.titulo;

        const tdDescricao = document.createElement('td');
        tdDescricao.textContent = projeto.descricao;

        const tdOrcamento = document.createElement('td');
        tdOrcamento.textContent = formatarDinheiro(Number(projeto.orcamento));

        const tdAcoes = document.createElement('td');
        tdAcoes.className = 'acoes';

        const btnEditar = document.createElement('button');
        btnEditar.textContent = 'Editar';
        btnEditar.className = 'btn-editar';
        btnEditar.addEventListener('click', function () {
            editarProjeto(projeto.id);
        });

        const btnExcluir = document.createElement('button');
        btnExcluir.textContent = 'Excluir';
        btnExcluir.className = 'btn-excluir';
        btnExcluir.addEventListener('click', function () {
            excluirProjeto(projeto.id);
        });

        tdAcoes.appendChild(btnEditar);
        tdAcoes.appendChild(document.createTextNode(' '));
        tdAcoes.appendChild(btnExcluir);

        linha.appendChild(tdCodigo);
        linha.appendChild(tdTitulo);
        linha.appendChild(tdDescricao);
        linha.appendChild(tdOrcamento);
        linha.appendChild(tdAcoes);

        tabelaProjetos.appendChild(linha);
    });
}

// ==========================================
// Formulário (POST / PUT)
// ==========================================
function limparFormulario() {
    formProjeto.reset();
    // o reset() não limpa o hidden, então limpo na mão
    inputId.value = '';
    tituloForm.textContent = 'Novo Projeto';
    esconderChave();
    verificarForca();
    validarDescricao();
}

btnCancelar.addEventListener('click', function () {
    limparFormulario();
    mostrarMensagem('', '');
});

function bloquearEnvio() {
    // anti-spam: segura o botão por 3 segundos
    btnSalvar.disabled = true;
    btnSalvar.textContent = 'Aguarde 3s...';

    setTimeout(function () {
        btnSalvar.textContent = 'Salvar';
        validarDescricao(); // volta o botão conforme a descrição
    }, 3000);
}

formProjeto.addEventListener('submit', async function (evento) {
    evento.preventDefault();

    const id = inputId.value;
    const orcamento = Number(inputOrcamento.value);

    // validações do orçamento
    if (isNaN(orcamento) || orcamento <= 0) {
        mostrarMensagem('O orçamento precisa ser maior que zero.', 'erro');
        return;
    }

    // saldo disponível (se estiver editando, o valor antigo do projeto volta pro saldo)
    let saldo = LIMITE_ORCAMENTO - totalAlocado;
    if (id !== '') {
        const projetoAtual = projetos.find(function (p) {
            return String(p.id) === String(id);
        });
        if (projetoAtual) {
            saldo = saldo + Number(projetoAtual.orcamento);
        }
    }

    if (orcamento > saldo) {
        mostrarMensagem('Orçamento maior que o saldo disponível (' + formatarDinheiro(saldo) + ').', 'erro');
        return;
    }

    const dados = {
        codigo: inputCodigo.value.trim(),
        titulo: inputTitulo.value.trim(),
        descricao: inputDescricao.value,
        orcamento: orcamento,
        chave_acesso: inputChave.value
    };

    // se tem id no campo hidden é edição (PUT), senão é cadastro novo (POST)
    let metodo = 'POST';
    let url = API_URL;
    if (id !== '') {
        metodo = 'PUT';
        url = API_URL + '/' + id;
    }

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dados)
        });

        const resultado = await resposta.json();

        if (!resposta.ok) {
            // erro vindo da API (ex.: código duplicado)
            mostrarMensagem(resultado.erro || 'Erro ao salvar o projeto.', 'erro');
            return;
        }

        limparFormulario();
        mostrarMensagem(resultado.mensagem, 'sucesso');
        await carregarProjetos();
        bloquearEnvio();
    } catch (erro) {
        console.log(erro);
        mostrarMensagem('Não foi possível conectar ao servidor.', 'erro');
    }
});

// ==========================================
// Editar e Excluir
// ==========================================
function editarProjeto(id) {
    const projeto = projetos.find(function (p) {
        return p.id === id;
    });

    if (!projeto) {
        return;
    }

    inputId.value = projeto.id;
    inputCodigo.value = projeto.codigo;
    inputTitulo.value = projeto.titulo;
    inputDescricao.value = projeto.descricao;
    inputOrcamento.value = projeto.orcamento;
    inputChave.value = projeto.chave_acesso;

    tituloForm.textContent = 'Editando projeto ' + projeto.codigo;
    mostrarMensagem('', '');
    validarDescricao();
    verificarForca();

    formProjeto.scrollIntoView({ behavior: 'smooth' });
}

async function excluirProjeto(id) {
    const confirmou = confirm('Tem certeza que deseja excluir este projeto?');
    if (!confirmou) {
        return;
    }

    try {
        const resposta = await fetch(API_URL + '/' + id, { method: 'DELETE' });
        const resultado = await resposta.json();

        if (!resposta.ok) {
            mostrarMensagem(resultado.erro || 'Erro ao excluir.', 'erro');
            return;
        }

        // se estava editando esse projeto, limpa o formulário
        if (String(inputId.value) === String(id)) {
            limparFormulario();
        }

        mostrarMensagem(resultado.mensagem, 'sucesso');
        await carregarProjetos();
    } catch (erro) {
        console.log(erro);
        mostrarMensagem('Não foi possível conectar ao servidor.', 'erro');
    }
}

// ==========================================
// Dark mode
// ==========================================
let modoEscuro = false;

btnTema.addEventListener('click', function () {
    document.body.classList.toggle('modo-escuro');
    modoEscuro = !modoEscuro;

    if (modoEscuro) {
        btnTema.textContent = 'Voltar ao Claro';
    } else {
        btnTema.textContent = 'Ativar Escuro';
    }
});

// ==========================================
// Pomodoro
// ==========================================
const visor = document.getElementById('visor');
const btnIniciar = document.getElementById('btnIniciar');
const btnPausar = document.getElementById('btnPausar');
const btnReiniciar = document.getElementById('btnReiniciar');
const spanCiclos = document.getElementById('ciclos');
const botoesTempo = document.querySelectorAll('.btn-tempo');

let tempoTotal = 25 * 60;      // em segundos
let tempoRestante = tempoTotal;
let intervalo = null;          // guarda o id do setInterval
let ciclos = 0;                // fica fora das funções pra não zerar a cada clique

function atualizarVisor() {
    const minutos = Math.floor(tempoRestante / 60);
    const segundos = tempoRestante % 60;

    let textoMin = String(minutos);
    let textoSeg = String(segundos);

    if (minutos < 10) {
        textoMin = '0' + textoMin;
    }
    if (segundos < 10) {
        textoSeg = '0' + textoSeg;
    }

    visor.textContent = textoMin + ':' + textoSeg;
}

function iniciarPomodoro() {
    // se já tem um intervalo rodando, não cria outro
    if (intervalo !== null) {
        return;
    }

    // se o tempo tinha acabado, recomeça do início
    if (tempoRestante <= 0) {
        tempoRestante = tempoTotal;
        atualizarVisor();
    }

    intervalo = setInterval(function () {
        tempoRestante--;

        if (tempoRestante <= 0) {
            tempoRestante = 0;
            clearInterval(intervalo);
            intervalo = null;

            ciclos++;
            spanCiclos.textContent = ciclos;
            visor.textContent = '00:00 - Ciclo concluído!';
        } else {
            atualizarVisor();
        }
    }, 1000);
}

function pausarPomodoro() {
    clearInterval(intervalo);
    intervalo = null;
}

function reiniciarPomodoro() {
    pausarPomodoro();
    tempoRestante = tempoTotal;
    atualizarVisor();
}

btnIniciar.addEventListener('click', iniciarPomodoro);
btnPausar.addEventListener('click', pausarPomodoro);
btnReiniciar.addEventListener('click', reiniciarPomodoro);

// botões de escolher o tempo (25, 5 ou 1 minuto)
botoesTempo.forEach(function (botao) {
    botao.addEventListener('click', function () {
        const minutos = Number(botao.dataset.minutos);

        pausarPomodoro();
        tempoTotal = minutos * 60;
        tempoRestante = tempoTotal;
        atualizarVisor();

        botoesTempo.forEach(function (b) {
            b.classList.remove('ativo');
        });
        botao.classList.add('ativo');
    });
});

// ==========================================
// Quando a página carregar
// ==========================================
document.addEventListener('DOMContentLoaded', function () {
    atualizarVisor();
    validarDescricao();
    atualizarOrcamento();
    carregarProjetos();
});
