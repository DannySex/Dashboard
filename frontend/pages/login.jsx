import { useEffect, useState } from "react";
import { ArrowRight, Eye, EyeOff, Factory, LockKeyhole, Mail, Users } from "lucide-react";
import { parseApiResponse } from "../src/api.js";

export default function Login({ onLogin }) {
  const resetParams = new URLSearchParams(window.location.search);
  const resetToken = resetParams.get("reset_token");
  const [mode, setMode] = useState(resetToken ? "reset" : "login");
  const [form, setForm] = useState({
    company_name: "",
    currency: "MXN",
    low_stock_threshold: "5",
    name: "",
    email: resetParams.get("email") || "",
    password: "",
    password_confirmation: "",
    token: resetToken || "",
  });
  const [requiresSetup, setRequiresSetup] = useState(false);
  const [setupChecked, setSetupChecked] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetch("/api/setup/status", { headers: { Accept: "application/json" } })
      .then(async (response) => {
        const data = await parseApiResponse(response);
        if (!response.ok) throw new Error(data.message || `No fue posible verificar la configuración (HTTP ${response.status}).`);
        return data;
      })
      .then((data) => {
        if (!active) return;
        setRequiresSetup(data.requires_setup);
        if (data.requires_setup) setMode("setup");
      })
      .catch((requestError) => {
        if (active) setError(requestError.message);
      })
      .finally(() => {
        if (active) setSetupChecked(true);
      });
    return () => { active = false; };
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (mode === "login" || mode === "forgot") {
      if (!form.email.trim()) {
        setError("Ingresa tu correo electrónico.");
        return;
      }
      if (mode === "login" && !form.password) {
        setError("Ingresa tu contraseña.");
        return;
      }
    } else {
      if ((mode === "register" || mode === "setup") && !form.name.trim()) {
        setError("Ingresa tu nombre completo.");
        return;
      }
      if (!form.email.trim()) {
        setError("Ingresa tu correo electrónico.");
        return;
      }
      if (!form.password) {
        setError("Ingresa tu contraseña.");
        return;
      }
      if (form.password !== form.password_confirmation) {
        setError("Las contraseñas no coinciden.");
        return;
      }
    }

    setLoading(true);

    try {
      const endpoints = {
        setup: "/api/setup",
        login: "/api/login",
        register: "/api/register",
        forgot: "/api/password/forgot",
        reset: "/api/password/reset",
      };
      const bodies = {
        setup: form,
        login: { email: form.email, password: form.password },
        register: {
            name: form.name,
            email: form.email,
            password: form.password,
            password_confirmation: form.password_confirmation,
        },
        forgot: { email: form.email },
        reset: {
          token: form.token,
          email: form.email,
          password: form.password,
          password_confirmation: form.password_confirmation,
        },
      };
      const response = await fetch(endpoints[mode], {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(bodies[mode]),
      });
      const data = await parseApiResponse(response);

      if (!response.ok) {
        throw new Error(data.message || `No fue posible completar la solicitud (HTTP ${response.status}).`);
      }

      if (mode === "forgot") {
        setSuccess(data.message);
        return;
      }
      if (mode === "reset") {
        setSuccess(data.message);
        setMode("login");
        setForm((current) => ({ ...current, token: "", password: "", password_confirmation: "" }));
        window.history.replaceState({}, "", window.location.pathname);
        return;
      }

      if (remember) {
        localStorage.setItem("factorycost_token", data.token);
      } else {
        sessionStorage.setItem("factorycost_token", data.token);
      }
      onLogin(data.user);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }

  function updateField(event) {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  }

  return (
    <main className="login-page">
      <section className="login-brand-panel" aria-label="FactoryCost">
        <div className="login-brand">
          <div className="login-brand-icon"><Factory size={28} /></div>
          <div>
            <strong>Factory<span>Cost</span></strong>
            <small>BUSINESS MANAGEMENT</small>
          </div>
        </div>
        <div className="login-brand-copy">
          <span>GESTIÓN EMPRESARIAL</span>
          <h1>Controla tu negocio.<br />Optimiza cada costo.</h1>
          <p>Administra operaciones, productos, producción y finanzas desde un solo lugar.</p>
        </div>
        <div className="login-brand-footer">© 2026 FactoryCost</div>
      </section>

      <section className="login-form-panel">
        <form className="login-form" onSubmit={handleSubmit}>
          <div className="login-mobile-brand">
            <div className="login-brand-icon"><Factory size={23} /></div>
            <strong>Factory<span>Cost</span></strong>
          </div>
          <div className="login-heading">
            <h2>{mode === "setup"
              ? "Configurar empresa"
              : mode === "forgot" ? "Recuperar contraseña"
                : mode === "reset" ? "Crear nueva contraseña"
                  : mode === "login" ? "Iniciar sesión" : "Crear cuenta"}</h2>
            <p>{mode === "setup"
              ? "Crea el acceso administrador y configura tu empresa para comenzar."
              : mode === "forgot"
                ? "Te enviaremos instrucciones si encontramos una cuenta con ese correo."
                : mode === "reset"
                  ? "Elige una contraseña nueva para tu cuenta."
              : mode === "login"
                ? "Ingresa tus datos para acceder al sistema"
                : "Registra una cuenta de cliente"}</p>
          </div>

          {error && <div className="login-error" role="alert">{error}</div>}
          {success && <div className="login-success" role="status">{success}</div>}

          {(mode === "register" || mode === "setup") && (
            <label className="login-label">
              {mode === "setup" ? "Nombre del administrador" : "Nombre completo"}
              <div className="login-input">
                <Users size={18} />
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={updateField}
                  placeholder="Tu nombre"
                  autoComplete="name"
                  required
                />
              </div>
            </label>
          )}

          {mode === "setup" && (
            <>
              <label className="login-label">
                Nombre de la empresa
                <div className="login-input">
                  <Factory size={18} />
                  <input name="company_name" value={form.company_name} onChange={updateField} autoComplete="organization" required />
                </div>
              </label>
              <div className="setup-fields">
                <label className="login-label">
                  Moneda
                  <div className="login-input">
                    <input name="currency" value={form.currency} onChange={(event) => setForm((current) => ({ ...current, currency: event.target.value.toUpperCase() }))} maxLength={3} minLength={3} required />
                  </div>
                </label>
                <label className="login-label">
                  Stock mínimo general
                  <div className="login-input">
                    <input type="number" name="low_stock_threshold" min="0" step="0.001" value={form.low_stock_threshold} onChange={updateField} required />
                  </div>
                </label>
              </div>
            </>
          )}

          <label className="login-label">
            Correo electrónico
            <div className="login-input">
              <Mail size={18} />
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={updateField}
                placeholder="nombre@empresa.com"
                autoComplete="email"
                required
              />
            </div>
          </label>

          {mode !== "forgot" && (
            <label className="login-label">
              Contraseña
              <div className="login-input">
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={updateField}
                  placeholder="Ingresa tu contraseña"
                  autoComplete={mode === "login" ? "current-password" : "new-password"}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </label>
          )}

          {(mode === "register" || mode === "setup" || mode === "reset") && (
            <label className="login-label">
              Confirmar contraseña
              <div className="login-input">
                <LockKeyhole size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password_confirmation"
                  value={form.password_confirmation}
                  onChange={updateField}
                  placeholder="Repite tu contraseña"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>
            </label>
          )}

          {mode === "login" && <div className="login-options">
            <label className="remember-option">
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
              <span>Recordarme</span>
            </label>
            <button type="button" className="forgot-button" onClick={() => {
              setMode("forgot");
              setError("");
              setSuccess("");
            }}>¿Olvidaste tu contraseña?</button>
          </div>}

          <button className="login-submit" type="submit" disabled={loading}>
            {loading
              ? mode === "setup" ? "Configurando..." : mode === "login" ? "Ingresando..." : mode === "forgot" ? "Enviando..." : mode === "reset" ? "Actualizando..." : "Registrando..."
              : mode === "setup" ? "Configurar y comenzar" : mode === "login" ? "Iniciar sesión" : mode === "forgot" ? "Enviar instrucciones" : mode === "reset" ? "Guardar contraseña" : "Crear cuenta"}
            {!loading && <ArrowRight size={18} />}
          </button>
          {setupChecked && !requiresSetup && (
            mode === "login" || mode === "register" ? (
              <button
                type="button"
                className="login-switch"
                onClick={() => {
                  setMode((current) => current === "login" ? "register" : "login");
                  setError("");
                  setSuccess("");
                }}
              >
                {mode === "login" ? "¿No tienes cuenta? Crear una cuenta" : "Ya tienes cuenta? Iniciar sesión"}
              </button>
            ) : (
              <button type="button" className="login-switch" onClick={() => {
                setMode("login");
                setError("");
                setSuccess("");
              }}>Volver a iniciar sesión</button>
            )
          )}
          {mode === "login" && <p className="login-demo">Demo: admin@factorycost.test / password</p>}
        </form>
      </section>
    </main>
  );
}