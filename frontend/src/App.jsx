<<<<<<< HEAD
import { useEffect, useState } from "react";
import {
  ArrowRightLeft, Building2, CircleHelp, Clock, Coins, Cpu, FolderKanban, LayoutDashboard, LogOut,
  ScrollText, Settings, ShieldCheck,
=======

import { useEffect, useState } from "react";
import {
  LayoutDashboard, Package, Boxes, Factory, Truck,
  Users, ChartNoAxesCombined, ShieldCheck, Settings,
  Bell, Search, Menu, ClipboardList, CreditCard,
  DollarSign, ShoppingCart, Wallet, ArrowUpRight,
  Plus, CalendarDays, CircleHelp
>>>>>>> origin/main
} from "lucide-react";

import "./App.css";
import Login from "../pages/login.jsx";
<<<<<<< HEAD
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
=======
import { parseApiResponse } from "./api.js";
import {
  InventoryPage, ManagementPage, PurchasesPage, ReportsPage, SalesPage, SettingsPage,
} from "./ManagementPages.jsx";

const navigation = [
  { title: "GENERAL", items: [
    { name: "Dashboard", icon: LayoutDashboard },
  ]},
  { title: "GESTIÓN EMPRESARIAL", items: [
    { name: "Productos", icon: Package },
    { name: "Materias primas", icon: Boxes },
    { name: "Inventario", icon: ClipboardList },
    { name: "Producción", icon: Factory },
    { name: "Recetas", icon: ClipboardList },
    { name: "Compras", icon: Wallet },
    { name: "Ventas", icon: CreditCard },
    { name: "Proveedores", icon: Truck },
    { name: "Empleados", icon: Users },
  ]},
  { title: "ANÁLISIS", items: [
    { name: "Reportes", icon: ChartNoAxesCombined },
  ]},
  { title: "CONFIGURACIÓN", items: [
    { name: "Usuarios", icon: ShieldCheck },
    { name: "Configuración", icon: Settings },
  ]},
];

function Sidebar({ active, setActive, open, setOpen, user, companyName, onLogout }) {
  const isAdministrator = user?.role === "administrador";
  const canManage = isAdministrator || user?.role === "gestor";
  const canViewReports = canManage || user?.role === "auditor";
  const visibleNavigation = navigation
    .map((group) => ({
      ...group,
      items: group.items.filter(({ name }) => {
        if (name === "Dashboard") return true;
        if (name === "Usuarios" || name === "Configuración") return isAdministrator;
        if (name === "Reportes") return canViewReports;
        return canManage;
      }),
    }))
    .filter((group) => group.items.length > 0);

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={() => setOpen(false)} />}
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-icon"><Factory size={23} /></div>
          <div>
            <h2>Factory<span>Cost</span></h2>
            <small>BUSINESS MANAGEMENT</small>
          </div>
        </div>

        <div className="company-label">EMPRESA ACTUAL</div>
        <div className="company-select">
          <div className="company-avatar">FC</div>
          <div className="company-info">
            <strong>{companyName || "Mi Empresa"}</strong>
            <small>Administración</small>
          </div>
          <ArrowUpRight size={16} />
        </div>

        <nav className="navigation">
          {visibleNavigation.map((group) => (
            <div className="nav-group" key={group.title}>
              <p className="nav-heading">{group.title}</p>
              {group.items.map(({ name, icon: Icon }) => (
                <button
                  key={name}
                  className={`nav-item ${active === name ? "active" : ""}`}
                  onClick={() => {
                    setActive(name);
                    setOpen(false);
                  }}
                >
                  <Icon size={19} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="help-card">
            <CircleHelp size={21} />
            <strong>¿Necesitas ayuda?</strong>
            <p>Consulta la información del sistema.</p>
            <button onClick={() => {
              setActive("Ayuda");
              setOpen(false);
            }}>Centro de ayuda</button>
          </div>
          <button className="profile" type="button" onClick={onLogout} title="Cerrar sesión">
            <div className="profile-avatar">AD</div>
            <div className="profile-info">
              <strong>{user?.name || "Administrador"}</strong>
              <small>{user?.email || "admin@factorycost.com"}</small>
            </div>
            <Settings size={17} />
          </button>
        </div>
      </aside>
    </>
  );
}

function NotificationsMenu({ user }) {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const canView = ["administrador", "gestor", "auditor"].includes(user?.role);

  useEffect(() => {
    if (!canView) return;
    let active = true;
    const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
    fetch("/api/reports/summary", {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    })
      .then(async (response) => {
        const data = await parseApiResponse(response);
        if (!response.ok) throw new Error(data.message || `No fue posible cargar las notificaciones (HTTP ${response.status}).`);
        return data;
      })
      .then((data) => {
        if (active) setSummary(data);
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      });
    return () => { active = false; };
  }, [canView]);

  const notifications = summary ? [
    ...(summary.low_stock_materials ? [`${summary.low_stock_materials} materias primas con existencias bajas`] : []),
    ...(summary.pending_sales ? [`${summary.pending_sales} pedidos de venta pendientes`] : []),
  ] : [];

  return (
    <div className="notification-menu">
      <button className="notification-button" aria-label="Notificaciones" aria-expanded={open} onClick={() => setOpen((current) => !current)}>
        <Bell size={19} />
        {notifications.length > 0 && <i />}
      </button>
      {open && (
        <div className="notification-popover">
          <strong>Notificaciones</strong>
          {error ? <p role="alert">{error}</p>
            : !summary && canView ? <p>Cargando alertas...</p>
              : notifications.length ? notifications.map((message) => <p key={message}>{message}</p>)
                : <p>No hay alertas pendientes.</p>}
        </div>
      )}
    </div>
  );
}

function HelpPage() {
  return (
    <section className="panel help-page">
      <h2>Centro de ayuda</h2>
      <p>Guía rápida para operar FactoryCost:</p>
      <ol>
        <li>Registra proveedores y materias primas antes de capturar compras.</li>
        <li>Define una receta por producto indicando el consumo por unidad.</li>
        <li>Recibe compras para aumentar existencias de materias primas.</li>
        <li>Completa órdenes de producción para consumir la receta y aumentar productos terminados.</li>
        <li>Confirma pedidos de venta para validar existencias y registrar la salida.</li>
      </ol>
      <p>Los movimientos guardan el usuario, la cantidad y el motivo; las órdenes cerradas conservan su historial.</p>
    </section>
  );
}

function Dashboard({ user, onNavigate }) {
  const canView = ["administrador", "gestor", "auditor"].includes(user?.role);
  const canManage = ["administrador", "gestor"].includes(user?.role);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState("");
  const [showQuickActions, setShowQuickActions] = useState(false);

  useEffect(() => {
    if (!canView) return;
    async function loadSummary() {
      const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
      const response = await fetch("/api/reports/summary", {
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      });
      const data = await parseApiResponse(response);
      if (!response.ok) throw new Error(data.message || `No fue posible cargar el resumen (HTTP ${response.status}).`);
      setSummary(data);
    }

    loadSummary().catch((requestError) => setError(requestError.message));
  }, [canView]);

  if (!canView) {
    return (
      <div className="module-empty">
        <div className="module-empty-icon"><Factory size={32} /></div>
        <h2>¡Bienvenido a FactoryCost!</h2>
        <p>Tu cuenta está activa. Consulta a un administrador para solicitar acceso a los módulos de la empresa.</p>
      </div>
    );
  }
  if (error) return <div className="login-error" role="alert">{error}</div>;
  if (!summary) return <div className="session-loading dashboard-loading">Cargando resumen...</div>;

  const currency = summary.currency || "MXN";
  const money = (value) => new Intl.NumberFormat("es-MX", { style: "currency", currency }).format(Number(value) || 0);
  const stats = [
    { title: "Ventas confirmadas", value: money(summary.sales_total), icon: DollarSign, color: "green", description: `${summary.pending_sales} pedidos pendientes` },
    { title: "Compras recibidas", value: money(summary.purchase_total), icon: Wallet, color: "orange", description: "Total registrado" },
    { title: "Valor del inventario", value: money(Number(summary.product_stock_value) + Number(summary.raw_material_stock_value)), icon: Boxes, color: "blue", description: `${summary.low_stock_materials} insumos con stock bajo` },
    { title: "Órdenes activas", value: summary.active_production_orders, icon: ShoppingCart, color: "purple", description: "Planificadas o en proceso" },
  ];
  const monthly = summary.monthly || [];
  const maxAmount = Math.max(1, ...monthly.flatMap((item) => [Number(item.sales), Number(item.purchases)]));
  const formatShort = (value) => value >= 1_000_000 ? `$${(value / 1_000_000).toFixed(1)}m` : value >= 1_000 ? `$${(value / 1_000).toFixed(0)}k` : money(value);

  return (
    <>
      <div className="welcome">
        <div>
          <h2>¡Bienvenido, {user?.name}!</h2>
          <p>Resumen actualizado con las operaciones registradas.</p>
        </div>
        {canManage && (
          <div className="quick-actions">
            <button
              className="primary-button"
              type="button"
              aria-haspopup="menu"
              aria-expanded={showQuickActions}
              onClick={() => setShowQuickActions((visible) => !visible)}
            >
              <Plus size={18} /> Nueva operación
            </button>
            {showQuickActions && (
              <div className="quick-actions-menu" role="menu" aria-label="Nueva operación">
                {[
                  ["Ventas", "Crear pedido de venta", ShoppingCart],
                  ["Compras", "Registrar compra", Wallet],
                  ["Producción", "Crear orden de producción", Factory],
                  ["Inventario", "Ajustar inventario", ClipboardList],
                ].map(([page, label, Icon]) => (
                  <button
                    key={page}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setShowQuickActions(false);
                      onNavigate(page);
                    }}
                  >
                    <Icon size={16} />
                    {label}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <section className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <article className="stat-card" key={stat.title}>
              <div className="stat-top">
                <span>{stat.title}</span>
                <div className={`stat-icon ${stat.color}`}><Icon size={20} /></div>
              </div>
              <h3>{stat.value}</h3>
              <div className="stat-bottom">
                <span>{stat.description}</span>
              </div>
            </article>
          );
        })}
      </section>

      <section className="main-grid">
        <article className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h3>Resumen financiero</h3>
              <p>Ventas y compras de los últimos seis meses</p>
            </div>
            <div className="select-button"><CalendarDays size={15} /> Últimos 6 meses</div>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot income-dot" /> Ventas</span>
            <span><i className="legend-dot expense-dot" /> Compras</span>
          </div>
          <div className="chart">
            <div className="chart-y-labels">
              {[1, 0.75, 0.5, 0.25, 0].map((fraction) => <span key={fraction}>{formatShort(maxAmount * fraction)}</span>)}
            </div>
            <div className="chart-content">
              <div className="chart-grid-lines">
                {[0, 1, 2, 3, 4].map(n => <div key={n} />)}
              </div>
              <div className="chart-bars">
                {monthly.map((item) => (
                  <div className="chart-column" key={item.month}>
                    <div className="bar-pair">
                      <div className="bar income-bar" style={{ height: `${Number(item.sales) / maxAmount * 100}%` }} title={`Ventas: ${money(item.sales)}`} />
                      <div className="bar expense-bar" style={{ height: `${Number(item.purchases) / maxAmount * 100}%` }} title={`Compras: ${money(item.purchases)}`} />
                    </div>
                    <span>{new Date(`${item.month}-01T00:00:00`).toLocaleDateString("es-MX", { month: "short" })}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        <article className="panel costs-panel">
          <div className="panel-header">
            <div>
              <h3>Estado de la operación</h3>
              <p>Indicadores actuales del sistema</p>
            </div>
          </div>
          <div className="cost-list">
            <div><span className="cost-name">Productos registrados</span><strong>{summary.products}</strong></div>
            <div><span className="cost-name">Materias primas</span><strong>{summary.raw_materials}</strong></div>
            <div><span className="cost-name">Empleados activos</span><strong>{summary.employees}</strong></div>
            <div><span className="cost-name">Movimientos de inventario</span><strong>{summary.inventory_movements}</strong></div>
          </div>
        </article>
      </section>

      <section className="panel activity-panel">
        <div className="panel-header">
          <div>
            <h3>Actividad reciente</h3>
            <p>Últimas ventas, compras y órdenes registradas</p>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>OPERACIÓN</th><th>FECHA</th><th>TIPO</th><th className="amount-column">IMPORTE</th></tr>
            </thead>
            <tbody>
              {summary.latest_activity.map((activity) => (
                <tr key={activity.id}>
                  <td><strong>{activity.title}</strong><small>{activity.detail}</small></td>
                  <td>{new Date(activity.occurred_at).toLocaleString("es-MX")}</td>
                  <td><span className={`type-pill ${activity.type === "income" ? "income" : "expense"}`}>{activity.type === "income" ? "Venta" : activity.type === "expense" ? "Compra" : "Producción"}</span></td>
                  <td className={`amount ${activity.type === "income" ? "income" : "expense"}`}>{activity.type === "production" ? `${activity.amount} pzas.` : money(activity.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!summary.latest_activity.length && <p className="table-message">Aún no hay operaciones registradas.</p>}
        </div>
      </section>
    </>
  );
}

function UsersPage() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "cliente" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadUsers() {
    const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
    const response = await fetch("/api/users", {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
    const data = await parseApiResponse(response);
    if (!response.ok) {
      throw new Error(data.message || `No fue posible cargar los usuarios (HTTP ${response.status}).`);
    }
    if (!Array.isArray(data)) {
      throw new Error("El servidor devolvió una lista de usuarios no válida.");
    }
    setUsers(data);
  }

  useEffect(() => {
    let active = true;
    async function fetchUsers() {
      try {
        await loadUsers();
      } catch (requestError) {
        if (active) setError(requestError.message);
      }
    }

    fetchUsers();
    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
      const response = await fetch("/api/users", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });
      const data = await parseApiResponse(response);
      if (!response.ok) {
        throw new Error(data.message || `No fue posible registrar el usuario (HTTP ${response.status}).`);
      }
      setSuccess(data.message);
      setForm({ name: "", email: "", password: "", role: "cliente" });
      await loadUsers();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="users-page">
      <section className="panel user-form-panel">
        <div className="panel-header">
          <div>
            <h3>Registrar usuario</h3>
            <p>Crear una cuenta con permisos definidos</p>
          </div>
        </div>
        {error && <div className="login-error" role="alert">{error}</div>}
        {success && <div className="login-success" role="status">{success}</div>}
        <form className="user-form" onSubmit={handleSubmit}>
          <label>
            Nombre
            <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
          </label>
          <label>
            Correo electrónico
            <input type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
          </label>
          <label>
            Contraseña
            <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} minLength={8} required />
          </label>
          <label>
            Rol
            <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
              <option value="cliente">Cliente</option>
              <option value="administrador">Administrador</option>
              <option value="gestor">Gestor</option>
              <option value="estudiante">Estudiante</option>
              <option value="auditor">Auditor</option>
            </select>
          </label>
          <button className="primary-button" type="submit" disabled={loading}>
            <Plus size={17} /> {loading ? "Registrando..." : "Registrar usuario"}
          </button>
        </form>
      </section>

      <section className="panel users-list-panel">
        <div className="panel-header">
          <div>
            <h3>Usuarios registrados</h3>
            <p>{users.length} cuentas encontradas</p>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>USUARIO</th><th>ROL</th><th>ESTADO</th></tr>
            </thead>
            <tbody>
              {users.map((item) => (
                <tr key={item.id}>
                  <td><strong>{item.name}</strong><small>{item.email}</small></td>
                  <td><span className={`role-pill role-${item.role}`}>{item.role}</span></td>
                  <td><span className="type-pill income">Activo</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
>>>>>>> origin/main
  );
}

export default function App() {
<<<<<<< HEAD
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
=======
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [companyName, setCompanyName] = useState("Mi Empresa");
  const [companyError, setCompanyError] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [searchError, setSearchError] = useState("");
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    async function checkSession() {
      const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
      if (!token) {
        setCheckingSession(false);
        return;
      }

      try {
        const response = await fetch("/api/user", {
          headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
        });
        if (!response.ok) throw new Error("Sesion invalida");
        setUser(await response.json());
      } catch {
        localStorage.removeItem("factorycost_token");
        sessionStorage.removeItem("factorycost_token");
      } finally {
        setCheckingSession(false);
      }
    }
    checkSession();
  }, []);

  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;
    let active = true;
    const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
    fetch("/api/company", {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    })
      .then(async (response) => {
        const data = await parseApiResponse(response);
        if (!response.ok) throw new Error(data.message || `No fue posible cargar la empresa (HTTP ${response.status}).`);
        return data;
      })
      .then((data) => {
        if (active) setCompanyName(data.company_name);
      })
      .catch((requestError) => {
        if (active) setCompanyError(requestError.message);
      });
    return () => { active = false; };
  }, [user?.id]);

  async function handleLogout() {
    const token = localStorage.getItem("factorycost_token") || sessionStorage.getItem("factorycost_token");
    if (token) {
      await fetch("/api/logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      }).catch(() => {});
    }
    localStorage.removeItem("factorycost_token");
    sessionStorage.removeItem("factorycost_token");
    setUser(null);
    setCompanyName("Mi Empresa");
    setCompanyError("");
  }

  function handleSearch(event) {
    if (event.key !== "Enter") return;
    const query = searchTerm.trim().toLocaleLowerCase();
    const isAdministrator = user?.role === "administrador";
    const canManage = isAdministrator || user?.role === "gestor";
    const availablePages = [
      "Dashboard",
      ...(canManage ? ["Productos", "Materias primas", "Inventario", "Producción", "Recetas", "Compras", "Ventas", "Proveedores", "Empleados"] : []),
      ...(canManage || user?.role === "auditor" ? ["Reportes"] : []),
      ...(isAdministrator ? ["Usuarios", "Configuración"] : []),
    ];
    const match = availablePages.find((name) => name.toLocaleLowerCase().includes(query));
    if (!query || !match) {
      setSearchError("No se encontró un módulo disponible con ese nombre.");
      return;
    }
    setActive(match);
    setSearchTerm("");
    setSearchError("");
  }

  if (checkingSession) return <div className="session-loading">Cargando...</div>;
  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="app-layout">
      <Sidebar active={active} setActive={setActive} open={menuOpen} setOpen={setMenuOpen} user={user} companyName={companyName} onLogout={handleLogout} />
      {companyError && <div className="app-global-error" role="alert">{companyError}</div>}
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div className="breadcrumb">FactoryCost <span>/</span> <strong>{active}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input
                placeholder="Buscar módulo y presionar Enter"
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);
                  setSearchError("");
                }}
                onKeyDown={handleSearch}
              />
            </label>
            <NotificationsMenu user={user} />
            <div className="top-avatar">AD</div>
          </div>
        </header>
        <div className="page-content">
          {searchError && <div className="login-error search-error" role="alert">{searchError}</div>}
          <div className="page-heading">
            <div><h1>{active}</h1><p>Panel de administración empresarial</p></div>
          </div>
          {active === "Dashboard" ? <Dashboard user={user} onNavigate={setActive} />
            : active === "Usuarios" ? <UsersPage />
              : active === "Reportes" ? <ReportsPage />
                : active === "Configuración" ? <SettingsPage />
                  : active === "Compras" ? <PurchasesPage />
                    : active === "Ventas" ? <SalesPage />
                      : active === "Inventario" ? <InventoryPage />
                        : active === "Ayuda" ? <HelpPage />
                  : <ManagementPage name={active} />}
        </div>
        <footer className="footer">© 2026 FactoryCost · Sistema de administración empresarial</footer>
      </main>
    </div>
>>>>>>> origin/main
  );
}
