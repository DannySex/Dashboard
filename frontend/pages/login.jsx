import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Factory, LockKeyhole, Mail } from "lucide-react";

export default function Login({ onLogin }) {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "No fue posible iniciar sesión.");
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
            <h2>Iniciar sesión</h2>
            <p>Ingresa tus datos para acceder al sistema</p>
          </div>

          {error && <div className="login-error" role="alert">{error}</div>}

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
                autoComplete="current-password"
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

          <div className="login-options">
            <label className="remember-option">
              <input type="checkbox" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
              <span>Recordarme</span>
            </label>
            <button type="button" className="forgot-button">¿Olvidaste tu contraseña?</button>
          </div>

          <button className="login-submit" type="submit" disabled={loading}>
            {loading ? "Ingresando..." : "Iniciar sesión"}
            {!loading && <ArrowRight size={18} />}
          </button>
          <p className="login-demo">Demo: admin@factorycost.test / password</p>
        </form>
      </section>
    </main>
  );
}