import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../../context/AuthContextBase"
import "./LoginForm.css"
import logoCotecmar from "../../assets/logo_cotecmar.webp"
import logoNavegacot from "../../assets/NAVEGACOT.png"
import { WarningIcon, EmailIcon, LockIcon, EyeIcon, EyeOffIcon } from "../common/Icons"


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
                <div className="logos-row">
                  <img src={logoCotecmar} alt="COTECMAR" className="cotecmar-logo" />
                  <img src={logoNavegacot} alt="NAVEGACOT" className="navegacot-logo" />
                </div>
                <p className="company-description">
                  Corporación de Ciencia y Tecnología para el Desarrollo de la Industria Naval, Marítima y
                  Fluvial
                </p>
              </div>

              <div className="welcome-section"> 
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
                        <EmailIcon />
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
                        <LockIcon />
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
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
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
