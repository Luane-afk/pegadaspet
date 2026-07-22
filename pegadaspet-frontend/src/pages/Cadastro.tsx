import { PawPrint, UserPlus } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cadastrar } from '../services/api';

// Componente de ondas abstratas
const WaveBackground = () => {
  return (
    <div className="wave-background">
      <div className="wave" />
      <div className="wave" />
      <div className="wave" />
    </div>
  );
};

// Componente de partículas
const Particles = () => {
  const positions = [
    { top: '15%', left: '8%' },
    { top: '75%', left: '90%' },
    { top: '25%', left: '95%' },
    { top: '90%', left: '10%' },
    { top: '45%', left: '5%' },
  ];

  return (
    <div className="particles-container">
      {positions.map((pos, i) => (
        <div
          key={i}
          className="particle"
          style={{
            top: pos.top,
            left: pos.left,
            animationDelay: `${i * -1.8}s`,
          }}
        />
      ))}
    </div>
  );
};

export default function Cadastro() {
  const [nomeUsuario, setNomeUsuario] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);
  const navigate = useNavigate();

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      await cadastrar(nomeUsuario.trim(), email.trim().toLowerCase(), senha);
      navigate('/login', {
        replace: true,
        state: { mensagem: 'Conta criada com sucesso! Faça login para continuar.' },
      });
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível realizar o cadastro.');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="auth-page">
      <WaveBackground />
      <Particles />
      <div className="auth-card auth-card-large slide-up">
        <div className="auth-logo">
          <span className="brand-mark">
            <PawPrint />
          </span>
        </div>

        <h1>Faça parte dessa rede</h1>
        <p>Crie sua conta e ajude a transformar a causa animal.</p>

        <form onSubmit={enviar}>
          <label>
            Nome de usuário
            <input
              value={nomeUsuario}
              onChange={(e) => setNomeUsuario(e.target.value)}
              required
              placeholder="Como deseja ser chamado"
            />
          </label>

          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="voce@email.com"
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              minLength={8}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              required
              placeholder="Mínimo de 8 caracteres"
            />
          </label>

          {erro && <div className="form-error">{erro}</div>}

          <button
            type="submit"
            disabled={carregando}
            className="button button-primary button-full"
          >
            <UserPlus size={18} />
            {carregando ? 'Criando conta...' : 'Criar conta'}
          </button>
        </form>

        <p className="auth-footer">
          Já possui uma conta? <Link to="/login">Entrar</Link>
        </p>
      </div>
    </section>
  );
}