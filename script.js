

/* =========================================
   FUNÇÃO DE VALIDAÇÃO DE CPF
   ========================================= */

function validaCPF(cpf) {
    let soma = 0, resto;
    const strCPF = String(cpf).replace(/[^\d]/g, '');

    if (strCPF.length !== 11) return false;

    const invalidos = [
        '00000000000', '11111111111',
        '22222222222', '33333333333',
        '44444444444', '55555555555',
        '66666666666', '77777777777',
        '88888888888', '99999999999'
    ];

    if (invalidos.includes(strCPF)) return false;

    for (let i = 1; i <= 9; i++) {
        soma += Number(strCPF.substring(i - 1, i)) * (11 - i);
    }

    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;

    if (resto !== Number(strCPF.substring(9, 10))) return false;

    soma = 0;

    for (let i = 1; i <= 10; i++) {
        soma += Number(strCPF.substring(i - 1, i)) * (12 - i);
    }

    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;

    if (resto !== Number(strCPF.substring(10, 11))) return false;

    return true;
}


/* =========================================
   MÁSCARA DE CPF
   ========================================= */

function mascaraCPF(valor) {
    return valor
        .replace(/\D/g, '')
        .slice(0, 11)
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}


/* =========================================
   MÁSCARA DE TELEFONE
   ========================================= */

function mascaraTelefone(valor) {
    let numero = valor.replace(/\D/g, '').slice(0, 11);

    if (numero.length <= 10) {
        return numero
            .replace(/^(\d{2})(\d)/, '($1) $2')
            .replace(/(\d{4})(\d)/, '$1-$2');
    }

    return numero
        .replace(/^(\d{2})(\d)/, '($1) $2')
        .replace(/(\d{5})(\d)/, '$1-$2');
}


/* =========================================
   CLASSE PESSOA
   ========================================= */

class Pessoa {
    #nome;

    constructor(nome, cpf, dataNascimento, email, telefone, turno) {
        this.#nome = nome;
        this.cpf = cpf;
        this.dataNascimento = dataNascimento;
        this.email = email;
        this.telefone = telefone;
        this.turno = turno;
    }

    getNome() {
        return this.#nome;
    }

    setNome(novoNome) {
        if (novoNome.length >= 3) {
            this.#nome = novoNome;
        }
    }
}


/* =========================================
   CLASSE ALUNO
   ========================================= */

class Aluno extends Pessoa {
    constructor(nome, cpf, dataNascimento, matricula, email, telefone, turno, curso) {
        super(nome, cpf, dataNascimento, email, telefone, turno);

        this.matricula = matricula;
        this.curso = curso;
    }

    toJSON() {
        return {
            nome: this.getNome(),
            cpf: this.cpf,
            dataNascimento: this.dataNascimento,
            matricula: this.matricula,
            email: this.email,
            telefone: this.telefone,
            turno: this.turno,
            curso: this.curso
        };
    }
}


/* =========================================
   CLASSE PROFESSOR
   ========================================= */

class Professor extends Pessoa {
    constructor(nome, cpf, dataNascimento, materia, email, telefone, turno) {
        super(nome, cpf, dataNascimento, email, telefone, turno);

        this.materia = materia;
    }

    toJSON() {
        return {
            nome: this.getNome(),
            cpf: this.cpf,
            dataNascimento: this.dataNascimento,
            materia: this.materia,
            email: this.email,
            telefone: this.telefone,
            turno: this.turno
        };
    }
}

class Nota {
    constructor(matriculaAluno, materia, nota, mediaMinima = 6) {
        this.matriculaAluno = matriculaAluno;
        this.materia = materia;
        this.nota = Number(nota);
        this.mediaMinima = Number(mediaMinima);
    }

    toJSON() {
        return {
            matriculaAluno: this.matriculaAluno,
            materia: this.materia,
            nota: this.nota,
            mediaMinima: this.mediaMinima
        };
    }
}

class Sistema {
    constructor() {
        this.alunos = [];
        this.professores = [];
        this.notas = [];
        this.carregarDados();
    }

    salvarDados() {
        localStorage.setItem("sistema_alunos", JSON.stringify(this.alunos));
        localStorage.setItem("sistema_professores", JSON.stringify(this.professores));
        localStorage.setItem("sistema_notas", JSON.stringify(this.notas));
    }

