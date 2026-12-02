function ListarProfessores(listaParaExibir = sistema.professores) {
    const lista = document.getElementById("listaProfessores");
    if (listaParaExibir.length === 0) {
        lista.innerHTML = "<p>Nenhum professor cadastrado</p>";
        return;
    }

    lista.innerHTML = "";
    listaParaExibir.forEach(prof => {
        const card = document.createElement("div");
        card.className = "aluno-card";

        const nome = document.createElement("h3");
        nome.textContent = prof.getNome();

        const cpf = document.createElement("p");
        cpf.textContent = `CPF: ${prof.cpf}`;

        const materia = document.createElement("p");
        materia.textContent = `Matéria: ${prof.materia}`;

        const turno = document.createElement("p");
        turno.textContent = `Turno: ${prof.turno}`;

        const botaoExcluir = document.createElement("button");
        botaoExcluir.type = "button";
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.addEventListener("click", () => ExcluirProfessor(prof.cpf));

        card.append(nome, cpf, materia, turno, botaoExcluir);
        lista.appendChild(card);
    });
}

function CadastrarProfessor() {
    const form = document.getElementById("formProfessor");
    if (!form.reportValidity()) return;

    const nome = document.getElementById("nome").value.trim();
    const cpf = document.getElementById("CPF").value.trim();
    const dataNascimento = document.getElementById("dataNascimento").value;
    const email = document.getElementById("email").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const turno = document.getElementById("turno").value;
    const materia = document.getElementById("materia").value.trim();

    if ([nome, cpf, email, telefone, turno, materia].some(valor => !valor.trim())) {
        alert("Preencha todos os campos.");
        return;
    }

    if (!validaCPF(cpf)) {
        alert("Informe um CPF válido.");
        return;
    }

    if (sistema.professores.some(prof => prof.cpf === cpf)) {
        alert("Já existe um professor cadastrado com este CPF.");
        return;
    }

    const professor = new Professor(nome, cpf, dataNascimento, materia, email, telefone, turno);
    sistema.adicionar_Professor(professor);
    ListarProfessores();
    form.reset();
    alert("Professor cadastrado com sucesso!");
}

function PreencherAlunosNota() {
    const select = document.getElementById("alunoNota");
    select.replaceChildren(new Option("Selecione um aluno", ""));

    sistema.alunos.forEach(aluno => {
        select.add(new Option(
            `${aluno.getNome()} - Matrícula: ${aluno.matricula}`,
            aluno.matricula
        ));
    });

    if (sistema.alunos.length === 0) {
        select.options[0].textContent = "Nenhum aluno cadastrado";
    }
}

function CadastrarNota() {
    const form = document.getElementById("formNota");
    if (!form.reportValidity()) return;

    const matricula = document.getElementById("alunoNota").value;
    const materia = document.getElementById("materiaNota").value.trim();
    const nota = Number(document.getElementById("notaAluno").value);
    const mediaMinima = Number(document.getElementById("mediaMinima").value);

    if (!materia) {
        alert("Informe a matéria.");
        return;
    }

    const notaExistente = sistema.notas.find(nota =>
        nota.matriculaAluno === matricula && nota.materia === materia
    );

    if (notaExistente) {
        notaExistente.nota = nota;
        notaExistente.mediaMinima = mediaMinima;
        sistema.salvarDados();
    } else {
        sistema.adicionarNota(new Nota(matricula, materia, nota, mediaMinima));
    }

    form.reset();
    alert("Nota salva com sucesso!");
}

// TODO (GRUPO 3): Criar função ExcluirProfessor(cpf)
// TODO (GRUPO 3): Criar campo de busca no professor.html e função PesquisarProfessores()

document.addEventListener("DOMContentLoaded", () => {
    ListarProfessores();
    PreencherAlunosNota();
});