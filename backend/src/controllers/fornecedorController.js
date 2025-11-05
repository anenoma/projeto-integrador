//backend/src/controllers/fornecedorController.js

import { openDb } from "../configDB.js";

export async function readFornecedores(req, res) {
    try {
        const db = await openDb();
        const fornecedores = await db.all(`SELECT * FROM Fornecedor`);
        res.json(fornecedores);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function readFornecedor(req, res) {
    try {
        let id = req.params.id;
        const db = await openDb();
        const fornecedor = await db.get(`
            SELECT * FROM Fornecedor
            WHERE id=?`,
            [id]
        );
        if (fornecedor) {
            res.json(fornecedor);
        } else {
            res.status(404).json({ error: 'Fornecedor não encontrado' });
        }
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function createFornecedor(req, res) {
    try {
        let fornecedor = req.body;
        const db = await openDb();
        
        // Verificar se CNPJ já existe
        const existingFornecedor = await db.get(
            `SELECT * FROM Fornecedor WHERE cnpj = ?`,
            [fornecedor.cnpj]
        );
        
        if (existingFornecedor) {
            return res.status(400).json({ 
                error: 'Fornecedor com esse CNPJ já está cadastrado!' 
            });
        }
        
        const result = await db.run(`
            INSERT INTO Fornecedor (nome, cnpj, endereco, telefone, email, contato)
            VALUES (?,?,?,?,?,?)`,
            [
                fornecedor.nome, 
                fornecedor.cnpj, 
                fornecedor.endereco, 
                fornecedor.telefone, 
                fornecedor.email, 
                fornecedor.contato
            ]
        );
        
        res.json({
            statusCode: 200,
            msg: "Fornecedor criado com sucesso.",
            id: result.lastID
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function updateFornecedor(req, res) {
    try {
        let id = req.params.id;
        let fornecedor = req.body;
        const db = await openDb();
        
        await db.run(`
            UPDATE Fornecedor
            SET nome=?, cnpj=?, endereco=?, telefone=?, email=?, contato=?
            WHERE id=?`,
            [
                fornecedor.nome, 
                fornecedor.cnpj, 
                fornecedor.endereco, 
                fornecedor.telefone, 
                fornecedor.email, 
                fornecedor.contato, 
                id
            ]
        );
        
        res.json({
            statusCode: 200,
            msg: "Fornecedor (id: "+ id + ") atualizado com sucesso."
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function deleteFornecedor(req, res) {
    try {
        let id = req.params.id;
        const db = await openDb();
        
        await db.run(`
            DELETE FROM Fornecedor
            WHERE id=?`,
            [id]
        );
        
        res.json({
            statusCode: 200,
            msg: "Fornecedor (id: "+ id + ") excluído com sucesso."
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export default { 
    readFornecedores, 
    readFornecedor, 
    createFornecedor, 
    updateFornecedor, 
    deleteFornecedor  
};