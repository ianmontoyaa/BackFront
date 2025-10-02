import { useState, useEffect, useMemo } from "react"
import { useLocation, Outlet } from "react-router-dom"
import { useAuth } from "../context/AuthContextBase"
import Sidebar from "./Sidebar"
import "./MainLayout.css"

const MainLayout = ({ children }) => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768
      setIsMobile(mobile)

      if (mobile) {
        setIsSidebarCollapsed(true)
        setIsMobileSidebarOpen(false)
      }
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)

    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  const toggleSidebar = () => {
    if (isMobile) {
      setIsMobileSidebarOpen(!isMobileSidebarOpen)
    } else {
      setIsSidebarCollapsed(!isSidebarCollapsed)
    }
  }

  const closeMobileSidebar = () => {
    if (isMobile) {
      setIsMobileSidebarOpen(false)
    }
  }

  const location = useLocation()

  const pageTitle = useMemo(() => {
    const path = location.pathname
    if (path.startsWith("/proyectos")) return "Proyectos"
    if (path.startsWith("/informes/gecti")) return "Informe GECTI"
    if (path.startsWith("/informes/dedee")) return "Informe DEDEE"
    if (path.startsWith("/informes/dgdb")) return "Informe DGDB"
    if (path.startsWith("/informes")) return "Informes"
    if (path.startsWith("/notificaciones")) return "Notificaciones"
    if (path.startsWith("/inicio")) return "Inicio"
    return "Panel"
  }, [location.pathname])

  const isoWeekNumber = (date) => {
    const target = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNr = (target.getUTCDay() + 6) % 7
    target.setUTCDate(target.getUTCDate() - dayNr + 3)
    const firstThursday = new Date(Date.UTC(target.getUTCFullYear(), 0, 4))
    const diff = target - firstThursday
    return 1 + Math.round(diff / (7 * 24 * 60 * 60 * 1000))
  }

  const currentWeek = useMemo(() => isoWeekNumber(new Date()), [])

  const { user: authUser, token: authToken } = useAuth()

  const username = useMemo(() => {
    if (authUser && (authUser.username || authUser.nombre || authUser.name)) {
      return authUser.username || authUser.nombre || authUser.name
    }

    const token = authToken || localStorage.getItem('authToken')
    if (!token) return 'Usuario'

    try {
      const base64Url = token.split('.')[1]
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      )
      const payload = JSON.parse(jsonPayload)
      return payload.username || payload.preferred_username || payload.name || payload.sub || 'Usuario'
    } catch (e) {
      return 'Usuario'
    }
  }, [authUser, authToken])

  return (
    <div className="main-layout">
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={toggleSidebar}
        isMobile={isMobile}
        isMobileOpen={isMobileSidebarOpen}
      />

      {/* Overlay para móvil */}
      {isMobile && isMobileSidebarOpen && <div className="mobile-overlay" onClick={closeMobileSidebar} />}

      {/* Contenido principal */}
      <main
        className={`main-content ${
          isSidebarCollapsed ? "sidebar-collapsed" : "sidebar-expanded"
        } ${isMobile ? "mobile" : ""}`}
      >
        {/* Header superior */}
    <header className="topbar">
          {isMobile && (
            <button className="mobile-menu-btn" onClick={toggleSidebar} aria-label="Abrir menú">
              ☰
            </button>
          )}
          <div className="topbar-left">
      <h2 className="page-title">{pageTitle}</h2>
          </div>
          {/* Se removió el buscador placeholder para evitar renders y eventos innecesarios */}
          <div className="topbar-right">
            <div className="user-summary">
              <span className="user-name">{username}</span>
              <span className="user-role">Semana {currentWeek}</span>
            </div>
          </div>
        </header>

        <div className="content-wrapper">{children ?? <Outlet />}</div>
      </main>
    </div>
  )
}

export default MainLayout
