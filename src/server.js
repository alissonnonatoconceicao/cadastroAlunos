import express from 'express';
import 'dotenv/config';
import alunosRouter from './routes/alunos.js';

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ mensagem: 'API de Alunos funcionando!' });
});

app.use('/alunos', alunosRouter);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});