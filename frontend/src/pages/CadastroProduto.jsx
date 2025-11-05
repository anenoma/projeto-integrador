import React from 'react';
import { useNavigate } from 'react-router-dom';

const CATEGORIAS = ['Eletrônicos', 'Alimentos', 'Vestuário', 'Limpeza', 'Papelaria', 'Outro'];

export default function CadastroProduto() {
  const navigate = useNavigate();
  const [form, setForm] = React.useState({
    nome: '',
    codigoBarras: '',
    descricao: '',
    quantidade: '',
    categoria: '',
    categoriaOutro: '',
    validade: '',
    imagem: null, // sem upload backend
  });
  const [erros, setErros] = React.useState({});
  const [produtos, setProdutos] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    (async () => {
      try {
        const r = await fetch('http://localhost:3000/api/produto/list');
        if (r.ok) {
          const data = await r.json();
          setProdutos(data || []);
        }
      } catch (e) {
        console.error(e);
      }
    })();
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;

    if (name === 'imagem') {
      setForm(prev => ({ ...prev, imagem: files && files[0] ? files[0] : null }));
      return;
    }

    if (name === 'codigoBarras' || name === 'quantidade') {
      // manter numérico
      const onlyDigits = value.replace(/\D/g, '');
      setForm(prev => ({ ...prev, [name]: onlyDigits }));
      if (erros[name]) setErros(prev => ({ ...prev, [name]: '' }));
      return;
    }

    setForm(prev => ({ ...prev, [name]: value }));
    if (erros[name]) setErros(prev => ({ ...prev, [name]: '' }));
  };

  const validar = () => {
    const e = {};
    if (!form.nome.trim()) e.nome = 'Nome do produto é obrigatório';
    if (!form.descricao.trim()) e.descricao = 'Descrição é obrigatória';

    if (!form.codigoBarras.trim()) e.codigoBarras = 'Código de barras é obrigatório';
    else if (form.codigoBarras.length < 6) e.codigoBarras = 'Código de barras muito curto';

    if (form.quantidade !== '' && Number.isNaN(Number(form.quantidade))) {
      e.quantidade = 'Quantidade deve ser numérica';
    }

    if (!form.categoria) e.categoria = 'Categoria é obrigatória';
    if (form.categoria === 'Outro' && !form.categoriaOutro.trim()) {
      e.categoriaOutro = 'Especifique a categoria';
    }

    // Checagem de duplicidade de código de barras (cliente)
    const duplicado = produtos.find(p => String(p.codigoBarras || p.codigoBarras || '').replace(/\D/g, '') === form.codigoBarras);
    if (duplicado) {
      e.codigoBarras = 'Produto com este código de barras já está cadastrado!';
    }

    setErros(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validar()) return;

    setLoading(true);
    try {
      // Montagem do payload esperado pelo backend
      const payload = {
        nome: form.nome.trim(),
        codigoBarras: form.codigoBarras,
        descricao: form.descricao.trim(),
        quantidade: form.quantidade ? Number(form.quantidade) : 0,
        categoria: form.categoria === 'Outro' ? form.categoriaOutro.trim() : form.categoria,
        validade: form.validade || null,
        // imagem: não enviar (backend não implementado)
      };

      const r = await fetch('http://localhost:3000/api/produto/new', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (r.ok) {
        alert('Produto cadastrado com sucesso!');
        window.location.href = '/produtos';
      } else {
        const err = await r.json().catch(() => ({}));
        if (err?.error?.includes('código') || err?.message?.includes('código')) {
          setErros(prev => ({ ...prev, codigoBarras: err.error || err.message }));
        } else {
          alert('Erro ao cadastrar produto: ' + (err.error || err.message || 'Erro desconhecido'));
        }
      }
    } catch (e) {
      console.error(e);
      alert('Erro ao conectar com o servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleVoltar = () => navigate(-1);

  return (
    <div className="container">
      <div className="header">
        <div className="brand">
          <span className="badge">Produtos</span>
          <h1 className="title">Cadastro de Produto</h1>
        </div>
        <div className="toolbar">
          <button type="button" className="btn" onClick={handleVoltar} disabled={loading}>← Voltar</button>
        </div>
      </div>

      <form className="form" onSubmit={handleSubmit} noValidate>
        <div className="field">
          <label className="label" htmlFor="nome">Nome do Produto *</label>
          <input
            id="nome"
            name="nome"
            className={`input ${erros.nome ? 'error' : ''}`}
            placeholder="Insira o nome do produto"
            value={form.nome}
            onChange={handleChange}
            disabled={loading}
          />
          {erros.nome && <span className="error-text">{erros.nome}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="codigoBarras">Código de Barras *</label>
          <input
            id="codigoBarras"
            name="codigoBarras"
            className={`input ${erros.codigoBarras ? 'error' : ''}`}
            placeholder="Insira o código de barras"
            value={form.codigoBarras}
            onChange={handleChange}
            disabled={loading}
            inputMode="numeric"
          />
          {erros.codigoBarras && <span className="error-text">{erros.codigoBarras}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="descricao">Descrição *</label>
          <textarea
            id="descricao"
            name="descricao"
            className={`textarea ${erros.descricao ? 'error' : ''}`}
            placeholder="Descreva brevemente o produto"
            value={form.descricao}
            onChange={handleChange}
            disabled={loading}
            rows={4}
          />
          {erros.descricao && <span className="error-text">{erros.descricao}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="quantidade">Quantidade em Estoque</label>
          <input
            id="quantidade"
            name="quantidade"
            className={`input ${erros.quantidade ? 'error' : ''}`}
            placeholder="Quantidade disponível"
            value={form.quantidade}
            onChange={handleChange}
            disabled={loading}
            inputMode="numeric"
          />
          {erros.quantidade && <span className="error-text">{erros.quantidade}</span>}
        </div>

        <div className="field">
          <label className="label" htmlFor="categoria">Categoria *</label>
          <select
            id="categoria"
            name="categoria"
            className={`input ${erros.categoria ? 'error' : ''}`}
            value={form.categoria}
            onChange={handleChange}
            disabled={loading}
          >
            <option value="">Selecione uma categoria</option>
            {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          {erros.categoria && <span className="error-text">{erros.categoria}</span>}
        </div>

        {form.categoria === 'Outro' && (
          <div className="field">
            <label className="label" htmlFor="categoriaOutro">Especifique a categoria</label>
            <input
              id="categoriaOutro"
              name="categoriaOutro"
              className={`input ${erros.categoriaOutro ? 'error' : ''}`}
              placeholder="Informe a categoria"
              value={form.categoriaOutro}
              onChange={handleChange}
              disabled={loading}
            />
            {erros.categoriaOutro && <span className="error-text">{erros.categoriaOutro}</span>}
          </div>
        )}

        <div className="field">
          <label className="label" htmlFor="validade">Data de Validade (se aplicável)</label>
          <input
            id="validade"
            name="validade"
            type="date"
            className="input"
            value={form.validade}
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        <div className="field">
          <label className="label" htmlFor="imagem">Imagem do Produto (opcional)</label>
          <input
            id="imagem"
            name="imagem"
            type="file"
            accept="image/*"
            className="input"
            onChange={handleChange}
            disabled={loading}
          />
          <span className="muted">Upload ainda não enviado ao backend.</span>
        </div>

        <div>
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? 'Cadastrando...' : 'Cadastrar'}
          </button>
        </div>
      </form>
    </div>
  );
}