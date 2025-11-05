import React from 'react';
import { Link } from 'react-router-dom';

export default function ListaFornecedores() {
  const [itens, setItens] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const carregar = React.useCallback(async () => {
    try {
      const resp = await fetch('/api/fornecedor/list');
      if (!resp.ok) throw new Error('Falha ao carregar');
      const data = await resp.json();
      setItens(data);
    } catch (e) {
      console.error(e);
      alert('Erro ao carregar fornecedores');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    carregar();
  }, [carregar]);

  const excluir = async (id) => {
    if (!window.confirm('Confirmar exclusão?')) return;
    const resp = await fetch(`/api/fornecedor/delete/${id}`, { method: 'DELETE' });
    if (resp.ok) {
      setItens(prev => prev.filter(x => x.id !== id));
    } else {
      alert('Erro ao excluir');
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Fornecedores</span>
          <h1 className="title">Listagem</h1>
        </div>
        <div className="toolbar">
          <Link className="btn" to="/">← Início</Link>
          <Link className="btn btn-primary" to="/fornecedores/novo">+ Novo</Link>
        </div>
      </div>

      {loading ? (
        <p className="muted">Carregando...</p>
      ) : itens.length === 0 ? (
        <div className="card">
          <p className="muted">Nenhum fornecedor cadastrado.</p>
          <div style={{ marginTop: 8 }}>
            <Link className="btn btn-primary" to="/fornecedores/novo">Cadastrar primeiro</Link>
          </div>
        </div>
      ) : (
        <div className="list">
          {itens.map(f => (
            <div className="list-item" key={f.id}>
              <div className="item-info">
                <div className="item-title">{f.nome}</div>
                <div className="item-sub">{f.cnpj} • {f.email}</div>
              </div>
              <div className="toolbar">
                <Link className="btn" to={`/fornecedores/${f.id}`}>Detalhes</Link>
                <Link className="btn" to={`/fornecedores/update/${f.id}`}>Editar</Link>
                <button className="btn btn-danger" onClick={() => excluir(f.id)}>Excluir</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}