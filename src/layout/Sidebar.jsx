"use client"

import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContextBase"
import { usePermisos, ConditionalRender } from "../components/auth/RoleProtectedRoute"
import { RECURSOS } from "../services/permisosService"
import "./Sidebar.css"
import { ReportsIcon, NotificationsIcon, ProjectsIcon, UsersIcon } from "../components/common/Icons"
import logo from "../assets/favicon.png"

const Sidebar = ({ isCollapsed, onToggle, isMobile, isMobileOpen }) => {
  const location = useLocation()
  const { user, logout } = useAuth()
  const { hasPermiso, getUserInfo, isAdministrador } = usePermisos()

  // Obtener información del usuario con permisos
  const userInfo = getUserInfo()

  const isActiveRoute = (path) => {
    return location.pathname.startsWith(path)
  }

  const handleLogout = async () => {
    await logout()
  }

  return (
    <div
      className={`sidebar ${isCollapsed ? "collapsed" : ""} ${isMobile ? "mobile" : ""} ${isMobile && isMobileOpen ? "mobile-open" : ""}`}
    >
      {/* Header con logo */}
      <div className="sidebar-header">
        <div className="logo-container">
          {isCollapsed ? (
            <button className="toggle-btn" onClick={onToggle} aria-label="Expandir sidebar" title="Expandir">
              <span className="toggle-icon">
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              </span>
            </button>
          ) : (
            <>
              <div className="sidebar-logo">
                <img src={logo} alt="COTECMAR" className="logo-img" />
              </div>
            </>
          )}
        </div>
        {!isMobile && !isCollapsed && (
          <button className="toggle-btn" onClick={onToggle} aria-label="Colapsar sidebar" title="Colapsar">
            <span className="toggle-icon">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="3" y1="6" x2="21" y2="6" />
                <line x1="3" y1="12" x2="21" y2="12" />
                <line x1="3" y1="18" x2="21" y2="18" />
              </svg>
            </span>
          </button>
        )}
      </div>

      {/* Navegación principal */}
      <nav className="sidebar-nav">
        <ul className="nav-list">
          {/* Proyectos - Solo si tiene permisos */}
          <ConditionalRender requiredPermission={RECURSOS.PROYECTOS}>
            <li className="nav-item">
              <Link to="/proyectos" className={`nav-link ${isActiveRoute("/proyectos") ? "active" : ""}`} title={isCollapsed ? 'Proyectos' : undefined} aria-label={isCollapsed ? 'Proyectos' : undefined}>
                <span className="nav-icon">
                  <ProjectsIcon size={18} />
                </span>
                {!isCollapsed && <span className="nav-text">Proyectos</span>}
                {isCollapsed && <span className="sidebar-tooltip">Proyectos</span>}
              </Link>
            </li>
          </ConditionalRender>

          {/* Informes - Solo si tiene permisos */}
          <ConditionalRender requiredPermission={RECURSOS.INFORMES}>
            <li className="nav-item">
              <Link to="/informes" className={`nav-link ${isActiveRoute("/informes") ? "active" : ""}`} title={isCollapsed ? 'Informes' : undefined} aria-label={isCollapsed ? 'Informes' : undefined}>
                <span className="nav-icon">
                  <ReportsIcon size={18} />
                </span>
                {!isCollapsed && <span className="nav-text">Informes</span>}
                {isCollapsed && <span className="sidebar-tooltip">Informes</span>}
              </Link>
            </li>
          </ConditionalRender>

          {/* Usuarios - Solo para administradores */}
          <ConditionalRender requiredPermission={RECURSOS.USUARIOS_CREAR}>
            <li className="nav-item">
              <Link to="/usuarios" className={`nav-link ${isActiveRoute("/usuarios") ? "active" : ""}`} title={isCollapsed ? 'Usuarios' : undefined} aria-label={isCollapsed ? 'Usuarios' : undefined}>
                <span className="nav-icon">
                  <UsersIcon size={18} />
                </span>
                {!isCollapsed && <span className="nav-text">Usuarios</span>}
                {isCollapsed && <span className="sidebar-tooltip">Usuarios</span>}
              </Link>
            </li>
          </ConditionalRender>

          {/* Notificaciones - módulo accesible para todos los usuarios autenticados */}
          <li className="nav-item">
            <Link to="/notificaciones" className={`nav-link ${isActiveRoute("/notificaciones") ? "active" : ""}`} title={isCollapsed ? 'Notificaciones' : undefined} aria-label={isCollapsed ? 'Notificaciones' : undefined}>
              <span className="nav-icon">
                <NotificationsIcon size={18} />
              </span>
              {!isCollapsed && <span className="nav-text">Notificaciones</span>}
              {isCollapsed && <span className="sidebar-tooltip">Notificaciones</span>}
            </Link>
          </li>
        </ul>
      </nav>

      {/* Footer del sidebar */}
      <div className="sidebar-footer">
  <button className="logout-btn" onClick={handleLogout} title={isCollapsed ? 'Salir' : 'Cerrar sesión'} aria-label={isCollapsed ? 'Salir' : 'Cerrar sesión'}>
          <span className="logout-icon">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path
                d="M6 2H3v12h3M11 6l3 2-3 2M14 8H7"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          {!isCollapsed && <span className="logout-text">Salir</span>}
          {isCollapsed && <span className="sidebar-tooltip">Salir</span>}
        </button>

        {!isCollapsed && <div className="legal-footer">© {new Date().getFullYear()} Cotecmar</div>}
      </div>
    </div>
  )
}

export default Sidebar
