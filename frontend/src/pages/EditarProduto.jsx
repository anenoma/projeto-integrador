import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';

const CATEGORIAS = ['Eletrônicos', 'Alimentos', 'Vestuário', 'Limpeza', 'Papelaria', 'Outro'];

export default function EditarProduto() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = React.useState({
    nome: '',
    codigoBarras: '',
    descricao: '',
    quantidade: '',
    categoria: '',
    categoriaOutro: '',
    validade: '',
  });
  const [erros, setErros] = React.useState({});
  const [loading, setLoading] = React.useState(true);
  const [saving, setSaving] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const r = await fetch(`/api/produto/list/${id}`);
        if (!r.ok) throw new Error('Falha ao carregar');
        const p = await r.json();

        const codigo = String(p.codigoBarras || p.codigoBarras || '');
        const cat = String(p.categoria || '');
        setForm({
          nome: p.nome || '',
          codigoBarras: codigo.replace(/\D/g, ''),
          descricao: p.descricao || '',
          quantidade: p.quantidade != null ? String(p.quantidade) : '',
          categoria: CATEGORIAS.includes(cat) ? cat : (cat ? 'Outro' : ''),
          categoriaOutro: CATEGORIAS.includes(cat) ? '' : (cat || ''),
          validade: p.validade || '',
        });
      } catch (e) {
        console.error(e);
        alert('Erro ao carregar produto');
        navigate('/produtos');
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'codigoBarras' || name === 'quantidade') {
      const only = value.replace(/\D/g, '');
      setForm(prev => ({ ...prev, [name]: only }));
    } else {
      setForm(prev => ({ ...prev, [name]: value }));
    }
    if (erros[name]) setErros(prev => ({ ...prev, [name]: '' }));
  };

  const validar = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Nome do produto é obrigatório';
    if (!form.descricao.trim()) e.descricao = 'Descrição é obrigatória';
    if (!form.codigoBarras.trim()) e.codigoBarras = 'Código de barras é obrigatório';
    if (form.quantidade !== '' && Number.isNaN(Number(form.quantidade))) e.quantidade = 'Quantidade deve ser numérica';
    if (!form.categoria) e.categoria = 'Categoria é obrigatória';
    if (form.categoria === 'Outro' && !form.categoriaOutro.trim()) e.categoriaOutro = 'Especifique a categoria';
    setErros(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;
    setSaving(true);
    try {
      const payload = {
        nome: form.nome.trim(),
        codigoBarras: form.codigoBarras,
        descricao: form.descricao.trim(),
        quantidade: form.quantidade ? Number(form.quantidade) : 0,
        categoria: form.categoria === 'Outro' ? form.categoriaOutro.trim() : form.categoria,
        validade: form.validade || null,
      };

      const r = await fetch(`/api/produto/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (r.ok) {
        alert('Produto atualizado com sucesso!');
        navigate('/produtos');
      } else {
        const err = await r.json().catch(() => ({}));
        alert('Erro ao atualizar: ' + (err.error || err.message || 'Erro desconhecido'));
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="container"><p className="muted">Carregando...</p></div>;

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Produtos</span>
          <h1 className="title">Editar Produto</h1>
        </div>
        <div className="toolbar">
          <button className="btn" type="button" onClick={() => navigate(-1)} disabled={saving}>← Voltar</button>
        </div>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="label" htmlFor="nome">Nome *</label>
          <input id="nome" name="nome" className={`input ${erros.nome ? 'error' : ''}`} value={form.nome} onChange={handleChange} disabled={saving} />
          {erros.nome && <span className="error-text">{erros.nome}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="codigoBarras">Código de Barras *</label>
          <input id="codigoBarras" name="codigoBarras" className={`input ${erros.codigoBarras ? 'error' : ''}`} value={form.codigoBarras} onChange={handleChange} disabled={saving} inputMode="numeric" />
          {erros.codigoBarras && <span className="error-text">{erros.codigoBarras}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="descricao">Descrição *</label>
          <textarea id="descricao" name="descricao" className={`textarea ${erros.descricao ? 'error' : ''}`} rows={4} value={form.descricao} onChange={handleChange} disabled={saving} />
          {erros.descricao && <span className="error-text">{erros.descricao}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="quantidade">Quantidade</label>
          <input id="quantidade" name="quantidade" className={`input ${erros.quantidade ? 'error' : ''}`} value={form.quantidade} onChange={handleChange} disabled={saving} inputMode="numeric" />
          {erros.quantidade && <span className="error-text">{erros.quantidade}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="categoria">Categoria *</label>
          <select id="categoria" name="categoria" className={`input ${erros.categoria ? 'error' : ''}`} value={form.categoria} onChange={handleChange} disabled={saving}>
            <option value="">Selecione uma categoria</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {erros.categoria && <span className="error-text">{erros.categoria}</span>}
        </div>

        {form.categoria === 'Outro' && (
          <div className="field">
            <label className="label" htmlFor="categoriaOutro">Especifique a categoria</label>
            <input id="categoriaOutro" name="categoriaOutro" className={`input ${erros.categoriaOutro ? 'error' : ''}`} value={form.categoriaOutro} onChange={handleChange} disabled={saving} />
            {erros.categoriaOutro && <span className="error-text">{erros.categoriaOutro}</span>}
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="validade">Validade</label>
          <input id="validade" name="validade" type="date" className="input" value={form.validade} onChange={handleChange} disabled={saving} />
        </div>

        <div>
          <button className="btn btn-primary" type="submit" disabled={saving}>{saving ? 'Salvando...' : 'Salvar Alterações'}</button>
        </div>
      </form>
    </div>
  );
}