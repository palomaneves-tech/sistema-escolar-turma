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

function ExcluirProfessor(cpf) {
    const professor = sistema.professores.find(prof => prof.cpf === cpf);
    if (!professor) {
        alert("Professor não encontrado.");
        return;
    }

    if (!confirm(`Deseja excluir o professor ${professor.getNome()}?`)) return;

    sistema.removerProfessor(cpf);
    ListarProfessores();
}

// TODO (GRUPO 3): Criar campo de busca no professor.html e função PesquisarProfessores()

document.addEventListener("DOMContentLoaded", () => {
    ListarProfessores();
});