let professorEmEdicao = null;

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

        const botaoEditar = document.createElement("button");
        botaoEditar.type = "button";
        botaoEditar.className = "botao-editar";
        botaoEditar.textContent = "Editar";
        botaoEditar.addEventListener("click", () => EditarProfessor(prof));

        card.append(nome, cpf, materia, turno, botaoEditar, botaoExcluir);
        lista.appendChild(card);
    });
}

function CadastrarProfessor() {
    const form = document.getElementById("formProfessor");
    if (!form.reportValidity()) return;

    const estavaEditando = Boolean(professorEmEdicao);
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

    if (sistema.professores.some(prof =>
        prof.cpf === cpf && prof !== professorEmEdicao
    )) {
        alert("Já existe um professor cadastrado com este CPF.");
        return;
    }

    if (professorEmEdicao) {
        professorEmEdicao.setNome(nome);
        professorEmEdicao.cpf = cpf;
        professorEmEdicao.dataNascimento = dataNascimento;
        professorEmEdicao.materia = materia;
        professorEmEdicao.email = email;
        professorEmEdicao.telefone = telefone;
        professorEmEdicao.turno = turno;
        sistema.salvarDados();
        professorEmEdicao = null;
        document.getElementById("botaoCadastrarProfessor").textContent = "Cadastrar Professor";
    } else {
        const professor = new Professor(nome, cpf, dataNascimento, materia, email, telefone, turno);
        sistema.adicionar_Professor(professor);
    }

    form.reset();
    if (estavaEditando) {
        PesquisarProfessores();
    } else {
        ListarProfessores();
    }
    alert(estavaEditando ? "Professor atualizado com sucesso!" : "Professor cadastrado com sucesso!");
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

function ExcluirProfessor(cpf) {
    if (!confirm("Tem certeza que deseja excluir este professor?")) return;

    sistema.removerProfessor(cpf);
    PesquisarProfessores();
}

function EditarProfessor(professor) {
    professorEmEdicao = professor;
    document.getElementById("nome").value = professor.getNome();
    document.getElementById("CPF").value = professor.cpf;
    document.getElementById("dataNascimento").value = professor.dataNascimento;
    document.getElementById("email").value = professor.email;
    document.getElementById("telefone").value = professor.telefone;
    document.getElementById("turno").value = professor.turno;
    document.getElementById("materia").value = professor.materia;
    document.getElementById("botaoCadastrarProfessor").textContent = "Salvar alterações";
    document.getElementById("formProfessor").scrollIntoView({ behavior: "smooth" });
}

function PesquisarProfessores() {
    const termo = document.getElementById("pesquisaProfessor").value.trim().toLowerCase();
    const resultados = sistema.professores.filter(prof =>
        prof.getNome().toLowerCase().includes(termo) ||
        prof.materia.toLowerCase().includes(termo) ||
        prof.cpf.includes(termo)
    );

    ListarProfessores(resultados);
}

// TODO (GRUPO 3): Criar função ExcluirProfessor(cpf)


// TODO (GRUPO 3): Criar campo de busca no professor.html e função PesquisarProfessores()

document.addEventListener("DOMContentLoaded", () => {
    ListarProfessores();
    PreencherAlunosNota();
    document.getElementById("pesquisaProfessor").addEventListener("input", PesquisarProfessores);
});