    carregarDados() {
        const alunosSalvos = JSON.parse(localStorage.getItem("sistema_alunos")) || [];
        const profsSalvos = JSON.parse(localStorage.getItem("sistema_professores")) || [];
        const notasSalvas = JSON.parse(localStorage.getItem("sistema_notas")) || [];

        this.alunos = alunosSalvos.map(a => new Aluno(
            a.nome,
            a.cpf,
            a.dataNascimento,
            a.matricula,
            a.email,
            a.telefone,
            a.turno,
            a.curso
        ));

        this.professores = profsSalvos.map(p => new Professor(
            p.nome,
            p.cpf,
            p.dataNascimento,
            p.materia,
            p.email,
            p.telefone,
            p.turno
        ));
        this.notas = notasSalvas.map(n => {
            if (n.nota !== undefined) {
                return new Nota(n.matriculaAluno, n.materia, n.nota, n.mediaMinima ?? 6);
            }

            const notaLegada = n.nota2 === null || n.nota2 === undefined
                ? Number(n.nota1)
                : (Number(n.nota1) + Number(n.nota2)) / 2;
            return new Nota(n.matriculaAluno, n.materia, notaLegada, 6);
        });
    }

    adicionar_Aluno(aluno) {
        this.alunos.push(aluno);
        this.salvarDados();
    }

    adicionar_Professor(professor) {
        this.professores.push(professor);
        this.salvarDados();
    }

    adicionarNota(nota) {
        this.notas.push(nota);
        this.salvarDados();
    }

    removerAlunos(matricula) {
        this.alunos = this.alunos.filter(
            a => String(a.matricula) !== String(matricula)
        );

        this.salvarDados();
    }

    // PESQUISAR ALUNO

    buscarAlunos(termo) {
        const pesquisa = termo.trim().toLowerCase();

        return this.alunos.filter(aluno => {
            return (
                aluno.getNome().toLowerCase().includes(pesquisa) ||
                String(aluno.matricula).toLowerCase().includes(pesquisa)
            );
        });
    }

    // EDITAR ALUNO

    editarAluno(matricula, novosDados) {
        const aluno = this.alunos.find(
            a => String(a.matricula) === String(matricula)
        );

        if (!aluno) return false;

        aluno.setNome(novosDados.nome);

        aluno.cpf = novosDados.cpf;
        aluno.dataNascimento = novosDados.dataNascimento;
        aluno.email = novosDados.email;
        aluno.telefone = novosDados.telefone;
        aluno.turno = novosDados.turno;
        aluno.curso = novosDados.curso;

        this.salvarDados();

        return true;
    }

    // EXCLUIR PROFESSOR

    removerProfessor(cpf) {
        this.professores = this.professores.filter(
            p => p.cpf !== cpf
        );

        this.salvarDados();
    }
}


/* =========================================
   CRIAR O SISTEMA
   ========================================= */

const sistema = new Sistema();


/* =========================================
   ESCAPAR HTML
   ========================================= */

function escaparHTML(valor) {
    return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    })[caractere]);
}


/* =========================================
   EXIBIR ALUNOS NA TELA
   ========================================= */

function renderizarAlunos(lista = sistema.alunos) {
    const container = document.getElementById("listaAlunos");

    if (!container) return;

    container.innerHTML = "";

    lista.forEach(aluno => {
        const card = document.createElement("div");

        card.className = "aluno-card";

        card.innerHTML = `
            <h3>${escaparHTML(aluno.getNome())}</h3>

            <p><strong>Matrícula:</strong>
            ${escaparHTML(aluno.matricula)}</p>

            <p><strong>CPF:</strong>
            ${escaparHTML(aluno.cpf)}</p>

            <p><strong>Telefone:</strong>
            ${escaparHTML(aluno.telefone)}</p>

            <p><strong>E-mail:</strong>
            ${escaparHTML(aluno.email)}</p>

            <p><strong>Curso:</strong>
            ${escaparHTML(aluno.curso)}</p>

            <p><strong>Turno:</strong>
            ${escaparHTML(aluno.turno)}</p>

            <button type="button"
                data-editar="${escaparHTML(aluno.matricula)}">
                Editar
            </button>

            <button type="button"
                data-excluir="${escaparHTML(aluno.matricula)}">
                Excluir
            </button>
        `;

        container.appendChild(card);
    });
}


/* =========================================
   EXCLUIR ALUNO
   ========================================= */

document.addEventListener("click", function(event) {
    const botao = event.target.closest("[data-excluir]");

    if (!botao) return;

    const matricula = botao.dataset.excluir;

    const confirmar = confirm(
        "Tem certeza que deseja excluir este aluno?"
    );

    if (confirmar) {
        sistema.removerAlunos(matricula);
        renderizarAlunos();
    }
});


