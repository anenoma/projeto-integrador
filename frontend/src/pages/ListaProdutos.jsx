import React from 'react';
import { Link } from 'react-router-dom';

export default function ListaProdutos() {
  const [itens, setItens] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const carregar = React.useCallback(async () => {
    try {
      const r = await fetch('http://localhost:3000/api/produto/list');
      if (!r.ok) throw new Error('Falha ao carregar');
      const data = await r.json();
      setItens(data || []);
    } catch (e) {
      console.error(e);
      alert('Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    carregar();
  }, [carregar]);

  const excluir = async (id) => {
    if (!window.confirm('Confirmar exclusão?')) return;
    const r = await fetch(`/api/produto/delete/${id}`, { method: 'DELETE' });
    if (r.ok) {
      setItens(prev => prev.filter(p => p.id !== id));
    } else {
      alert('Erro ao excluir');
    }
  };

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Produtos</span>
          <h1 className="title">Listagem</h1>
        </div>
        <div className="toolbar">
          <Link className="btn" to="/">← Início</Link>
          <Link className="btn btn-primary" to="/produtos/novo">+ Novo</Link>
        </div>
      </div>

      {loading ? (
        <p className="muted">Carregando...</p>
      ) : itens.length === 0 ? (
        <div className="card">
          <p className="muted">Nenhum produto cadastrado.</p>
          <div style={{ marginTop: 8 }}>
            <Link className="btn btn-primary" to="/produtos/novo">Cadastrar primeiro</Link>
          </div>
        </div>
      ) : (
        <div className="list">
          {itens.map(p => (
            <div className="list-item" key={p.id}>
              <div className="item-info">
                <div className="item-title">{p.nome}</div>
                <div className="item-sub">
                  {p.codigoBarras || p.codigoBarras} • {p.categoria || '-'}
                  {p.quantidade != null ? ` • Qtd: ${p.quantidade}` : ''}
                </div>
              </div>
              <div className="toolbar">
                <Link className="btn" to={`/produtos/fornecedores/${p.id}`}>Fornecedores</Link>
                <Link className="btn" to={`/produtos/update/${p.id}`}>Editar</Link>
                <button className="btn btn-danger" onClick={() => excluir(p.id)}>Excluir</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}