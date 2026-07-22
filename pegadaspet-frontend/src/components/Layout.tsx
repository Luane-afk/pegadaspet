import {
  HandCoins,
  HeartHandshake,
  Home,
  Map,
  Menu,
  PawPrint,
  UserRound,
  X,
  Mail,
  Phone,
  MapPin,
  Shield,
  Heart,
  Users,
  Award,
} from 'lucide-react'
import { useState } from 'react'
import {
  NavLink,
  Outlet,
  useLocation,
} from 'react-router-dom'

const links = [
  { to: '/', label: 'Início', icon: Home },
  { to: '/mapa', label: 'Mapa', icon: Map },
  { to: '/adocao', label: 'Adoção', icon: PawPrint },
  {
    to: '/apoio',
    label: 'Rede de apoio',
    icon: HeartHandshake,
  },
  { to: '/doar', label: 'Doar', icon: HandCoins },
]

export default function Layout() {
  const [menuAberto, setMenuAberto] = useState(false)
  useLocation()

  const estaLogado = Boolean(
    localStorage.getItem('pegadaspet_access'),
  )

  function fecharMenu() {
    setMenuAberto(false)
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink
          to="/"
          className="brand"
          onClick={fecharMenu}
        >
          <span className="brand-mark">
            <PawPrint size={23} />
          </span>
          <span>
            Pegadas <strong>Pet</strong>
          </span>
        </NavLink>

        <button
          className="menu-button"
          onClick={() => setMenuAberto(!menuAberto)}
          aria-label={menuAberto ? 'Fechar menu' : 'Abrir menu'}
          type="button"
        >
          {menuAberto ? <X /> : <Menu />}
        </button>

        <nav className={menuAberto ? 'nav nav-open' : 'nav'}>
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={fecharMenu}
              className={({ isActive }) =>
                isActive ? 'nav-link active' : 'nav-link'
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}

          <NavLink
            to={estaLogado ? '/perfil' : '/login'}
            className="button button-outline"
            onClick={fecharMenu}
          >
            <UserRound size={18} />
            {estaLogado ? 'Meu perfil' : 'Entrar'}
          </NavLink>
        </nav>
      </header>

      <main>
        <Outlet />
      </main>

      {/* ===== RODAPÉ MODERNO ===== */}
      <footer className="footer-modern">
        <div className="footer-container">
          <div className="footer-grid">
            {/* Coluna 1 - Marca */}
            <div className="footer-brand-col">
              <div className="footer-brand">
                <span className="footer-brand-mark">
                  <PawPrint size={24} />
                </span>
                <span>
                  Pegadas <strong>Pet</strong>
                </span>
              </div>
              <p className="footer-description">
                Mobilização social e tecnologia a serviço da proteção animal. 
                Conectamos pessoas, protetores e pets para transformar vidas.
              </p>
            </div>

            {/* Coluna 2 - Links Rápidos */}
            <div className="footer-col">
              <h4 className="footer-title">Navegação</h4>
              <ul className="footer-links-list">
                <li><NavLink to="/mapa">Mapa colaborativo</NavLink></li>
                <li><NavLink to="/adocao">Adoção</NavLink></li>
                <li><NavLink to="/apoio">Rede de apoio</NavLink></li>
                <li><NavLink to="/doar">Doar</NavLink></li>
                <li><NavLink to="/novo-alerta">Novo alerta</NavLink></li>
              </ul>
            </div>

            {/* Coluna 3 - Recursos */}
            <div className="footer-col">
              <h4 className="footer-title">Recursos</h4>
              <ul className="footer-links-list">
                <li><a href="#">Como funciona</a></li>
                <li><a href="#">Depoimentos</a></li>
                <li><a href="#">Parceiros</a></li>
                <li><a href="#">Blog</a></li>
                <li><a href="#">FAQ</a></li>
              </ul>
            </div>

            {/* Coluna 4 - Contato */}
            <div className="footer-col">
              <h4 className="footer-title">Contato</h4>
              <ul className="footer-contact-list">
                <li>
                  <Mail size={18} />
                  <span>contato@pegadaspet.com</span>
                </li>
                <li>
                  <Phone size={18} />
                  <span>(21) 99999-9999</span>
                </li>
                <li>
                  <MapPin size={18} />
                  <span>Rio de Janeiro, RJ</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Linha divisória com estatísticas */}
          <div className="footer-divider"></div>

          <div className="footer-stats-row">
            <div className="footer-stat">
              <Shield size={20} />
              <span>+ animais ajudados</span>
            </div>
            <div className="footer-stat">
              <Heart size={20} />
              <span>+ adoções realizadas</span>
            </div>
            <div className="footer-stat">
              <Users size={20} />
              <span>+ protetores parceiros</span>
            </div>
            <div className="footer-stat">
              <Award size={20} />
              <span>Plataforma verificada</span>
            </div>
          </div>

          {/* Rodapé inferior */}
          <div className="footer-bottom">
            <span>
              © 2024 Pegadas Pet. Todos os direitos reservados.
            </span>
            <div className="footer-bottom-links">
              <a href="#">Política de Privacidade</a>
              <span className="footer-dot">•</span>
              <a href="#">Termos de Uso</a>
              <span className="footer-dot">•</span>
              <a href="#">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}