/* =========================================
   PESQUISA POR NOME OU MATRÍCULA
   ========================================= */

const campoPesquisa = document.getElementById("pesquisaAluno");

if (campoPesquisa) {
    campoPesquisa.addEventListener("input", function() {
        const resultados = sistema.buscarAlunos(this.value);

        renderizarAlunos(resultados);
    });
}


/* =========================================
   MÁSCARAS AUTOMÁTICAS
   CPF E TELEFONE
   ========================================= */

document.addEventListener("input", function(event) {
    const campo = event.target;

    if (
        campo.id === "cpf" ||
        campo.name === "cpf" ||
        campo.id === "cpfEdicao"
    ) {
        campo.value = mascaraCPF(campo.value);
    }

    if (
        campo.id === "telefone" ||
        campo.name === "telefone" ||
        campo.id === "telefoneEdicao"
    ) {
        campo.value = mascaraTelefone(campo.value);
    }
});


/* =========================================
   MODAL DE EDIÇÃO
   ========================================= */

function abrirModalEdicao(matricula) {
    const aluno = sistema.alunos.find(
        a => String(a.matricula) === String(matricula)
    );

    if (!aluno) return;

    const modal = document.getElementById("modalEdicao");

    if (!modal) return;

    modal.innerHTML = `
        <div class="conteudo-modal">

            <h2>Editar Aluno</h2>

            <form id="formEditarAluno">

                <label>Nome:</label>
                <input type="text" name="nome"
                    value="${escaparHTML(aluno.getNome())}" required>

                <label>CPF:</label>
                <input type="text" name="cpf" id="cpfEdicao"
                    maxlength="14"
                    placeholder="000.000.000-00"
                    value="${escaparHTML(aluno.cpf)}" required>

                <label>Data de nascimento:</label>
                <input type="date" name="dataNascimento"
                    value="${escaparHTML(aluno.dataNascimento)}" required>

                <label>E-mail:</label>
                <input type="email" name="email"
                    value="${escaparHTML(aluno.email)}" required>

                <label>Telefone:</label>
                <input type="text" name="telefone" id="telefoneEdicao"
                    maxlength="15"
                    value="${escaparHTML(aluno.telefone)}" required>

                <label>Turno:</label>
                <input type="text" name="turno"
                    value="${escaparHTML(aluno.turno)}" required>

                <label>Curso:</label>
                <input type="text" name="curso"
                    value="${escaparHTML(aluno.curso)}" required>

                <div class="botoes-modal">

                    <button type="submit">
                        Salvar alterações
                    </button>

                    <button type="button" id="fecharModal">
                        Cancelar
                    </button>

                </div>

            </form>
        </div>
    `;

    modal.style.display = "flex";

    const formulario = document.getElementById("formEditarAluno");

    // A máscara também é aplicada ao abrir o modal
    document.getElementById("cpfEdicao").value =
        mascaraCPF(aluno.cpf);

    document.getElementById("telefoneEdicao").value =
        mascaraTelefone(aluno.telefone);

    formulario.addEventListener("submit", function(event) {
        event.preventDefault();

        const dados = new FormData(formulario);

        const novosDados = {
            nome: dados.get("nome").trim(),
            cpf: mascaraCPF(dados.get("cpf")),
            dataNascimento: dados.get("dataNascimento"),
            email: dados.get("email").trim(),
            telefone: mascaraTelefone(dados.get("telefone")),
            turno: dados.get("turno"),
            curso: dados.get("curso")
        };

        // VALIDAR CPF

        if (!validaCPF(novosDados.cpf)) {
            alert("CPF inválido!");
            return;
        }

        const sucesso = sistema.editarAluno(
            matricula,
            novosDados
        );

        if (sucesso) {
            modal.style.display = "none";

            renderizarAlunos();

            alert("Aluno atualizado com sucesso!");
        }
    });

    document.getElementById("fecharModal").addEventListener("click", function() {
        modal.style.display = "none";
    });
}


/* =========================================
   BOTÃO DE EDITAR
   ========================================= */

document.addEventListener("click", function(event) {
    const botao = event.target.closest("[data-editar]");

    if (!botao) return;

    abrirModalEdicao(botao.dataset.editar);
});


/* =========================================
   INICIAR LISTAGEM
   ========================================= */

renderizarAlunos();
