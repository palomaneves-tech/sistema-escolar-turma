import sqlite3

def conectar():
    return sqlite3.connect('escola.db')

def criar_banco():
    conexao = conectar()
    cursor = conexao.cursor()

    #tabela de usuários
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome VARCHAR(100),
            email VARCHAR(100) UNIQUE,
            senha VARCHAR(255)
        )
    ''')
#tabela de alunos
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS alunos (
            matricula VARCHAR(20) PRIMARY KEY,
            nome VARCHAR(150) not null,
            cpf VARCHAR(14),
            data_nascimento DATE,
            email VARCHAR(100),
            telefone VARCHAR(20),
            turno VARCHAR(20),
            curso VARCHAR(100)
        )
    ''')
#tabela de professores
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS professores (
            cpf VARCHAR(14) PRIMARY KEY,
            nome VARCHAR(150) not null,
            data_nascimento DATE,
            email VARCHAR(100),
            telefone VARCHAR(20),
            turno VARCHAR(20),
            materia VARCHAR(100)
        )
    ''')
#tabela de notas
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS notas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            matricula_aluno VARCHAR(20),
            materia VARCHAR(100) not null,
            nota1 DECIMAL(4,2),
            nota2 DECIMAL(4,2),
            FOREIGN KEY (matricula_aluno) REFERENCES alunos(matricula)
                ON DELETE CASCADE
        );
    ''')
    conexao.commit()
    conexao.close()
    print("Banco de dados criado com sucesso!")
if __name__ == "__main__":
     criar_banco()



