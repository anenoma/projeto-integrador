import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">CRUD</span>
          <h1 className="title">Sistema de Gestão</h1>
        </div>
      </div>

      <div className="grid">
        <div className="card">
          <h3>Fornecedores</h3>
          <p>Gerencie fornecedores: lista, cadastro e exclusão.</p>
          <div className="space-between">
            <Link className="link" to="/fornecedores">Abrir listagem</Link>
            <Link className="btn btn-primary" to="/fornecedores/novo">+ Cadastrar</Link>
          </div>
        </div>

        <div className="card">
          <h3>Produtos</h3>
          <p>Cadastre e acompanhe os produtos disponíveis em estoque.</p>
          <div className="space-between">
            <Link className="link" to="/produtos">Abrir listagem</Link>
            <Link className="btn btn-primary" to="/produtos/novo">+ Cadastrar</Link>
          </div>
        </div>

        <div className="card">
          <h3>Produto x Fornecedor</h3>
          <p>Gerencie associações entre produtos e fornecedores.</p>
          <div className="space-between">
            <Link className="link" to="/produto-fornecedor">Abrir listagem</Link>
            <Link className="btn btn-primary" to="/produto-fornecedor/novo">+ Nova Associação</Link>
          </div>
        </div>        
      </div>
    </div>
  );
}