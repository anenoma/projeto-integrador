//backend/src/app.js

import cors from 'cors';
import express from 'express';
import router from './routes/routes.js';
import { criarTodasTabelas } from './migrations/migrations.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/api', router);

criarTodasTabelas();

const PORT = process.env.PORT || 3000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor rodando na porta ${PORT}`);
});