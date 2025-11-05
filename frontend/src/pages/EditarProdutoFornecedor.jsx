import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

export default function EditarProdutoFornecedor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [produtos, setProdutos] = React.useState([]);
  const [fornecedores, setFornecedores] = React.useState([]);
  const [form, setForm] = React.useState({
    produto_id: '',
    fornecedor_id: '',
    data_associacao: ''
  });
  const [errors, setErrors] = React.useState({});
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    const carregar = async () => {
      try {
        const [rAssoc, rProd, rFor] = await Promise.all([
          fetch(`/api/produto-fornecedor/list/${id}`),
          fetch('/api/produto/list'),
          fetch('/api/fornecedor/list')
        ]);

        if (!rAssoc.ok) throw new Error('Falha ao carregar associação');
        const assoc = await rAssoc.json();
        const prod = rProd.ok ? await rProd.json() : [];
        const forn = rFor.ok ? await rFor.json() : [];

        setProdutos(prod || []);
        setFornecedores(forn || []);

        const data = assoc.data_associacao ? new Date(assoc.data_associacao).toISOString().split('T')[0] : '';
        setForm({
          produto_id: String(assoc.produto_id || ''),
          fornecedor_id: String(assoc.fornecedor_id || ''),
          data_associacao: data
        });
      } catch (e) {
        console.error(e);
        alert('Erro ao carregar associação');
        navigate('/produto-fornecedor');
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validar = () => {
    const e = {};
    if (!form.produto_id) e.produto_id = 'Selecione um produto';
    if (!form.fornecedor_id) e.fornecedor_id = 'Selecione um fornecedor';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    setSaving(true);
    try {
      const payload = {
        produto_id: Number(form.produto_id),
        fornecedor_id: Number(form.fornecedor_id),
        data_associacao: form.data_associacao ? new Date(form.data_associacao).toISOString() : new Date().toISOString()
      };

      const r = await fetch(`/api/produto-fornecedor/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (r.ok) {
        alert('Associação atualizada com sucesso!');
        navigate('/produto-fornecedor');
      } else {
        const err = await r.json().catch(() => ({}));
        if ((err.error || '').toLowerCase().includes('associado')) {
          setErrors(prev => ({ ...prev, geral: err.error || 'Fornecedor já está associado a este produto!' }));
        } else {
          alert('Erro ao atualizar: ' + (err.error || err.message || 'Erro desconhecido'));
        }
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    } finally {
      setSaving(false);
    }
  };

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
          <h1 className="title">Editar Associação</h1>
        </div>
        <div className="toolbar">
          <button className="btn" type="button" onClick={() => navigate(-1)} disabled={saving}>← Voltar</button>
        </div>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {errors.geral && (
          <div className="card" style={{ marginBottom: 16, borderColor: 'var(--danger)' }}>
            <span className="error-text">{errors.geral}</span>
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="produto_id">Produto *</label>
          <select
            id="produto_id"
            name="produto_id"
            className={`input ${errors.produto_id ? 'error' : ''}`}
            value={form.produto_id}
            onChange={handleChange}
            disabled={saving}
          >
            <option value="">Selecione um produto</option>
            {produtos.map(p => (
              <option key={p.id} value={p.id}>
                {p.nome} - {p.codigoBarras || p.codigoBarras || 'Sem código'}
              </option>
            ))}
          </select>
          {errors.produto_id && <span className="error-text">{errors.produto_id}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="fornecedor_id">Fornecedor *</label>
          <select
            id="fornecedor_id"
            name="fornecedor_id"
            className={`input ${errors.fornecedor_id ? 'error' : ''}`}
            value={form.fornecedor_id}
            onChange={handleChange}
            disabled={saving}
          >
            <option value="">Selecione um fornecedor</option>
            {fornecedores.map(f => (
              <option key={f.id} value={f.id}>
                {f.nome} - {f.cnpj}
              </option>
            ))}
          </select>
          {errors.fornecedor_id && <span className="error-text">{errors.fornecedor_id}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="data_associacao">Data de Associação</label>
          <input
            id="data_associacao"
            name="data_associacao"
            type="date"
            className="input"
            value={form.data_associacao}
            onChange={handleChange}
            disabled={saving}
          />
        </div>

        <div>
          <button className="btn btn-primary" type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar Alterações'}
          </button>
        </div>
      </form>
    </div>
  );
}