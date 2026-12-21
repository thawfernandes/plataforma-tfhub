import React, { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import { Lock, Mail, ShieldCheck, ArrowRight } from 'lucide-react';
import PhoenixLogo from '../../../components/PhoenixLogo/PhoenixLogo';

export default function LoginView() {
  const { loginWithCredentials, login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setLoading(true);

    try {
      const res = await loginWithCredentials(loginEmail, loginPassword);
      if (res.success && res.user?.role === 'admin') {
        navigate('/admin');
      } else {
        setErrorMsg('Acesso restrito à administração da TF Hub.');
      }
    } catch {
      setErrorMsg('Erro de conexão ao autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAdminLogin = () => {
    login('admin');
    navigate('/admin');
  };

  const inputStyle = {
    width: '100%',
    padding: '12px 14px 12px 40px',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1.5px solid var(--border-color)',
    borderRadius: '10px',
    color: 'var(--text-primary)',
    fontSize: '0.9rem',
    fontFamily: 'inherit',
    transition: 'border-color 0.2s ease',
    boxSizing: 'border-box'
  };

  return (
    <div style={{ minHeight: '72vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '2rem 1rem' }}>
      <div
        className="card"
        style={{
          maxWidth: '440px',
          width: '100%',
          padding: '2.25rem',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border-color)',
          borderRadius: '18px',
          boxShadow: '0 16px 40px rgba(0, 0, 0, 0.4)'
        }}
      >
        {/* Header Branding */}
        <div style={{ textAlign: 'center', marginBottom: '1.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem' }}>
            <PhoenixLogo size={52} />
          </div>
          <h2 style={{ fontSize: '1.55rem', fontWeight: 800, margin: '0 0 6px 0', letterSpacing: '-0.5px' }}>
            Acesso <span style={{ color: 'var(--accent)' }}>Administrativo</span>
          </h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', margin: 0 }}>
            Área interna exclusiva para gerenciamento da Plataforma TF Hub.
          </p>
        </div>

        {errorMsg && (
          <div style={{ background: 'rgba(239, 68, 68, 0.12)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#ef4444', padding: '10px 14px', borderRadius: '10px', fontSize: '0.85rem', marginBottom: '1.25rem', fontWeight: 600 }}>
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
              E-mail Administrativo
            </label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="text"
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                style={inputStyle}
                placeholder="admin@tfhub.com.br"
                required
              />
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
              Senha de Acesso
            </label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)' }} />
              <input
                type="password"
                value={loginPassword}
                onChange={e => setLoginPassword(e.target.value)}
                style={inputStyle}
                placeholder="••••••••"
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', fontSize: '0.95rem', fontWeight: 700, marginTop: '6px' }} disabled={loading}>
            <span>{loading ? 'Autenticando...' : 'Entrar no Painel Admin'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '1.5rem', paddingTop: '1.25rem' }}>
          <button
            type="button"
            onClick={handleQuickAdminLogin}
            className="btn btn-secondary"
            style={{ width: '100%', padding: '10px 12px', fontSize: '0.82rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', borderColor: 'var(--accent)', color: 'var(--accent)' }}
          >
            <ShieldCheck size={15} />
            <span>Acesso Rápido Administrador</span>
          </button>
        </div>
      </div>
    </div>
  );
}
