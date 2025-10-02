import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContextBase"
import "./LoginForm.css"
import logoCotecmar from "../../assets/logo_cotecmar.webp"
import { WarningIcon } from "../common/Icons"


const LoginForm = ({ onSuccess }) => {
  const { login, loading, error, clearError, isAuthenticated } = useAuth()
  const [username, setUsername] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const navigate = useNavigate();

  // Limpiar el formulario cuando se monta el componente (después del logout)
  useEffect(() => {
    setUsername("");
    setPassword("");
    setShowPassword(false);
    setIsSubmitting(false);
  }, []); 


  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    if (!username || !password) {
      alert("Por favor ingresa usuario y contraseña");
      return;
    }
    setIsSubmitting(true);
    try {
      const result = await login({ username, password });
      if (result.success) {
        navigate('/inicio');
        
        if (onSuccess) {
          onSuccess();
        }
      }
    } catch (error) {
      console.error("Error en login:", error);
    } finally {
      setIsSubmitting(false);
    }
  }

  const buttonText = () => {
    if (isSubmitting || loading) return "Iniciando sesión..."
    return "INICIAR SESIÓN"
  }

  return (
    <div className="login-page-wrapper">
      <div className="login-main-card">
        <div className="login-container">
          {/* Left Section - Branding */}
          <div className="login-branding">
            <div className="branding-content">
              <div className="logo-section">
                <img src={logoCotecmar} alt="COTECMAR" className="cotecmar-logo" />
                <p className="company-description">
                  COTECMAR - Corporación de Ciencia y Tecnología para el Desarrollo de la Industria Naval, Marítima y
                  Fluvial
                </p>
              </div>

              <div className="welcome-section">
                <p className="welcome-subtitle">Nos alegra verte de nuevo</p>
                <h1 className="welcome-title">
                  BIENVENIDO
                </h1>
                <div className="welcome-divider"></div>
                <p className="welcome-description">
                  Accede a tu cuenta para gestionar proyectos navales y colaborar con las soluciones más avanzadas del
                  sector marítimo.
                </p>
              </div>
            </div>
          </div>

          {/* Right Section - Login Form */}
          <div className="login-form-section">
            <div className="login-form-card">
              <div className="login-form-container">
                <div className="login-header">
                  <h2>Iniciar Sesión</h2>
                  <p>Ingresa tus credenciales para acceder</p>
                </div>

                <form onSubmit={handleSubmit} className="login-form" noValidate>
                  {/* Email/Username Field */}
                  <div className="lf-form-group">
                    <label htmlFor="username" className="lf-form-label">
                      Usuario
                    </label>
                    <div className="lf-input-wrapper">
                      <span className="lf-input-icon">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                          <polyline points="22,6 12,13 2,6" />
                        </svg>
                      </span>
                      <input
                        id="username"
                        name="username"
                        type="text"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="lf-form-input"
                        placeholder="Usuario Cotecmar"
                        disabled={isSubmitting || loading}
                        autoComplete="username"
                      />
                    </div>
                  </div>

                  {/* Password Field */}
                  <div className="lf-form-group">
                    <label htmlFor="password" className="lf-form-label">
                      Contraseña
                    </label>
                    <div className="lf-input-wrapper">
                      <span className="lf-input-icon">
                        <svg
                          width="20"
                          height="20"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                        >
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <circle cx="12" cy="16" r="1" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                      <input
                        id="password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="lf-form-input"
                        placeholder="••••••••••••••"
                        disabled={isSubmitting || loading}
                        autoComplete="current-password"
                      />
                      <button
                        type="button"
                        className="lf-password-toggle"
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={isSubmitting || loading}
                        aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      >
                        {showPassword ? (
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                            <line x1="1" y1="1" x2="23" y2="23" />
                          </svg>
                        ) : (
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                            <circle cx="12" cy="12" r="3" />
                          </svg>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Forgot Password (sin 'Recordarme') */}
                  <div className="form-options">
                    <a href="#" className="forgot-password-link">
                      ¿Olvidaste tu contraseña?
                    </a>
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="alert alert-error" role="alert">
                      <span className="alert-icon"><WarningIcon size={18} /></span>
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Submit Button */}
                  <button
                    type="submit"
                    className={`submit-button ${!username || !password || isSubmitting || loading ? "disabled" : ""}`}
                    disabled={!username || !password || isSubmitting || loading}
                  >
                    {buttonText()}
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginForm
