import React, { useState, useContext, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, ShoppingBag, Briefcase, FileText, FolderGit,
  Award, MessageSquare, Settings, Users, LogOut, Home, HelpCircle,
  Menu, X, CalendarCheck, Package
} from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { PwaInstallPrompt } from '../components/index';
import styles from './AdminLayout.module.css';

const NAV_GROUPS = [
  {
    title: 'Início',
    items: [
      { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={18} /> },
    ],
  },
  {
    title: 'Conteúdo & Instagram',
    items: [
      { label: 'Calendário do Desafio', path: '/admin/desafio', icon: <CalendarCheck size={18} />, badge: '30d' },
      { label: 'Publicações', path: '/admin/conteudo', icon: <FileText size={18} /> },
    ],
  },
  {
    title: 'Vendas & Clientes',
    items: [
      { label: 'Produtos', path: '/admin/produtos', icon: <Package size={18} /> },
      { label: 'Solicitações de Vendas', path: '/admin/pedidos', icon: <ShoppingBag size={18} /> },
      { label: 'Orçamentos & Leads', path: '/admin/servicos', icon: <Briefcase size={18} /> },
    ],
  },
  {
    title: 'Site & Marca',
    items: [
      { label: 'Portfólio', path: '/admin/portfolio', icon: <FolderGit size={18} /> },
      { label: 'Equipe', path: '/admin/equipe', icon: <Users size={18} /> },
      { label: 'Certificados', path: '/admin/certificados', icon: <Award size={18} /> },
      { label: 'Depoimentos', path: '/admin/depoimentos', icon: <MessageSquare size={18} /> },
      { label: 'FAQ', path: '/admin/faq', icon: <HelpCircle size={18} /> },
    ],
  },
  {
    title: 'Sistema',
    items: [
      { label: 'Configurações', path: '/admin/configuracoes', icon: <Settings size={18} /> },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((group) => group.items);

export default function AdminLayout() {
  const { user, logout } = useContext(AuthContext);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const currentItem =
    ALL_NAV_ITEMS.find((item) => item.path === location.pathname) ||
    ALL_NAV_ITEMS[0];

  const isRouteActive = (path) => {
    if (path === '/admin') return location.pathname === '/admin' || location.pathname === '/admin/';
    return location.pathname.startsWith(path);
  };

  return (
    <div className={styles.adminContainer}>
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className={styles.backdrop}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar (Desktop + Mobile Drawer) */}
      <aside className={`${styles.sidebar} ${sidebarOpen ? styles.sidebarOpen : ''}`}>
        <div className={styles.brand}>
          <Link to="/admin" className={styles.logo} onClick={() => setSidebarOpen(false)}>
            <span>TF HUB</span>
            <span className={styles.logoTag}>Admin</span>
          </Link>
          <button
            className={styles.closeMobileSidebar}
            onClick={() => setSidebarOpen(false)}
            aria-label="Fechar menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.nav} aria-label="Menu do painel administrativo">
          {NAV_GROUPS.map((group) => (
            <div key={group.title} className={styles.navGroup}>
              <span className={styles.navGroupTitle}>{group.title}</span>
              {group.items.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`${styles.navLink} ${isRouteActive(item.path) ? styles.activeLink : ''}`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <span className={styles.navIcon}>{item.icon}</span>
                  <span className={styles.navLabel}>{item.label}</span>
                  {item.badge && <span className={styles.navBadge}>{item.badge}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className={styles.footerActions}>
          <Link to="/" className={styles.navLink} onClick={() => setSidebarOpen(false)}>
            <span className={styles.navIcon}><Home size={18} /></span>
            <span className={styles.navLabel}>Ver site</span>
          </Link>
          <button onClick={handleLogout} className={styles.logoutBtn}>
            <LogOut size={18} />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className={styles.mainContent}>
        {/* Topbar */}
        <header className={styles.topbar}>
          <div className={styles.topbarLeft}>
            <button
              className={styles.menuToggle}
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Abrir menu de navegação"
            >
              <Menu size={22} />
            </button>
            <div className={styles.pageTitleWrap}>
              <h2>{currentItem?.label || 'Painel Admin'}</h2>
            </div>
          </div>

          <div className={styles.topbarRight}>
            <div className={styles.pwaCompactWrap}>
              <PwaInstallPrompt compact={true} />
            </div>
            <div className={styles.adminProfile}>
              <img src={user?.avatar} alt={user?.name} className={styles.avatar} />
              <div className={styles.profileDetails}>
                <span className={styles.name}>{user?.name?.split(' ')[0]}</span>
                <span className={styles.role}>Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* Content Wrapper */}
        <main className={styles.viewWrapper}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
