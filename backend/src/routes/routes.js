//backend/src/routes/routes.js

import { Router } from "express";
import { openDb } from '../configDB.js';
import produtoController from '../controllers/produtoController.js';
import fornecedorController from '../controllers/fornecedorController.js';
import produtoFornecedorController from '../controllers/produtoFornecedorController.js';

const router = Router();

// Rota Principal da API
router.get('/', (req, res)=>{
    res.json({ 
        title: 'Sistema CRUD - API',
        message: 'Bem-vindo à API do sistema!',
        endpoints: {
            produtos: '/api/produto/list',
            fornecedores: '/api/fornecedor/list',
            produtoFornecedor: '/api/produto-fornecedor/list'
        }
    });
});

//Rotas Produto
router.get('/produto/list', produtoController.readProdutos);

router.get('/produto/list/:id', produtoController.readProduto);

router.post('/produto/new', produtoController.createProduto);

router.put('/produto/update/:id', produtoController.updateProduto);

router.delete('/produto/delete/:id', produtoController.deleteProduto);

//Rotas Fornecedor
router.get('/fornecedor/list', fornecedorController.readFornecedores);

router.get('/fornecedor/list/:id', fornecedorController.readFornecedor);

router.post('/fornecedor/new', fornecedorController.createFornecedor);

router.put('/fornecedor/update/:id', fornecedorController.updateFornecedor);

router.delete('/fornecedor/delete/:id', fornecedorController.deleteFornecedor);

//Rotas ProdutoFornecedor
router.get('/produto-fornecedor/list', produtoFornecedorController.readProdutosFornecedores);

router.get('/produto-fornecedor/list/:id', produtoFornecedorController.readProdutoFornecedor);

router.post('/produto-fornecedor/new', produtoFornecedorController.createProdutoFornecedor);

router.put('/produto-fornecedor/update/:id', produtoFornecedorController.updateProdutoFornecedor);

router.delete('/produto-fornecedor/delete/:id', produtoFornecedorController.deleteProdutoFornecedor);

export default router;