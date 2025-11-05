import React from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';

export default function FornecedorDetalhe() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [fornecedor, setFornecedor] = React.useState(null);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    (async () => {
      try {
        const resp = await fetch(`/api/fornecedor/list/${id}`);
        if (!resp.ok) throw new Error('Falha ao carregar fornecedor');
        const data = await resp.json();
        setFornecedor(data);
      } catch (e) {
        console.error(e);
        alert('Erro ao carregar fornecedor');
        navigate('/fornecedores');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const excluir = async () => {
    if (!window.confirm('Confirmar exclusão do fornecedor?')) return;
    try {
      const r = await fetch(`/api/fornecedor/delete/${id}`, { method: 'DELETE' });
      if (r.ok) {
        alert('Fornecedor excluído com sucesso.');
        navigate('/fornecedores');
      } else {
        const err = await r.json().catch(() => ({}));
        alert('Erro ao excluir: ' + (err.error || err.message || 'Erro desconhecido'));
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    }
  };

  if (loading) {
    return (
      <div className="container">
        <div className="header">
          <div className="brand">
            <span className="badge">Fornecedores</span>
            <h1 className="title">Detalhes</h1>
          </div>
        </div>
        <p className="muted">Carregando...</p>
      </div>
    );
  }

  if (!fornecedor || !fornecedor.id) {
    return (
      <div className="container">
        <div className="card">
          <p className="muted">Fornecedor não encontrado.</p>
          <div style={{ marginTop: 8 }}>
            <Link className="btn" to="/fornecedores">← Voltar para a lista</Link>
          </div>
        </div>
      </div>
    );
  }

  const cnpjFmt = String(fornecedor.cnpj || '').replace(/\D/g, '').padEnd(14, ' ');
  const telefone = fornecedor.telefone || '';

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Fornecedores</span>
          <h1 className="title">Detalhes do Fornecedor</h1>
        </div>
        <div className="toolbar">
          <button className="btn" type="button" onClick={() => navigate(-1)}>← Voltar</button>
          <Link className="btn" to={`/fornecedores/update/${fornecedor.id}`}>Editar</Link>
          <button className="btn btn-danger" onClick={excluir}>Excluir</button>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginTop: 0 }}>{fornecedor.nome}</h3>
        <div className="list" style={{ marginTop: 8 }}>
          <div className="list-item">
            <div className="item-info">
              <div className="item-title">CNPJ</div>
              <div className="item-sub">{fornecedor.cnpj}</div>
            </div>
          </div>
          <div className="list-item">
            <div className="item-info">
              <div className="item-title">Contato</div>
              <div className="item-sub">{fornecedor.contato || '-'}</div>
            </div>
            <div className="item-info">
              <div className="item-title">Telefone</div>
              <div className="item-sub">{telefone || '-'}</div>
            </div>
            <div className="item-info">
              <div className="item-title">E-mail</div>
              <div className="item-sub">{fornecedor.email || '-'}</div>
            </div>
          </div>
          <div className="list-item">
            <div className="item-info">
              <div className="item-title">Endereço</div>
              <div className="item-sub">{fornecedor.endereco || '-'}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Opcional: link para ver produtos associados a este fornecedor (se tiver rota/endpoint) */}
      {/* <div style={{ marginTop: 16 }}>
        <Link className="btn" to={`/fornecedores/${fornecedor.id}/produtos`}>Ver produtos deste fornecedor</Link>
      </div> */}
    </div>
  );
}