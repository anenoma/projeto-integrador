//backend/src/migrations/migrations.js

import { openDb } from "../configDB.js";

export async function criarTabelaProduto() {
    openDb().then(db=>{
        db.exec(`
            CREATE TABLE IF NOT EXISTS Produto (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                nome VARCHAR(100),
                descricao TEXT,
                preco DECIMAL(10,2),
                codigoBarras VARCHAR(50),
                quantidade INTEGER DEFAULT 0,
                categoria VARCHAR(50),
                validade TEXT,
                imagem TEXT
            )
        `);
    })

}

export async function criarTabelaFornecedor() {
    openDb().then(db=>{
        db.exec(`
            CREATE TABLE IF NOT EXISTS Fornecedor (
                id INTEGER PRIMARY KEY AUTOINCREMENT, 
                nome VARCHAR(100), 
                cnpj VARCHAR(50), 
                telefone VARCHAR(15),
                email VARCHAR(50),
                endereco VARCHAR(100), 
                contato VARCHAR(50)
            )
        `);
    })

}

export async function criarTabelaProdutoFornecedor() {
    openDb().then(db=>{
        db.exec(`
            CREATE TABLE IF NOT EXISTS ProdutoFornecedor (
                id INTEGER PRIMARY KEY AUTOINCREMENT, 
                produto_id INTEGER, 
                fornecedor_id INTEGER, 
                data_associacao DATETIME DEFAULT CURRENT_TIMESTAMP, 
                FOREIGN KEY (produto_id) REFERENCES Produto(id) ON DELETE CASCADE,
                FOREIGN KEY (fornecedor_id) REFERENCES Fornecedor(id) ON DELETE CASCADE,
                UNIQUE(produto_id, fornecedor_id)
            )
        `);
    })

}

// Função para criar todas as tabelas
export async function criarTodasTabelas() {
    await criarTabelaProduto();
    await criarTabelaFornecedor();
    await criarTabelaProdutoFornecedor();
    console.log("Tabelas criadas: Produto, Fornecedor e ProdutoFornecedor.");
}