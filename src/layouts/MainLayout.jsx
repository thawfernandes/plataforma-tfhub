import React, { useState, useEffect, useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { Sun, Moon, LogOut, Menu, X, MessageCircle, ShieldCheck } from 'lucide-react';
import { mockDb } from '../services/mockDb';
import { AuthContext } from '../context/AuthContext';
import { buildGeneralWhatsAppUrl } from '../utils/whatsappHelper';
import PhoenixLogo from '../components/PhoenixLogo/PhoenixLogo';
import styles from './MainLayout.module.css';

export default function MainLayout() {
  const [theme, setTheme] = useState(() => localStorage.getItem('tf_theme') || 'dark');
  const [menus, setMenus] = useState([]);
  const [footer, setFooter] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { user, isAdmin, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';

  const whatsappUrl = buildGeneralWhatsAppUrl(
    'Olá! Estou no site da TF Hub e gostaria de tirar uma dúvida.'
  );

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 30);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMenus(mockDb.get('menus') || []);
    setFooter(mockDb.get('footer'));
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('tf_theme', theme);
  }, [theme]);

  // Smooth scroll to hash when URL has hash
  useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1);
      const timer = setTimeout(() => {
        const element = document.getElementById(id);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
        }
      }, 250);
      return () => clearTimeout(timer);
    }
  }, [location.hash, location.pathname]);

  const handleMenuClick = (e, path) => {
    const sectionMap = {
      '/': 'top',
      '/#portfolio': 'portfolio',
      '/portfolio': 'portfolio',
      '/#produtos': 'produtos',
      '/produtos': 'produtos',
      '/#servicos': 'servicos',
      '/servicos': 'servicos',
      '/#sobre-nos': 'sobre-nos',
      '/sobre-nos': 'sobre-nos',
      '/#conteudo': 'conteudo',
      '/conteudo': 'conteudo',
      '/#contato': 'contato',
      '/contato': 'contato'
    };

    const sectionId = sectionMap[path];

    if (sectionId) {
      if (location.pathname === '/') {
        e.preventDefault();
        setMobileMenuOpen(false);
        if (sectionId === 'top') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          const element = document.getElementById(sectionId);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
          }
        }
      } else {
        e.preventDefault();
        setMobileMenuOpen(false);
        if (sectionId === 'top') {
          navigate('/');
        } else {
          navigate(`/#${sectionId}`);
        }
      }
    } else {
      setMobileMenuOpen(false);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isNavItemActive = (path) => {
    if (path === '/') return location.pathname === '/' && !location.hash;
    if (path.startsWith('/#')) {
      return location.pathname === '/' && location.hash === path.slice(1);
    }
    return location.pathname === path;
  };

  return (
    <div className={styles.appContainer}>
      {/* Fixed Transparent Top Panel */}
      <div className={`${styles.topPanel} ${scrolled ? styles.topPanelScrolled : ''} ${isHomePage && !scrolled ? styles.topPanelOnHero : ''}`}>
        {/* Top Reassurance & Construction Banner */}
        <div className={styles.topAnnouncementBar}>
          <span>🚧 Plataforma TF Hub em constante evolução e melhorias. Dúvidas ou suporte imediato?</span>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.topAnnouncementLink}
          >
            Fale com nossa equipe no WhatsApp →
          </a>
        </div>

        {/* Header / Navbar */}
        <header className={styles.header}>
          <div className={`container ${styles.navWrapper}`}>
            <Link
              to="/"
              className={styles.logo}
              onClick={(e) => handleMenuClick(e, '/')}
            >
              <PhoenixLogo size={38} />
              <span className={styles.logoText}>TF HUB</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className={styles.nav} aria-label="Navegação principal">
              {menus.map(item => (
                <Link
                  key={item.id}
                  to={item.path}
                  className={`${styles.navLink} ${isNavItemActive(item.path) ? styles.activeLink : ''}`}
                  onClick={(e) => handleMenuClick(e, item.path)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            {/* Actions */}
            <div className={styles.actions}>
              <button onClick={toggleTheme} className={styles.iconBtn} aria-label="Alternar tema">
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              </button>

              {isAdmin && user && (
                <div className={styles.userMenu}>
                  <Link to="/admin" className={styles.userBtn} title="Painel Admin">
                    <ShieldCheck size={16} style={{ color: 'var(--accent)' }} />
                    <span className={styles.userName}>Admin</span>
                  </Link>
                  <button onClick={handleLogout} className={styles.iconBtn} title="Sair">
                    <LogOut size={18} />
                  </button>
                </div>
              )}

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappCta}
              >
                <MessageCircle size={17} />
                <span>WhatsApp</span>
              </a>

              <button
                className={styles.mobileToggle}
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Abrir menu"
              >
                {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </header>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className={styles.mobileMenu}>
          <nav className={styles.mobileNav} aria-label="Menu mobile">
            {menus.map(item => (
              <Link
                key={item.id}
                to={item.path}
                className={`${styles.mobileNavLink} ${isNavItemActive(item.path) ? styles.activeLink : ''}`}
                onClick={(e) => handleMenuClick(e, item.path)}
              >
                {item.label}
              </Link>
            ))}

            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={styles.mobileWhatsappBtn}
              onClick={() => setMobileMenuOpen(false)}
            >
              <MessageCircle size={19} />
              <span>Falar no WhatsApp</span>
            </a>

            {isAdmin && user && (
              <Link
                to="/admin"
                className={styles.mobileNavLink}
                onClick={() => setMobileMenuOpen(false)}
              >
                Painel Admin
              </Link>
            )}
          </nav>
        </div>
      )}

      {/* Main Page Content */}
      <main className={`${styles.main} ${!isHomePage ? styles.mainWithOffset : ''}`}>
        <Outlet />
      </main>

      {/* Floating Quick-Edit Bar (visible only when logged in as Admin) */}
      {isAdmin && user && (
        <div className={styles.adminFloatingBar} role="region" aria-label="Atalhos de edição">
          <Link to="/admin/portfolio" className={styles.adminFloatingBtn}>
            <ShieldCheck size={15} />
            <span>Editar Portfólio</span>
          </Link>
          <Link to="/admin/conteudo" className={styles.adminFloatingSubBtn}>
            + Conteúdo
          </Link>
          <Link to="/admin" className={styles.adminFloatingSubBtn}>
            Painel
          </Link>
        </div>
      )}

      {/* Dynamic Footer */}
      {footer && (
        <footer className={styles.footer}>
          <div className="container">
            <div className={styles.footerGrid}>
              <div className={styles.footerBrand}>
                <div className={styles.logo}>
                  <PhoenixLogo size={30} />
                  <span className={styles.logoText}>TF HUB</span>
                </div>
                <p className={styles.footerAbout}>{footer.aboutText}</p>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.footerWhatsapp}
                >
                  <MessageCircle size={16} />
                  <span>Conversar no WhatsApp</span>
                </a>
              </div>
              <div className={styles.footerLinks}>
                <h4>Navegação</h4>
                <ul>
                  {footer.links.map((link, idx) => (
                    <li key={idx}>
                      <Link
                        to={link.path}
                        onClick={(e) => handleMenuClick(e, link.path)}
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <div className={styles.footerBottom}>
              <p>{footer.copyright}</p>
            </div>
          </div>
        </footer>
      )}
    </div>
  );
}
