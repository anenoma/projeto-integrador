import React from 'react';
import { Link } from 'react-router-dom';

export default function ListaProdutoFornecedor() {
  const [associacoes, setAssociacoes] = React.useState([]);
  const [produtos, setProdutos] = React.useState([]);
  const [fornecedores, setFornecedores] = React.useState([]);
  const [loading, setLoading] = React.useState(true);

  const produtosMap = React.useMemo(() => {
    const map = new Map();
    produtos.forEach(p => map.set(String(p.id), p));
    return map;
  }, [produtos]);

  const fornecedoresMap = React.useMemo(() => {
    const map = new Map();
    fornecedores.forEach(f => map.set(String(f.id), f));
    return map;
  }, [fornecedores]);

  React.useEffect(() => {
    const carregar = async () => {
      try {
        const [rAssoc, rProd, rFor] = await Promise.all([
          fetch('/api/produto-fornecedor/list'),
          fetch('/api/produto/list'),
          fetch('/api/fornecedor/list')
        ]);

        const assoc = rAssoc.ok ? await rAssoc.json() : [];
        const prod = rProd.ok ? await rProd.json() : [];
        const forn = rFor.ok ? await rFor.json() : [];

        setAssociacoes(assoc || []);
        setProdutos(prod || []);
        setFornecedores(forn || []);
      } catch (e) {
        console.error(e);
        alert('Erro ao carregar dados');
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, []);

  const excluir = async (id) => {
    if (!window.confirm('Confirmar exclusão da associação?')) return;
    try {
      const r = await fetch(`/api/produto-fornecedor/delete/${id}`, { method: 'DELETE' });
      if (r.ok) {
        alert('Associação excluída com sucesso!');
        setAssociacoes(prev => prev.filter(a => String(a.id) !== String(id)));
      } else {
        const err = await r.json().catch(() => ({}));
        alert('Erro ao excluir: ' + (err.error || err.message || 'Erro desconhecido'));
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    }
  };

  const associacoesComDetalhes = React.useMemo(() => {
    return associacoes.map(a => {
      const p = produtosMap.get(String(a.produto_id));
      const f = fornecedoresMap.get(String(a.fornecedor_id));
      return {
        ...a,
        produtoNome: p?.nome || `Produto #${a.produto_id}`,
        produtoCodigo: p?.codigoBarras || p?.codigoBarras || '-',
        fornecedorNome: f?.nome || `Fornecedor #${a.fornecedor_id}`,
        fornecedorCnpj: f?.cnpj || '-',
        dataFormatada: a.data_associacao ? new Date(a.data_associacao).toLocaleDateString('pt-BR') : '-'
      };
    });
  }, [associacoes, produtosMap, fornecedoresMap]);

  if (loading) {
    return (
      <div className="container">
        <p className="muted">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Associações</span>
          <h1 className="title">Produto x Fornecedor</h1>
        </div>
        <div className="toolbar">
          <Link className="btn" to="/">← Início</Link>
          <Link className="btn btn-primary" to="/produto-fornecedor/novo">+ Nova Associação</Link>
        </div>
      </div>

      {associacoesComDetalhes.length === 0 ? (
        <div className="card">
          <p className="muted">Nenhuma associação cadastrada.</p>
          <div style={{ marginTop: 8 }}>
            <Link className="btn btn-primary" to="/produto-fornecedor/novo">Criar primeira associação</Link>
          </div>
        </div>
      ) : (
        <div className="list">
          {associacoesComDetalhes.map(item => (
            <div className="list-item" key={item.id}>
              <div className="item-info">
                <div className="item-title">
                  {item.produtoNome} ↔ {item.fornecedorNome}
                </div>
                <div className="item-sub">
                  Produto: {item.produtoCodigo} | Fornecedor: {item.fornecedorCnpj}
                  <br />
                  Data: {item.dataFormatada}
                </div>
              </div>
              <div className="toolbar">
                <Link className="btn" to={`/produto-fornecedor/update/${item.id}`}>Editar</Link>
                <button className="btn btn-danger" onClick={() => excluir(item.id)}>Excluir</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}