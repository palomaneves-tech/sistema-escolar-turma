function PreencherAlunos() {
    const select = document.getElementById("aluno");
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

    ListarBoletim();
}

function ListarBoletim() {
    const matricula = document.getElementById("aluno").value;
    const lista = document.getElementById("listaBoletim");
    const notas = (sistema.notas || []).filter(nota => nota.matriculaAluno === matricula);
    lista.innerHTML = "";

    if (!matricula || notas.length === 0) {
        const linha = lista.insertRow();
        const celula = linha.insertCell();
        celula.colSpan = 5;
        celula.textContent = matricula
            ? "Nenhuma nota cadastrada para este aluno."
            : "Selecione um aluno para consultar o boletim.";
        return;
    }

    const aluno = sistema.alunos.find(aluno => aluno.matricula === matricula);

    notas.forEach(nota => {
        const linha = lista.insertRow();

        [
            aluno.getNome(),
            nota.materia,
            Number(nota.nota).toLocaleString("pt-BR"),
            Number(nota.mediaMinima).toLocaleString("pt-BR"),
            Number(nota.nota) >= Number(nota.mediaMinima) ? "Aprovado" : "Reprovado"
        ].forEach(valor => linha.insertCell().textContent = valor);
    });
}

document.addEventListener("DOMContentLoaded", PreencherAlunos);
