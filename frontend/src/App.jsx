import { useEffect, useState } from "react";
import {
  ArrowRightLeft, Building2, CircleHelp, Clock, Coins, Cpu, FolderKanban, LayoutDashboard, LogOut,
  ScrollText, Settings, ShieldCheck,
} from "lucide-react";

import "./App.css";
import Login from "../pages/login.jsx";
import { api, clearToken, getToken } from "./api.js";
import { ROLE_LABELS } from "./lib/format.js";
import { SessionProvider } from "./components/ui.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import ProjectsPage from "./pages/ProjectsPage.jsx";
import ProjectDetailPage from "./pages/ProjectDetailPage.jsx";
import TimeEntriesPage from "./pages/TimeEntriesPage.jsx";
import { ClientsPage, RoleRatesPage, TechnologiesPage } from "./pages/CatalogPages.jsx";
import CurrenciesPage from "./pages/CurrenciesPage.jsx";
import AuditPage from "./pages/AuditPage.jsx";
import { HelpPage, SettingsPage, UsersPage } from "./pages/AdminPages.jsx";

/** Qué módulos ve cada perfil. */
const NAVIGATION = [
  { title: "GENERAL", items: [
    { key: "dashboard", name: "Dashboard", icon: LayoutDashboard, roles: ["administrador", "gestor", "auditor"] },
    { key: "projects", name: "Proyectos", icon: FolderKanban, roles: ["administrador", "gestor", "auditor", "estudiante"] },
    { key: "projects", name: "Mis proyectos", icon: FolderKanban, roles: ["cliente"] },
    { key: "hours", name: "Registro de horas", icon: Clock, roles: ["administrador", "gestor", "estudiante", "auditor"] },
  ]},
  { title: "CATÁLOGOS", items: [
    { key: "clients", name: "Clientes", icon: Building2, roles: ["administrador", "gestor", "auditor"] },
    { key: "rates", name: "Tarifas por rol", icon: Coins, roles: ["administrador", "gestor", "auditor"] },
    { key: "technologies", name: "Tecnologías", icon: Cpu, roles: ["administrador", "gestor", "auditor"] },
    { key: "currencies", name: "Divisas", icon: ArrowRightLeft, roles: ["administrador", "gestor", "auditor"] },
  ]},
  { title: "CONTROL", items: [
    { key: "audit", name: "Auditoría", icon: ScrollText, roles: ["administrador", "gestor", "auditor"] },
    { key: "users", name: "Usuarios", icon: ShieldCheck, roles: ["administrador"] },
    { key: "settings", name: "Configuración", icon: Settings, roles: ["administrador"] },
  ]},
];

const SUBTITLES = {
  dashboard: "Resumen financiero de la cartera de proyectos",
  projects: "Cotización, costos, horas, facturación y avance",
  hours: "Tiempo trabajado por proyecto y rol",
  clients: "Clientes que contratan proyectos",
  rates: "Costo por hora de cada perfil profesional",
  technologies: "Tecnologías usadas en los proyectos",
  currencies: "Divisas, tipos de cambio y conversión",
  audit: "Revisión de proyectos y bitácora del sistema",
  users: "Cuentas y perfiles de acceso",
  settings: "Datos generales y umbrales de auditoría",
  help: "Guía de uso",
};

function menuFor(role) {
  return NAVIGATION
    .map((group) => ({ ...group, items: group.items.filter((item) => item.roles.includes(role)) }))
    .filter((group) => group.items.length);
}

function Header({ user, companyName, onLogout, onHelp }) {
  return (
    <header className="inst-header">
      <div className="inst-header-inner">
        <div className="inst-brand">
          <div className="inst-mark" aria-hidden="true">FC</div>
          <div>
            <strong>FactoryCost</strong>
            <small>Costos de proyectos de software · {companyName}</small>
          </div>
        </div>
        <div className="inst-user">
          <button type="button" className="inst-help" onClick={onHelp} title="Centro de ayuda"><CircleHelp size={17} /> Ayuda</button>
          <div className="inst-user-info">
            <strong>{user.name}</strong>
            <small>{ROLE_LABELS[user.role]}{user.client ? ` · ${user.client.name}` : ""}</small>
          </div>
          <button type="button" className="inst-logout" onClick={onLogout} title="Cerrar sesión"><LogOut size={16} /> Salir</button>
        </div>
      </div>
    </header>
  );
}

