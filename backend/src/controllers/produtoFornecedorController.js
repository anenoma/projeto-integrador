//backend/src/controllers/produtoFornecedorController.js

import { openDb } from "../configDB.js";

export async function readProdutosFornecedores(req, res) {
    openDb().then(db=>{
        db.all(`SELECT * FROM ProdutoFornecedor`)
        .then(produtoFornecedores=> res.json(produtoFornecedores));
    })
}

export async function readProdutoFornecedor(req, res) {
    let id = req.params.id;
    openDb().then(db=>{        
        db.get(`
            SELECT * FROM ProdutoFornecedor
            WHERE id=?`,
            [id]
        )
        .then(produtoFornecedor=> res.json(produtoFornecedor));
    })
}

export async function createProdutoFornecedor(req, res) {
    const produtoFornecedor = req.body;
    const db = await openDb();

    const existente = await db.get(
      `SELECT id FROM ProdutoFornecedor WHERE produto_id=? AND fornecedor_id=?`,
      [produtoFornecedor.produto_id, produtoFornecedor.fornecedor_id]
    );
    if (existente) {
      return res.status(400).json({ error: 'Fornecedor já está associado a este produto!' });
    }

    const result = await db.run(
      `INSERT INTO ProdutoFornecedor (produto_id, fornecedor_id, data_associacao)
       VALUES (?,?,?)`,
      [
        produtoFornecedor.produto_id,
        produtoFornecedor.fornecedor_id,
        produtoFornecedor.data_associacao || new Date().toISOString()
      ]
    );

    res.status(201).json({
      statusCode: 201,
      msg: 'Associação criada com sucesso.',
      id: result.lastID
    });
}

export async function updateProdutoFornecedor(req, res) {
    let id = req.params.id;
    let produtoFornecedor = req.body;
    openDb().then(db=>{
        db.run(`
            UPDATE ProdutoFornecedor
            SET produto_id=?, fornecedor_id=?, data_associacao=?
            WHERE id=?`,
            [produtoFornecedor.produto_id, produtoFornecedor.fornecedor_id, produtoFornecedor.data_associacao, id]
        )
    });
    res.json({
        statusCode: 200,
        msg: "Associação (id: "+ id + ") atualizada com sucesso."
    });
}

export async function deleteProdutoFornecedor(req, res) {
  const { id } = req.params;
    const db = await openDb();

    const result = await db.run(`DELETE FROM ProdutoFornecedor WHERE id=?`, [id]);
    if (result.changes === 0) {
      return res.status(404).json({ error: 'Associação não encontrada' });
    }

    res.json({
      statusCode: 200,
      msg: `Associação (id: ${id}) excluída com sucesso.`
    });
}

export default { 
    readProdutosFornecedores, 
    readProdutoFornecedor, 
    createProdutoFornecedor, 
    updateProdutoFornecedor, 
    deleteProdutoFornecedor  
};