//backend/src/controllers/produtoController.js

import { openDb } from "../configDB.js";

async function readProdutos(req, res) {
    openDb().then(db=>{
        db.all(`SELECT * FROM Produto`)
        .then(produtos=> res.json(produtos));
    })
}

async function readProduto(req, res) {
    let id = req.params.id;
    openDb().then(db=>{        
        db.get(`
            SELECT * FROM Produto
            WHERE id=?`,
            [id]
        )
        .then(produto=> res.json(produto));
    })
}

async function createProduto(req, res) {
    let produto = req.body;
    openDb().then(db=>{        
        db.run(`
            INSERT INTO Produto (nome, descricao, preco, codigoBarras, quantidade, categoria, validade, imagem)
            VALUES (?,?,?,?,?,?,?,?)`,
            [produto.nome, produto.descricao, produto.preco, produto.codigoBarras, produto.quantidade, produto.categoria, produto.validade, produto.imagem ]
        )    
    });
    res.json({
        statusCode: 200,
        msg: "Produto criado com sucesso."
    });
}

async function updateProduto(req, res) {
    let id = req.params.id;
    let produto = req.body;
    openDb().then(db=>{
        db.run(`
            UPDATE Produto
            SET nome=?, descricao=?, preco=?, codigoBarras=?, quantidade=?, categoria=?, validade=?, imagem=?
            WHERE id=?`,
            [produto.nome, produto.descricao, produto.preco, produto.codigoBarras, produto.quantidade, produto.categoria, produto.validade, produto.imagem, id]
        )
    });
    res.json({
        statusCode: 200,
        msg: "Produto (id: "+ id + ") atualizado com sucesso."
    });
}

async function deleteProduto(req, res) {
    let id = req.params.id;
    openDb().then(db=>{
        db.get(`
            DELETE FROM Produto
            WHERE id=?`,
            [id]
        )
        .then(res=>res);
    });
    res.json({
        statusCode: 200,
        msg: "Produto (id: "+ id + ") excluído com sucesso."
    });
}

export default {
    readProdutos,
    readProduto,
    createProduto,
    updateProduto,
    deleteProduto
};