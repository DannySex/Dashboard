
import { useEffect, useState } from "react";
import {
  LayoutDashboard, Package, Boxes, Factory, Truck,
  Users, ChartNoAxesCombined, ShieldCheck, Settings,
  Bell, Search, Menu, TrendingUp,
  DollarSign, ShoppingCart, Wallet, ArrowUpRight,
  ArrowDownRight, Plus, CalendarDays, CircleHelp
} from "lucide-react";

import "./App.css";
import Login from "../pages/login.jsx";

const navigation = [
  { title: "GENERAL", items: [
    { name: "Dashboard", icon: LayoutDashboard },
  ]},
  { title: "GESTIÓN EMPRESARIAL", items: [
    { name: "Productos", icon: Package },
    { name: "Materias primas", icon: Boxes },
    { name: "Producción", icon: Factory },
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

const activities = [
  { title: "Compra de materia prima", detail: "Proveedor: Industrias del Norte", date: "Hoy, 10:45", amount: "-$12,500.00", type: "expense" },
  { title: "Venta de productos", detail: "Pedido #FC-0024", date: "Hoy, 09:30", amount: "+$28,900.00", type: "income" },
  { title: "Pago de nómina", detail: "Departamento de producción", date: "Ayer, 16:20", amount: "-$18,000.00", type: "expense" },
  { title: "Venta de productos", detail: "Pedido #FC-0023", date: "Ayer, 12:10", amount: "+$15,700.00", type: "income" },
];

const stats = [
  { title: "Ingresos totales", value: "$248,500", change: "+12.8%", positive: true, icon: TrendingUp, color: "blue", description: "vs. periodo anterior" },
  { title: "Gastos totales", value: "$96,250", change: "+4.3%", positive: false, icon: Wallet, color: "orange", description: "vs. periodo anterior" },
  { title: "Ganancia neta", value: "$152,250", change: "+18.2%", positive: true, icon: DollarSign, color: "green", description: "vs. periodo anterior" },
  { title: "Órdenes activas", value: "38", change: "+6.5%", positive: true, icon: ShoppingCart, color: "purple", description: "órdenes en proceso" },
];

const chartData = [
  { month: "Ene", income: 65, expenses: 38 },
  { month: "Feb", income: 75, expenses: 45 },
  { month: "Mar", income: 60, expenses: 35 },
  { month: "Abr", income: 88, expenses: 48 },
  { month: "May", income: 72, expenses: 42 },
  { month: "Jun", income: 95, expenses: 52 },
  { month: "Jul", income: 82, expenses: 46 },
  { month: "Ago", income: 100, expenses: 57 },
  { month: "Sep", income: 85, expenses: 49 },
  { month: "Oct", income: 110, expenses: 62 },
  { month: "Nov", income: 96, expenses: 54 },
  { month: "Dic", income: 120, expenses: 65 },
];

function Sidebar({ active, setActive, open, setOpen, user, onLogout }) {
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
            <strong>Mi Empresa</strong>
            <small>Administración</small>
          </div>
          <ArrowUpRight size={16} />
        </div>

        <nav className="navigation">
          {navigation.map((group) => (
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
                  {name === "Producción" && <span className="nav-count">8</span>}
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
            <button onClick={() => setActive("Ayuda")}>Centro de ayuda</button>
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

function Dashboard() {
  return (
    <>
      <div className="welcome">
        <div>
          <h2>¡Bienvenido a FactoryCost! 👋</h2>
          <p>Este es el resumen general de tu empresa.</p>
        </div>
        <button className="primary-button"><Plus size={17} /> Nueva operación</button>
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
                <span className={`change ${stat.positive ? "positive" : "negative"}`}>
                  {stat.positive ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                  {stat.change}
                </span>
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
              <p>Ingresos y gastos durante el año</p>
            </div>
            <button className="select-button"><CalendarDays size={15} /> Este año</button>
          </div>
          <div className="chart-legend">
            <span><i className="legend-dot income-dot" /> Ingresos</span>
            <span><i className="legend-dot expense-dot" /> Gastos</span>
          </div>
          <div className="chart">
            <div className="chart-y-labels">
              <span>$120k</span><span>$90k</span><span>$60k</span><span>$30k</span><span>$0</span>
            </div>
            <div className="chart-content">
              <div className="chart-grid-lines">
                {[0, 1, 2, 3, 4].map(n => <div key={n} />)}
              </div>
              <div className="chart-bars">
                {chartData.map((item) => (
                  <div className="chart-column" key={item.month}>
                    <div className="bar-pair">
                      <div className="bar income-bar" style={{ height: `${item.income / 120 * 100}%` }} title={`Ingresos: ${item.income}k`} />
                      <div className="bar expense-bar" style={{ height: `${item.expenses / 120 * 100}%` }} title={`Gastos: ${item.expenses}k`} />
                    </div>
                    <span>{item.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </article>

        <article className="panel costs-panel">
          <div className="panel-header">
            <div>
              <h3>Distribución de gastos</h3>
              <p>Clasificación de costos</p>
            </div>
            <button className="more-button">•••</button>
          </div>
          <div className="donut-wrap">
            <div className="donut">
              <div className="donut-center">
                <strong>$96,250</strong>
                <span>Total de gastos</span>
              </div>
            </div>
          </div>
          <div className="cost-list">
            <div><span className="cost-name"><i className="cost-dot material-dot" /> Materias primas</span><strong>45%</strong></div>
            <div><span className="cost-name"><i className="cost-dot payroll-dot" /> Nómina</span><strong>30%</strong></div>
            <div><span className="cost-name"><i className="cost-dot operation-dot" /> Operación</span><strong>15%</strong></div>
            <div><span className="cost-name"><i className="cost-dot other-dot" /> Otros gastos</span><strong>10%</strong></div>
          </div>
        </article>
      </section>

      <section className="panel activity-panel">
        <div className="panel-header">
          <div>
            <h3>Actividad reciente</h3>
            <p>Últimas operaciones registradas</p>
          </div>
          <button className="text-button">Ver todas <ArrowUpRight size={15} /></button>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>OPERACIÓN</th><th>FECHA</th><th>TIPO</th><th className="amount-column">IMPORTE</th></tr>
            </thead>
            <tbody>
              {activities.map((activity, i) => (
                <tr key={i}>
                  <td><strong>{activity.title}</strong><small>{activity.detail}</small></td>
                  <td>{activity.date}</td>
                  <td><span className={`type-pill ${activity.type}`}>{activity.type === "income" ? "Ingreso" : "Gasto"}</span></td>
                  <td className={`amount ${activity.type}`}>{activity.amount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="demo-note">Datos demostrativos: los indicadores se conectarán a MariaDB en las siguientes etapas.</p>
    </>
  );
}

function ModulePage({ name }) {
  return (
    <div className="module-empty">
      <div className="module-empty-icon"><Factory size={32} /></div>
      <h2>Módulo de {name}</h2>
      <p>Este apartado formará parte de FactoryCost. Lo desarrollaremos paso a paso y lo conectaremos con Laravel y MariaDB.</p>
      <span>En desarrollo</span>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("Dashboard");
  const [menuOpen, setMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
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
  }

  if (checkingSession) return <div className="session-loading">Cargando...</div>;
  if (!user) return <Login onLogin={setUser} />;

  return (
    <div className="app-layout">
      <Sidebar active={active} setActive={setActive} open={menuOpen} setOpen={setMenuOpen} user={user} onLogout={handleLogout} />
      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMenuOpen(true)}><Menu /></button>
          <div className="breadcrumb">FactoryCost <span>/</span> <strong>{active}</strong></div>
          <div className="topbar-actions">
            <label className="search-box">
              <Search size={17} />
              <input placeholder="Buscar..." />
              <kbd>⌘ K</kbd>
            </label>
            <button className="notification-button" aria-label="Notificaciones"><Bell size={19} /><i /></button>
            <div className="top-avatar">AD</div>
          </div>
        </header>
        <div className="page-content">
          <div className="page-heading">
            <div><h1>{active}</h1><p>Panel de administración empresarial</p></div>
          </div>
          {active === "Dashboard" ? <Dashboard /> : <ModulePage name={active} />}
        </div>
        <footer className="footer">© 2026 FactoryCost · Sistema de administración empresarial</footer>
      </main>
    </div>
  );
}