function NavBar({ role, active, onNavigate }) {
  return (
    <nav className="inst-nav" aria-label="Menú principal">
      <div className="inst-nav-inner">
        {menuFor(role).map((group, index) => (
          <div className="inst-nav-group" key={group.title}>
            {index > 0 && <span className="inst-nav-divider" aria-hidden="true" />}
            {group.items.map(({ key, name, icon: Icon }) => (
              <button key={name} type="button" className={`inst-nav-item ${active === key ? "active" : ""}`} onClick={() => onNavigate(key)}>
                <Icon size={16} /><span>{name}</span>
              </button>
            ))}
          </div>
        ))}
      </div>
    </nav>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(() => Boolean(getToken()));
  const [page, setPage] = useState("projects");
  const [projectId, setProjectId] = useState(null);
  const [companyName, setCompanyName] = useState("FactoryCost");

  useEffect(() => {
    if (!getToken()) return;
    api("user")
      .then(startSession)
      .catch(() => clearToken())
      .finally(() => setCheckingSession(false));
  }, []);

  function startSession(sessionUser) {
    setUser(sessionUser);
    setPage(["administrador", "gestor", "auditor"].includes(sessionUser.role) ? "dashboard" : "projects");
    setProjectId(null);
    api("company").then((data) => setCompanyName(data.company_name)).catch(() => {});
  }

  async function handleLogout() {
    await api("logout", { method: "POST" }).catch(() => {});
    clearToken();
    setUser(null);
  }

  function navigate(key) {
    setPage(key);
    setProjectId(null);
    window.scrollTo(0, 0);
  }

  function openProject(id) {
    setPage("projects");
    setProjectId(id);
    window.scrollTo(0, 0);
  }

  if (checkingSession) return <div className="session-loading">Cargando...</div>;
  if (!user) return <Login onLogin={startSession} />;

  const title = projectId ? "Detalle del proyecto" : (menuFor(user.role).flatMap((group) => group.items).find((item) => item.key === page)?.name || (page === "help" ? "Centro de ayuda" : ""));

  let content;
  if (page === "projects" && projectId) content = <ProjectDetailPage key={projectId} projectId={projectId} onBack={() => setProjectId(null)} />;
  else if (page === "dashboard") content = <DashboardPage onOpenProject={openProject} />;
  else if (page === "projects") content = <ProjectsPage onOpenProject={openProject} />;
  else if (page === "hours") content = <TimeEntriesPage />;
  else if (page === "clients") content = <ClientsPage />;
  else if (page === "rates") content = <RoleRatesPage />;
  else if (page === "technologies") content = <TechnologiesPage />;
  else if (page === "currencies") content = <CurrenciesPage />;
  else if (page === "audit") content = <AuditPage onOpenProject={openProject} />;
  else if (page === "users") content = <UsersPage />;
  else if (page === "settings") content = <SettingsPage onCompanyChange={setCompanyName} />;
  else content = <HelpPage role={user.role} />;

  return (
    <SessionProvider user={user}>
      <div className="inst-layout">
        <Header user={user} companyName={companyName} onLogout={handleLogout} onHelp={() => navigate("help")} />
        <NavBar role={user.role} active={page} onNavigate={navigate} />
        <main className="inst-main">
          {!projectId && (
            <div className="page-heading">
              <h1>{title}</h1>
              <p>{SUBTITLES[page]}</p>
            </div>
          )}
          {content}
        </main>
        <footer className="inst-footer">
          <div>
            <strong>FactoryCost</strong> · Proyecto final de Aplicaciones Web Back End NoSQL
          </div>
          <div>Ingeniería en Sistemas Computacionales · Instituto Tecnológico de Milpa Alta II · 2026</div>
        </footer>
      </div>
    </SessionProvider>
  );
}
