/* =========================================
   FUNÇÃO AUXILIAR DE VALIDAÇÃO (GLOBAL)
   ========================================= */
function validaCPF(cpf) {
    let soma = 0, resto;
    const strCPF = String(cpf).replace(/[^\d]/g, '');
    if (strCPF.length !== 11) return false;

    const invalidos = [
        '00000000000','11111111111','22222222222','33333333333','44444444444',
        '55555555555','66666666666','77777777777','88888888888','99999999999'
    ];
    if (invalidos.includes(strCPF)) return false;

    for (let i = 1; i <= 9; i++) soma += parseInt(strCPF.substring(i - 1, i)) * (11 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(strCPF.substring(9, 10))) return false;

    soma = 0;
    for (let i = 1; i <= 10; i++) soma += parseInt(strCPF.substring(i - 1, i)) * (12 - i);
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11) resto = 0;
    if (resto !== parseInt(strCPF.substring(10, 11))) return false;

    return true;
}

/* =========================================
   CLASSES DO SISTEMA (POO)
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
    getNome() { return this.#nome; }
    setNome(novoNome) { if (novoNome.length >= 3) this.#nome = novoNome; }
}

class Aluno extends Pessoa {
    constructor(nome, cpf, dataNascimento, matricula, email, telefone, turno, curso) {
        super(nome, cpf, dataNascimento, email, telefone, turno);
        this.matricula = matricula;
        this.curso = curso;
    }
    toJSON() {
        return {
            nome: this.getNome(), cpf: this.cpf, dataNascimento: this.dataNascimento,
            matricula: this.matricula, email: this.email, telefone: this.telefone,
            turno: this.turno, curso: this.curso
        };
    }
}

class Professor extends Pessoa {
    constructor(nome, cpf, dataNascimento, materia, email, telefone, turno) {
        super(nome, cpf, dataNascimento, email, telefone, turno);
        this.materia = materia;
    }
    toJSON() {
        return {
            nome: this.getNome(), cpf: this.cpf, dataNascimento: this.dataNascimento,
            materia: this.materia, email: this.email, telefone: this.telefone, turno: this.turno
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
            a.nome, a.cpf, a.dataNascimento, a.matricula, a.email, a.telefone, a.turno, a.curso
        ));
        this.professores = profsSalvos.map(p => new Professor(
            p.nome, p.cpf, p.dataNascimento, p.materia, p.email, p.telefone, p.turno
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
        this.alunos = this.alunos.filter(a => a.matricula !== matricula);
        this.salvarDados();
    }

    removerProfessor(cpf) {
        this.professores = this.professores.filter(p => p.cpf !== cpf);
        this.salvarDados();
    }
}

const sistema = new Sistema();