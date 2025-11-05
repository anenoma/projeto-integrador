import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import './CadastroFornecedor.css';

export default function EditarFornecedor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nome: '',
    cnpj: '',
    endereco: '',
    telefone: '',
    email: '',
    contato: ''
  });

  const [errors, setErrors] = useState({});
  const [fornecedores, setFornecedores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const carregar = async () => {
      try {
        // Carrega todos (para validar CNPJ duplicado)
        const listResp = await fetch('/api/fornecedor/list');
        const lista = listResp.ok ? await listResp.json() : [];
        setFornecedores(lista || []);

        // Carrega fornecedor atual
        const resp = await fetch(`/api/fornecedor/list/${id}`);
        if (!resp.ok) throw new Error('Falha ao carregar fornecedor');
        const f = await resp.json();

        setFormData({
          nome: f.nome || '',
          cnpj: formatarCNPJ(String(f.cnpj || '')),
          endereco: f.endereco || '',
          telefone: formatarTelefone(String(f.telefone || '')),
          email: f.email || '',
          contato: f.contato || ''
        });
      } catch (e) {
        console.error(e);
        alert('Erro ao carregar fornecedor');
        navigate('/fornecedores');
      } finally {
        setLoading(false);
      }
    };
    carregar();
  }, [id, navigate]);

  const formatarCNPJ = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 14) {
      if (numbers.length <= 2) return numbers;
      if (numbers.length <= 5) return `${numbers.slice(0, 2)}.${numbers.slice(2)}`;
      if (numbers.length <= 8) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5)}`;
      if (numbers.length <= 12) return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8)}`;
      return `${numbers.slice(0, 2)}.${numbers.slice(2, 5)}.${numbers.slice(5, 8)}/${numbers.slice(8, 12)}-${numbers.slice(12, 14)}`;
    }
    return numbers.slice(0, 14);
  };

  const formatarTelefone = (value) => {
    const numbers = value.replace(/\D/g, '');
    if (numbers.length <= 11) {
      if (numbers.length <= 2) return `(${numbers}`;
      if (numbers.length <= 6) return `(${numbers.slice(0, 2)}) ${numbers.slice(2)}`;
      if (numbers.length <= 10) return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 6)}-${numbers.slice(6)}`;
      return `(${numbers.slice(0, 2)}) ${numbers.slice(2, 7)}-${numbers.slice(7)}`;
    }
    return numbers.slice(0, 11);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let formattedValue = value;

    if (name === 'cnpj') {
      formattedValue = formatarCNPJ(value);
    } else if (name === 'telefone') {
      formattedValue = formatarTelefone(value);
    }

    setFormData(prev => ({
      ...prev,
      [name]: formattedValue
    }));

    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validarFormulario = () => {
    const novosErros = {};

    if (!formData.nome.trim()) {
      novosErros.nome = 'Nome da empresa é obrigatório';
    } else if (formData.nome.trim().length < 2) {
      novosErros.nome = 'Nome da empresa deve ter pelo menos 2 caracteres';
    }

    const cnpjNumeros = formData.cnpj.replace(/\D/g, '');
    if (!formData.cnpj.trim()) {
      novosErros.cnpj = 'CNPJ é obrigatório';
    } else if (cnpjNumeros.length !== 14) {
      novosErros.cnpj = 'CNPJ deve ter 14 dígitos';
    } else {
      // Duplicidade (desconsiderando o próprio registro)
      const existe = (fornecedores || []).find(f =>
        String(f.id) !== String(id) &&
        String(f.cnpj || '').replace(/\D/g, '') === cnpjNumeros
      );
      if (existe) {
        novosErros.cnpj = 'Fornecedor com esse CNPJ já está cadastrado!';
      }
    }

    if (!formData.endereco.trim()) {
      novosErros.endereco = 'Endereço é obrigatório';
    } else if (formData.endereco.trim().length < 10) {
      novosErros.endereco = 'Endereço deve ter pelo menos 10 caracteres';
    }

    const telefoneNumeros = formData.telefone.replace(/\D/g, '');
    if (!formData.telefone.trim()) {
      novosErros.telefone = 'Telefone é obrigatório';
    } else if (telefoneNumeros.length < 10) {
      novosErros.telefone = 'Telefone deve ter pelo menos 10 dígitos';
    }

    if (!formData.email.trim()) {
      novosErros.email = 'E-mail é obrigatório';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      novosErros.email = 'E-mail inválido';
    }

    if (!formData.contato.trim()) {
      novosErros.contato = 'Contato principal é obrigatório';
    } else if (formData.contato.trim().length < 2) {
      novosErros.contato = 'Contato principal deve ter pelo menos 2 caracteres';
    }

    setErrors(novosErros);
    return Object.keys(novosErros).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validarFormulario()) return;

    setSaving(true);
    try {
      const dadosParaEnviar = {
        ...formData,
        cnpj: formData.cnpj.replace(/\D/g, ''),
        telefone: formData.telefone.replace(/\D/g, '')
      };

      const response = await fetch(`/api/fornecedor/update/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosParaEnviar),
      });

      if (response.ok) {
        alert('Fornecedor atualizado com sucesso!');
        navigate('/fornecedores');
      } else {
        const errorData = await response.json().catch(() => ({}));
        alert('Erro ao atualizar fornecedor: ' + (errorData.message || 'Erro desconhecido'));
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao conectar com o servidor');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="cadastro-fornecedor">
        <header className="cabecalho">
          <h1>Editar Fornecedor</h1>
        </header>
        <p style={{ color: '#9ca3af' }}>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="cadastro-fornecedor">
      <header className="cabecalho">
        <button
          type="button"
          className="btn-voltar"
          onClick={() => navigate(-1)}
          disabled={saving}
        >
          ← Voltar
        </button>
        <h1>Editar Fornecedor</h1>
      </header>

      <form onSubmit={handleSubmit} className="formulario" noValidate>
        <div className="campo">
          <label htmlFor="nome">Nome da Empresa *</label>
          <input
            type="text"
            id="nome"
            name="nome"
            value={formData.nome}
            onChange={handleChange}
            placeholder="Insira o nome da empresa"
            className={errors.nome ? 'erro' : ''}
            disabled={saving}
          />
          {errors.nome && <span className="mensagem-erro">{errors.nome}</span>}
        </div>

        <div className="campo">
          <label htmlFor="cnpj">CNPJ *</label>
          <input
            type="text"
            id="cnpj"
            name="cnpj"
            value={formData.cnpj}
            onChange={handleChange}
            placeholder="00.000.000/0000-00"
            className={errors.cnpj ? 'erro' : ''}
            disabled={saving}
          />
          {errors.cnpj && <span className="mensagem-erro">{errors.cnpj}</span>}
        </div>

        <div className="campo">
          <label htmlFor="endereco">Endereço *</label>
          <textarea
            id="endereco"
            name="endereco"
            value={formData.endereco}
            onChange={handleChange}
            placeholder="Insira o endereço completo da empresa"
            rows="3"
            className={errors.endereco ? 'erro' : ''}
            disabled={saving}
          />
          {errors.endereco && <span className="mensagem-erro">{errors.endereco}</span>}
        </div>

        <div className="campo">
          <label htmlFor="telefone">Telefone *</label>
          <input
            type="text"
            id="telefone"
            name="telefone"
            value={formData.telefone}
            onChange={handleChange}
            placeholder="(00) 0000-0000"
            className={errors.telefone ? 'erro' : ''}
            disabled={saving}
          />
          {errors.telefone && <span className="mensagem-erro">{errors.telefone}</span>}
        </div>

        <div className="campo">
          <label htmlFor="email">E-mail *</label>
          <input
            type="email"
            id="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="exemplo@fornecedor.com"
            className={errors.email ? 'erro' : ''}
            disabled={saving}
          />
          {errors.email && <span className="mensagem-erro">{errors.email}</span>}
        </div>

        <div className="campo">
          <label htmlFor="contato">Contato Principal *</label>
          <input
            type="text"
            id="contato"
            name="contato"
            value={formData.contato}
            onChange={handleChange}
            placeholder="Nome do contato principal"
            className={errors.contato ? 'erro' : ''}
            disabled={saving}
          />
          {errors.contato && <span className="mensagem-erro">{errors.contato}</span>}
        </div>

        <button
          type="submit"
          className="btn-cadastrar"
          disabled={saving}
        >
          {saving ? 'Salvando...' : 'Salvar Alterações'}
        </button>
      </form>
    </div>
  );
}