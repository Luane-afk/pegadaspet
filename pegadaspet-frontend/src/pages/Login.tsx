import { LogIn, PawPrint } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { entrar } from '../services/api';

type EstadoLocalizacao = {
  mensagem?: string;
};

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
    { top: '10%', left: '5%' },
    { top: '70%', left: '85%' },
    { top: '30%', left: '92%' },
    { top: '85%', left: '15%' },
    { top: '50%', left: '2%' },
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
            animationDelay: `${i * -1.5}s`,
          }}
        />
      ))}
    </div>
  );
};

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const navigate = useNavigate();
  const location = useLocation();
  const estado = location.state as EstadoLocalizacao | null;
  const mensagem = estado?.mensagem;

  useEffect(() => {
    if (mensagem) {
      window.history.replaceState({}, document.title);
    }
  }, [mensagem]);

  async function enviar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const resposta = await entrar(email.trim().toLowerCase(), senha);
      localStorage.setItem('pegadaspet_access', resposta.access);
      localStorage.setItem('pegadaspet_refresh', resposta.refresh);
      localStorage.setItem('pegadaspet_usuario', JSON.stringify(resposta.usuario));

      const destino = localStorage.getItem('pegadaspet_redirecionar_apos_login');
      localStorage.removeItem('pegadaspet_redirecionar_apos_login');
      navigate(destino || '/perfil', { replace: true });
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível entrar.');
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

        <h1>Bem-vindo de volta</h1>
        <p>Entre para continuar ajudando a rede Pegadas Pet.</p>

        {mensagem && <div className="form-info">{mensagem}</div>}

        <form onSubmit={enviar}>
          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              placeholder="voce@email.com"
              disabled={carregando}
            />
          </label>

          <label>
            Senha
            <input
              type="password"
              value={senha}
              onChange={(event) => setSenha(event.target.value)}
              required
              autoComplete="current-password"
              placeholder="Sua senha"
              disabled={carregando}
            />
          </label>

          {erro && <div className="form-error">{erro}</div>}

          <button
            disabled={carregando}
            className="button button-primary button-full"
            type="submit"
          >
            <LogIn size={18} />
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <button className="google-button" type="button" disabled={carregando}>
          <svg width="20" height="20" viewBox="0 0 48 48">
            <path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12c0-6.627,5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24c0,11.045,8.955,20,20,20c11.045,0,20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z" />
            <path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z" />
            <path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z" />
            <path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.571c0.001-0.001,0.002-0.001,0.003-0.002l6.19,5.238C36.971,39.205,44,34,44,24C44,22.659,43.862,21.35,43.611,20.083z" />
          </svg>
          <span>Continuar com Google</span>
        </button>

        <p className="auth-footer">
          Ainda não tem conta? <Link to="/cadastro">Cadastre-se</Link>
        </p>
      </div>
    </section>
  );
}