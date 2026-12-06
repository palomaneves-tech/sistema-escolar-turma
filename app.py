from flask import Flask,request,jsonify
from flask_cors import CORS
import sqlite3
from werkzeug.security import generate_password_hash, check_password_hash
app = Flask(__name__)
CORS(app)
def conectar():
    conexao = sqlite3.connect('escola.db')
    conexao.row_factory = sqlite3.Row
    conexao.execute("PRAGMA foreign_keys = ON")
    return conexao
#rota inicial
@app.route('/')
def inicio():
    return "API do sistema escolar funcionando!"
#GET - consultar alunos
@app.route('/api/alunos', methods=['GET'])
def listar_alunos():
    conexao = conectar()
    alunos = conexao.execute("SELECT * FROM alunos").fetchall()
    conexao.close()
    resultado = [dict(aluno) for aluno in alunos]
    return jsonify(resultado)
#POST - cadastrar aluno
@app.route('/api/alunos', methods=['POST'])
def cadastrar_aluno():
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        return jsonify({"erro": "Envie um JSON válido"}), 400
    campos = ['matricula', 'nome', 'cpf', 'data_nascimento', 'email', 'telefone', 'turno', 'curso']
    if any(campo not in dados for campo in campos):
        return jsonify({"erro": "Falta campos obrigatórios"}), 400
    if not dados['matricula'] or not dados['nome']:
        return jsonify({"erro": "MMatrícula e nome são obrigatórios"}), 400
    conexao = conectar()
    try:
        conexao.execute('''
            INSERT INTO alunos (matricula, nome, cpf, data_nascimento, email, telefone, turno, curso)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ''', tuple(dados[campo] for campo in campos))
        conexao.commit()
        return jsonify({"mensagem": "Aluno cadastrado com sucesso!"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"erro": "Matrícula já cadastrada ou dados inválidos"}), 409
    finally:
        conexao.close()
#delete - excluir aluno
@app.route('/api/alunos/<matricula>', methods=['DELETE'])
def excluir_aluno(matricula):
    conexao = conectar()
    cursor = conexao.execute("DELETE FROM alunos WHERE matricula = ?", (matricula,))
    conexao.commit()
    excluidos = cursor.rowcount
    conexao.close()
    if excluidos ==0:
        return jsonify({"erro": "Aluno não encontrado"}), 404
    return jsonify({"mensagem": "Aluno excluído com sucesso!"}), 200
#======================================
#ROTAS DE PROFESSORES
#======================================
#GET - LISTAR    professores
@app.route('/api/professores', methods=['GET'])
def listar_professores():
    conexao = conectar()
    professores = conexao.execute("SELECT * FROM professores").fetchall()
    conexao.close()
    return jsonify([dict(p) for p in professores] )
#get - BUSCAR professor por CPF
@app.route('/api/professores/<cpf>', methods=['GET'])
def buscar_professor(cpf):
    conexao = conectar()
    professor = conexao.execute("SELECT * FROM professores WHERE cpf = ?", (cpf,)).fetchone()
    conexao.close()
    if  professor is None:
        return jsonify({"erro": "Professor não encontrado"}), 404
    return jsonify(dict(professor))
#POST - CADASTRAR professor
@app.route('/api/professores', methods=['POST'])
def cadastrar_professor():
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        return jsonify({"erro": "Envie um JSON válido"}), 400
    campos = ['cpf', 'nome', 'data_nascimento', 'email', 'telefone', 'turno', 'materia']
    if any(campo not in dados for campo in campos):
        return jsonify({"erro": "Falta campos obrigatórios"}), 400
    if not dados['cpf'] or not dados['nome']:
        return jsonify({"erro": "CPF e nome são obrigatórios"}), 400
    conexao = conectar()
    try:
        conexao.execute('''
            INSERT INTO professores (cpf, nome, data_nascimento, email, telefone, turno, materia)
            VALUES (?, ?, ?, ?, ?)
        ''', tuple(dados[campo] for campo in campos))
        conexao.commit()
        return jsonify({"mensagem": "Professor cadastrado com sucesso!"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"erro": "CPF já cadastrado ou dados inválidos"}), 409
    finally:
        conexao.close()
#PUT - ATUALIZAR professor
@app.route('/api/professores/<cpf>', methods=['PUT'])
def atualizar_professor(cpf):
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        return jsonify({"erro": "Envie um JSON válido"}), 400
    campos = ['nome', 'data_nascimento', 'email', 'telefone', 'turno', 'materia']
    if any(campo not in dados for campo in campos):
        return jsonify({"erro": "Falta campos obrigatórios"}), 400
    if not dados['nome']:
        return jsonify({"erro": "O nome é obrigatório"}), 400
    conexao = conectar()
    cursor = conexao.execute("""
    UPDATE professores 
    SET nome = ?, data_nascimento = ?, email = ?, telefone = ?, turno = ?, materia = ? 
    WHERE cpf = ?""", tuple(dados[campo] for campo in campos) + (cpf,))
    conexao.commit()
    atualizados = cursor.rowcount
    conexao.close()
    if atualizados == 0:
        return jsonify({"erro": "Professor não encontrado"}), 404
    return jsonify({"mensagem": "Professor atualizado com sucesso!"})
#DELETE - EXCLUIR professor
@app.route('/api/professores/<cpf>', methods=['DELETE'])
def excluir_professor(cpf):
    conexao = conectar()
    cursor = conexao.execute("DELETE FROM professores WHERE cpf = ?", (cpf,))
    conexao.commit()
    excluidos = cursor.rowcount
    conexao.close()
    if excluidos == 0:
        return jsonify({"erro": "Professor não encontrado"}), 404
    return jsonify({"mensagem": "Professor excluído com sucesso!"}), 200
#===============================
#CADASTRO DE USUÁRIO E LOGIN
#==============================
#POST - CADASTRAR USUÁRIO(Senha salva criptografada)
@app.route('/api/usuarios', methods=['POST'])
def cadastrar_usuario():
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        return jsonify({"erro": "Envie um JSON válido"}), 400
    nome = dados.get('nome')
    email = dados.get('email')
    senha = dados.get('senha')
    if not nome or not email or not senha:
        return jsonify({"erro": "Nome, email e senha são obrigatórios"}), 400
    senha_criptografada = generate_password_hash(senha)
    conexao = conectar()
    try:
        conexao.execute('''
            INSERT INTO usuarios (nome, email, senha)
            VALUES (?, ?, ?)
        ''', (nome, email, senha_criptografada))
        conexao.commit()
        return jsonify({"mensagem": "Usuário cadastrado com sucesso!"}), 201
    except sqlite3.IntegrityError:
        return jsonify({"erro": "Email já cadastrado"}), 409
    finally:
        conexao.close()
#POST - LOGIN 
@app.route('/api/login', methods=['POST'])
def login():
    dados = request.get_json(silent=True)
    if not isinstance(dados, dict):
        return jsonify({"erro": "Envie um JSON válido"}), 400
    email = dados.get('email')
    senha = dados.get('senha')
    if not email or not senha:
        return jsonify({"erro": "Informe email e senha"}), 400
    conexao = conectar()
    usuario = conexao.execute("SELECT * FROM usuarios WHERE email = ?", (email,)).fetchone()
    conexao.close()
    if usuario is None or not check_password_hash(usuario['senha'], senha):
        return jsonify({"erro": "Email ou senha inválidos"}), 401
    return jsonify({"mensagem": "Login realizado com sucesso!", "usuario": {"id": usuario['id'], "nome": usuario['nome'], "email": usuario['email']}})
if __name__ == '__main__':
    app.run(debug=True, port=5000)