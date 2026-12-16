import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../api.js";
import { ROLE_LABELS } from "../lib/format.js";
import { Alert, Field, Loading, Panel } from "../components/ui.jsx";
import { useForm, useLoader, useSession } from "../lib/hooks.js";

const ROLE_HELP = {
  administrador: "Acceso total: usuarios, tarifas, divisas, configuración y auditoría.",
  gestor: "Crea y cotiza proyectos, registra facturas, anticipos y horas, y consulta los reportes de auditoría.",
  estudiante: "Desarrollador: solo ve sus proyectos y registra sus horas.",
  cliente: "Consulta sus proyectos: precio, avance, facturas y saldo.",
  auditor: "Solo lectura de toda la información y módulo de auditoría.",
};

export function UsersPage() {
  const { user: me, catalogs, reloadCatalogs } = useSession();
  const { data, error: loadError, loading, reload } = useLoader(() => api("users"), []);
  const blank = { name: "", email: "", password: "", role: "estudiante", client_id: "", role_rate_id: "" };
  const [editingId, setEditingId] = useState(null);
  const [success, setSuccess] = useState("");
  const { form, setForm, bind, error, setError, saving, submit } = useForm(blank);

  async function save(event) {
    event.preventDefault();
    setSuccess("");
    const body = { ...form, client_id: form.client_id || null, role_rate_id: form.role_rate_id || null, password: form.password || null };
    const ok = await submit(() => api(editingId ? `users/${editingId}` : "users", { method: editingId ? "PUT" : "POST", body }));
    if (ok) {
      setSuccess(editingId ? "Usuario actualizado." : "Usuario creado.");
      setEditingId(null);
      setForm(blank);
      await reload();
      reloadCatalogs();
    }
  }

  async function remove(user) {
    if (!window.confirm(`¿Eliminar la cuenta de ${user.name}?`)) return;
    try {
      await api(`users/${user.id}`, { method: "DELETE" });
      await reload();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  return (
    <div className="management-layout">
      <Panel title={editingId ? "Editar usuario" : "Nuevo usuario"} subtitle={ROLE_HELP[form.role]}>
        <Alert>{error}</Alert>
        <Alert type="success">{success}</Alert>
        <form className="form-grid single" onSubmit={save}>
          <Field label="Nombre"><input {...bind("name")} required /></Field>
          <Field label="Correo"><input type="email" {...bind("email")} required /></Field>
          <Field label={editingId ? "Nueva contraseña (opcional)" : "Contraseña"}><input type="password" minLength={8} {...bind("password")} required={!editingId} /></Field>
          <Field label="Perfil">
            <select {...bind("role")}>{Object.entries(ROLE_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
          </Field>
          {form.role === "cliente" && (
            <Field label="Cliente al que pertenece">
              <select {...bind("client_id")} required>
                <option value="">Selecciona...</option>
                {(catalogs?.clients || []).map((client) => <option key={client.id} value={client.id}>{client.name}</option>)}
              </select>
            </Field>
          )}
          {["estudiante", "gestor", "administrador"].includes(form.role) && (
            <Field label="Rol con el que registra horas" hint="Se propone al capturar horas">
              <select {...bind("role_rate_id")}>
                <option value="">Sin asignar</option>
                {(catalogs?.role_rates || []).map((rate) => <option key={rate.id} value={rate.id}>{rate.name}</option>)}
              </select>
            </Field>
          )}
          <div className="form-actions">
            {editingId && <button type="button" className="secondary-button" onClick={() => { setEditingId(null); setForm(blank); }}>Cancelar</button>}
            <button type="submit" className="primary-button" disabled={saving}><Plus size={15} /> {saving ? "Guardando..." : editingId ? "Guardar" : "Crear usuario"}</button>
          </div>
        </form>
      </Panel>
      <Panel title="Usuarios" subtitle={`${data?.length ?? 0} cuentas`}>
        <Alert>{loadError}</Alert>
        {loading ? <Loading /> : (
          <div className="table-wrapper">
            <table>
              <thead><tr><th>USUARIO</th><th>PERFIL</th><th>CLIENTE / ROL</th><th /></tr></thead>
              <tbody>
                {data.map((user) => (
                  <tr key={user.id}>
                    <td><strong>{user.name}</strong><small>{user.email}</small></td>
                    <td><span className={`role-pill role-${user.role}`}>{ROLE_LABELS[user.role]}</span></td>
                    <td>{user.client?.name || user.role_rate?.name || "—"}</td>
                    <td><div className="row-actions">
                      <button type="button" className="icon-button" aria-label="Editar" onClick={() => { setEditingId(user.id); setForm({ name: user.name, email: user.email, password: "", role: user.role, client_id: user.client_id ? String(user.client_id) : "", role_rate_id: user.role_rate_id ? String(user.role_rate_id) : "" }); }}><Pencil size={14} /></button>
                      {user.id !== me.id && <button type="button" className="icon-button danger" aria-label="Eliminar" onClick={() => remove(user)}><Trash2 size={14} /></button>}
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}

export function SettingsPage({ onCompanyChange }) {
  const { data, error: loadError, loading } = useLoader(() => api("settings"), []);
  if (loading) return <Loading />;
  if (loadError) return <Alert>{loadError}</Alert>;
  return <SettingsForm settings={data} onCompanyChange={onCompanyChange} />;
}

function SettingsForm({ settings, onCompanyChange }) {
  const [success, setSuccess] = useState("");
  const { bind, error, saving, submit } = useForm({
    company_name: settings.company_name,
    deviation_warning_percent: settings.deviation_warning_percent,
    deviation_critical_percent: settings.deviation_critical_percent,
  });
  return (
    <Panel title="Configuración general" subtitle={`Moneda base: ${settings.base_currency} (se define al instalar el sistema)`} className="settings-panel">
      <Alert>{error}</Alert>
      <Alert type="success">{success}</Alert>
      <form className="form-grid single" onSubmit={async (event) => {
        event.preventDefault();
        let saved;
        if (await submit(async (values) => { saved = await api("settings", { method: "PUT", body: values }); })) {
          setSuccess("Configuración guardada.");
          onCompanyChange?.(saved.company_name);
        }
      }}>
        <Field label="Nombre de la empresa"><input {...bind("company_name")} required /></Field>
        <Field label="Umbral de advertencia por desviación de horas (%)" hint="Genera un hallazgo de advertencia en auditoría."><input type="number" min="0" max="100" step="0.5" {...bind("deviation_warning_percent")} required /></Field>
        <Field label="Umbral crítico por desviación de horas (%)" hint="Genera un hallazgo crítico."><input type="number" min="0" max="500" step="0.5" {...bind("deviation_critical_percent")} required /></Field>
        <button type="submit" className="primary-button" disabled={saving}>{saving ? "Guardando..." : "Guardar configuración"}</button>
      </form>
    </Panel>
  );
}

export function HelpPage({ role }) {
  const steps = {
    gestor: [
      "Registra al cliente en Clientes.",
      "En Proyectos crea una cotización: moneda, complejidad, tecnologías y equipo.",
      "En la pestaña Estimación agrega las horas por rol; el sistema toma la tarifa del catálogo.",
      "En Costos extra agrega indirectos, riesgo, margen e IVA; los opcionales se pueden activar o quitar.",
      "Cuando el cliente acepte, cambia el estado a Aprobado: el precio queda congelado y registrado.",
      "Registra anticipos, facturas y pagos; el sistema calcula lo facturado, cobrado y el saldo.",
      "El equipo registra sus horas; revisa la desviación y los hallazgos en el resumen.",
    ],
    estudiante: [
      "En Proyectos ves solo aquellos en los que formas parte del equipo.",
      "En Registro de horas captura lo que trabajaste cada día (máximo 12 h por día).",
      "Puedes corregir o eliminar tus registros mientras el proyecto siga abierto.",
    ],
    cliente: [
      "En Mis proyectos ves el estado, avance y fecha de entrega.",
      "Consulta el precio total, lo facturado, lo pagado y el saldo pendiente.",
      "Cambia la moneda para ver los importes en la divisa que prefieras.",
    ],
    auditor: [
      "En Auditoría › Revisión de proyectos ves los hallazgos de cada proyecto según los criterios.",
      "En Auditoría › Bitácora filtras quién hizo qué y cuándo, con valores antes y después.",
      "Ambos reportes se exportan a CSV para Excel.",
    ],
  };
  const list = steps[role] || steps.gestor;
  return (
    <Panel title="Centro de ayuda" className="help-page">
      <p>Guía rápida para tu perfil ({ROLE_LABELS[role]}):</p>
      <ol>{list.map((step) => <li key={step}>{step}</li>)}</ol>
      <h4>¿Cómo se calcula el precio?</h4>
      <p>Mano de obra (horas × tarifa) → + ajuste por complejidad → + costos fijos = subtotal → + indirectos y riesgo (% del subtotal) = costo total → + margen (% del costo total) = precio sin impuestos → + IVA = precio final.</p>
    </Panel>
  );
}
