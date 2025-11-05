import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function AssociarFornecedorProduto() {
  const { id } = useParams(); // produto_id
  const navigate = useNavigate();

  const [produto, setProduto] = React.useState(null);
  const [fornecedores, setFornecedores] = React.useState([]);
  const [associacoes, setAssociacoes] = React.useState([]);
  const [fornecedorSelecionado, setFornecedorSelecionado] = React.useState('');
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  // Mapa rápido de fornecedores por id
  const fornecedorById = React.useMemo(() => {
    const map = new Map();
    fornecedores.forEach(f => map.set(String(f.id), f));
    return map;
  }, [fornecedores]);

  // Recarrega associações do backend para o produto atual
  const carregarAssociacoes = React.useCallback(async () => {
    try {
      const rAssoc = await fetch('/api/produto-fornecedor/list');
      const listAssoc = rAssoc.ok ? await rAssoc.json() : [];
      setAssociacoes((listAssoc || []).filter(a => String(a.produto_id) === String(id)));
    } catch (e) {
      console.error('Erro ao carregar associações:', e);
    }
  }, [id]);

  // Carregar dados iniciais
  React.useEffect(() => {
    (async () => {
      try {
        // produto
        const rProd = await fetch(`/api/produto/list/${id}`);
        if (!rProd.ok) throw new Error('Falha ao carregar produto');
        const prod = await rProd.json();
        setProduto(prod);

        // fornecedores
        const rFor = await fetch('/api/fornecedor/list');
        const listFor = rFor.ok ? await rFor.json() : [];
        setFornecedores(listFor || []);

        // associações
        await carregarAssociacoes();
      } catch (e) {
        console.error(e);
        alert('Erro ao carregar dados.');
        navigate('/produtos');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate, carregarAssociacoes]);

  const jaAssociado = React.useCallback(
    (fornecedorId) => associacoes.some(a => String(a.fornecedor_id) === String(fornecedorId)),
    [associacoes]
  );

  const associar = async () => {
    if (!fornecedorSelecionado) {
      alert('Selecione um fornecedor.');
      return;
    }
    if (jaAssociado(fornecedorSelecionado)) {
      alert('Fornecedor já está associado a este produto!');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        produto_id: Number(id),
        fornecedor_id: Number(fornecedorSelecionado),
        data_associacao: new Date().toISOString()
      };
      const r = await fetch('/api/produto-fornecedor/new', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (r.ok) {
        await r.json().catch(() => ({})); // opcional: pode usar o id retornado
        alert('Fornecedor associado com sucesso ao produto!');
        await carregarAssociacoes();       // recarrega do backend
        setFornecedorSelecionado('');
      } else {
        const err = await r.json().catch(() => ({}));
        if ((err.error || err.message || '').toLowerCase().includes('associado')
          || (err.error || err.message || '').toLowerCase().includes('unique')) {
          alert('Fornecedor já está associado a este produto!');
        } else {
          alert('Erro ao associar fornecedor: ' + (err.error || err.message || 'Erro desconhecido'));
        }
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    } finally {
      setSaving(false);
    }
  };

  const desassociar = async (associacaoId) => {
    if (!window.confirm('Confirmar desassociação?')) return;

    if (!associacaoId) {
      alert('ID da associação não encontrado.');
      return;
    }

    try {
      const r = await fetch(`/api/produto-fornecedor/delete/${associacaoId}`, { method: 'DELETE' });
      if (r.ok) {
        alert('Fornecedor desassociado com sucesso!');
        await carregarAssociacoes(); // recarrega do backend
      } else {
        const err = await r.json().catch(() => ({}));
        alert('Erro ao desassociar: ' + (err.error || err.message || 'Erro desconhecido'));
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    }
  };

  const associadosComDetalhes = React.useMemo(() => {
    return associacoes
      .map(a => {
        const f = fornecedorById.get(String(a.fornecedor_id));
        return {
          assocId: a.id,                // usa o id real do backend
          fornecedorId: a.fornecedor_id,
          nome: f?.nome || `Fornecedor #${a.fornecedor_id}`,
          cnpj: f?.cnpj || '',
          data: a.data_associacao
        };
      })
      .sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
  }, [associacoes, fornecedorById]);

  if (loading) {
    return (
      <div className="container">
        <div className="header">
          <div className="brand">
            <span className="badge">Produtos</span>
            <h1 className="title">Associação de Fornecedor</h1>
          </div>
        </div>
        <p className="muted">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Produtos</span>
          <h1 className="title">Associação de Fornecedor a Produto</h1>
        </div>
        <div className="toolbar">
          <button className="btn" type="button" onClick={() => navigate(-1)} disabled={saving}>← Voltar</button>
        </div>
      </div>

      {/* Detalhes do produto */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>{produto?.nome || `Produto #${id}`}</h3>
        <p className="muted">
          Código de Barras: {produto?.codigoBarras || produto?.codigoBarras || '-'}
          <br />
          {produto?.descricao || '-'}
        </p>
      </div>

      {/* Seleção / Associação */}
      <div className="card" style={{ marginBottom: 16 }}>
        <h3 style={{ marginTop: 0 }}>Associar fornecedor</h3>
        <div className="toolbar" style={{ flexWrap: 'wrap' }}>
          <select
            className="input"
            value={fornecedorSelecionado}
            onChange={(e) => setFornecedorSelecionado(e.target.value)}
            disabled={saving}
            style={{ minWidth: 260 }}
          >
            <option value="">Selecione um fornecedor</option>
            {fornecedores.map(f => (
              <option key={f.id} value={f.id} disabled={jaAssociado(f.id)}>
                {f.nome} — {f.cnpj}{jaAssociado(f.id) ? ' (já associado)' : ''}
              </option>
            ))}
          </select>
          <button className="btn btn-primary" onClick={associar} disabled={saving || !fornecedorSelecionado}>
            Associar Fornecedor
          </button>
        </div>
      </div>

      {/* Lista de fornecedores associados */}
      <div>
        <h3 style={{ marginTop: 0, marginBottom: 12 }}>Fornecedores associados</h3>
        {associadosComDetalhes.length === 0 ? (
          <div className="card">
            <p className="muted">Nenhum fornecedor associado a este produto.</p>
          </div>
        ) : (
          <div className="list">
            {associadosComDetalhes.map(item => (
              <div className="list-item" key={item.assocId}>
                <div className="item-info">
                  <div className="item-title">{item.nome}</div>
                  <div className="item-sub">{item.cnpj || '-'}</div>
                </div>
                <div className="toolbar">
                  <button
                    className="btn btn-danger"
                    onClick={() => desassociar(item.assocId)}
                    disabled={saving}
                  >
                    Desassociar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}