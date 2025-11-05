//frontend/src/App.js

import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import ListaFornecedores from './pages/ListaFornecedores';
import CadastroFornecedor from './pages/CadastroFornecedor';
import ListaProdutos from './pages/ListaProdutos';
import CadastroProduto from './pages/CadastroProduto';
import EditarProduto from './pages/EditarProduto';
import EditarFornecedor from './pages/EditarFornecedor';
import AssociarFornecedorProduto from './pages/AssociarFornecedorProduto';
import FornecedorDetalhe from './pages/FornecedorDetalhe';
import ListaProdutoFornecedor from './pages/ListaProdutoFornecedor';
import CadastroProdutoFornecedor from './pages/CadastroProdutoFornecedor';
import EditarProdutoFornecedor from './pages/EditarProdutoFornecedor';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/fornecedores" element={<ListaFornecedores />} />
        <Route path="/fornecedores/novo" element={<CadastroFornecedor />} />
        <Route path="/produtos" element={<ListaProdutos />} />
        <Route path="/produtos/novo" element={<CadastroProduto />} />
        <Route path="/produtos/update/:id" element={<EditarProduto />} />
        <Route path="/fornecedores/update/:id" element={<EditarFornecedor />} />
        <Route path="/produtos/fornecedores/:id" element={<AssociarFornecedorProduto />} />
        <Route path="/fornecedores/:id" element={<FornecedorDetalhe />} />
        <Route path="/produto-fornecedor" element={<ListaProdutoFornecedor />} />
        <Route path="/produto-fornecedor/novo" element={<CadastroProdutoFornecedor />} />
        <Route path="/produto-fornecedor/update/:id" element={<EditarProdutoFornecedor />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;