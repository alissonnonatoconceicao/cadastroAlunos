import { Router } from 'express';
import { pool } from '../db.js';

const router = Router();

function validarAluno(body) {
  const { nome, email } = body;
  if (!nome || typeof nome !== 'string' || !nome.trim()) {
    return 'O campo "nome" é obrigatório.';
  }
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return 'O campo "email" é obrigatório e deve ser válido.';
  }
  return null;
}

// rota p postar-criar
router.post('/', async (req, res) => {
  const erro = validarAluno(req.body);
  if (erro) return res.status(400).json({ erro });

  const { nome, email, curso = null } = req.body;

  try {
    const [resultado] = await pool.query(
      'INSERT INTO alunos (nome, email, curso) VALUES (?, ?, ?)',
      [nome.trim(), email.trim(), curso]
    );
    res.status(201).json({ id: resultado.insertId, nome, email, curso });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um aluno com este e-mail.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao cadastrar aluno.' });
  }
});

// READ: GET /alunos
router.get('/', async (req, res) => {
  try {
    const [alunos] = await pool.query('SELECT * FROM alunos ORDER BY nome');
    res.json(alunos);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao listar alunos.' });
  }
});

//rota leitura

router.get('/:id', async (req, res) => {
  try {
    const [linhas] = await pool.query('SELECT * FROM alunos WHERE id = ?', [
      req.params.id,
    ]);
    if (linhas.length === 0) {
      return res.status(404).json({ erro: 'Aluno não encontrado.' });
    }
    res.json(linhas[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao buscar aluno.' });
  }
});

// rota update
router.put('/:id', async (req, res) => {
  const erro = validarAluno(req.body);
  if (erro) return res.status(400).json({ erro });

  const { nome, email, curso = null } = req.body;

  try {
    const [resultado] = await pool.query(
      'UPDATE alunos SET nome = ?, email = ?, curso = ? WHERE id = ?',
      [nome.trim(), email.trim(), curso, req.params.id]
    );
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Aluno não encontrado.' });
    }
    res.json({ id: Number(req.params.id), nome, email, curso });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um aluno com este e-mail.' });
    }
    console.error(err);
    res.status(500).json({ erro: 'Erro ao atualizar aluno.' });
  }
});

// rota delete
router.delete('/:id', async (req, res) => {
  try {
    const [resultado] = await pool.query('DELETE FROM alunos WHERE id = ?', [
      req.params.id,
    ]);
    if (resultado.affectedRows === 0) {
      return res.status(404).json({ erro: 'Aluno não encontrado.' });
    }
    res.status(204).send();
  } catch (err) {
    console.error(err);
    res.status(500).json({ erro: 'Erro ao remover aluno.' });
  }
});

export default router;