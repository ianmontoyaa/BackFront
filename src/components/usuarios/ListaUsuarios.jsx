"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { userService, USER_PROFILES } from "../../services/userService"
import { useToast } from "../../hooks/useToast"
import { formatCurrencyCOP } from "../../utils/formatters/numberFormatter"
import "./ListaUsuarios.css"

const ListaUsuarios = ({ onCreateUser, onEditUser, onDeleteUser }) => {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterRole, setFilterRole] = useState("")
  const { showToast } = useToast()
  const navigate = useNavigate()

  useEffect(() => {
    cargarUsuarios()
  }, [])

  const cargarUsuarios = async () => {
    setLoading(true)
    setError(null)

    try {
      const result = await userService.getUsers()

      if (result.success) {
        setUsuarios(result.data || [])
      } else {
        setError(result.error)
        showToast(result.error, "error")
      }
    } catch (err) {
      const errorMsg = "Error inesperado al cargar usuarios"
      setError(errorMsg)
      showToast(errorMsg, "error")
    } finally {
      setLoading(false)
    }
  }

  const handleEditClick = (usuario) => {
    if (onEditUser) {
      onEditUser(usuario)
      return
    }
    // Comportamiento por defecto: navegar al registro con estado de edición
    navigate('/usuarios/registro', { state: { editUser: usuario } })
  }

  const handleDeleteClick = async (usuario) => {
    if (onDeleteUser) {
      onDeleteUser(usuario)
      return
    }
    if (!usuario?.id) {
      showToast('No se puede eliminar: ID de usuario no disponible', 'error')
      return
    }
    const ok = window.confirm(`¿Seguro que deseas eliminar al usuario "${usuario.username}"?`)
    if (!ok) return
    const result = await userService.deleteUser(usuario.id)
    if (result.success) {
      showToast('Usuario eliminado', 'success')
      cargarUsuarios()
    } else {
      showToast(result.error || 'Error al eliminar usuario', 'error')
    }
  }

  const getRoleDisplayName = (role) => {
    // Mapear roles a nombres legibles si es necesario
    const map = {
      ADMIN: "Administrador",
      TECNICO: "Técnico",
      PRESUPUESTAL: "Presupuestal",
      GESTOR: "Gestor",
      MONITOR: "Monitor",
    }
    return map[role] || role
  }

  const getRoleColor = (role) => {
    const colors = {
      ADMIN: "admin",
      TECNICO: "tecnico",
      PRESUPUESTAL: "presupuestal",
      GESTOR: "gestor",
      MONITOR: "monitor",
    }
    return colors[role] || "default"
  }

  const formatCurrency = (value) => {
    if (value === undefined || value === null) return "—"
    // Redondear hacia arriba y usar el formateador común a COP
    return formatCurrencyCOP(Math.ceil(value))
  }

  // Filtrar usuarios (por búsqueda simple)
  // Filtrado: buscar por username o apellidos o departamento o gerencia
  const usuariosFiltrados = usuarios.filter((usuario) => {
    const lowerSearch = (searchTerm || "").toLowerCase()
    const matchSearch =
      !lowerSearch ||
      (usuario.username || "").toLowerCase().includes(lowerSearch) ||
      (usuario.apellidos || "").toLowerCase().includes(lowerSearch) ||
      (usuario.departamento || "").toLowerCase().includes(lowerSearch) ||
      (usuario.gerencia || "").toLowerCase().includes(lowerSearch)

    return matchSearch
  })

  if (loading) {
    return (
      <div className="lista-usuarios">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Cargando usuarios...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="lista-usuarios">
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>Error al cargar usuarios</h3>
          <p>{error}</p>
          <button onClick={cargarUsuarios} className="btn-retry">
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="lista-usuarios">
      <div className="lista-header">
        <div className="header-title">
          <h2>Gestión de Usuarios</h2>
        </div>
        <button onClick={onCreateUser} className="btn-primary btn-create-usuario">
          + Nuevo Usuario
        </button>
      </div>

      <div className="lista-filters">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Buscar por nombre o apellido..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>
      </div>

      {usuariosFiltrados.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">👥</div>
          <h3>No se encontraron usuarios</h3>
          <p>
            {searchTerm || filterRole
              ? "Intenta ajustar los filtros de búsqueda"
              : "Aún no hay usuarios registrados en el sistema"}
          </p>
          {!searchTerm && !filterRole && (
            <button onClick={onCreateUser} className="btn-primary btn-create-usuario">
              Crear Primer Usuario
            </button>
          )}
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="usuarios-table" aria-label="Lista de usuarios">
            <thead>
              <tr>
                <th scope="col">Usuario</th>
                <th scope="col">Nombre</th>
                <th scope="col">Roles</th>
                <th scope="col">Departamento</th>
                <th scope="col">Gerencia</th>
                <th scope="col">Costo</th>
                <th scope="col">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id || usuario.username}>
                  <td className="cell-username">{usuario.username}</td>
                  <td className="cell-apellidos">{usuario.apellidos || '—'}</td>
                  <td className="cell-roles">
                    {(usuario.roles || []).map((r, i) => (
                      <span key={i} className={`role-pill-table ${getRoleColor(r)}`}>{getRoleDisplayName(r)}</span>
                    ))}
                  </td>
                  <td className="cell-depto">{usuario.departamento || '—'}</td>
                  <td className="cell-gerencia">{usuario.gerencia || '—'}</td>
                  <td className="cell-pago">{formatCurrency(usuario.salario != null ? usuario.salario : undefined)}</td>
                  <td className="cell-actions">
                    <button
                      type="button"
                      className="icon-btn edit"
                      title="Editar usuario"
                      aria-label="Editar usuario"
                      onClick={() => handleEditClick(usuario)}
                    >
                      {/* Usar imagen data-URI como fallback para evitar que reglas CSS globales sobre <svg> lo oculten */}
                      <img
                        src={`data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#374151" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"/></svg>')}`}
                        className="icon-img"
                        width={16}
                        height={16}
                        alt="Editar"
                      />
                    </button>
                    <button
                      type="button"
                      className="icon-btn delete"
                      title="Eliminar usuario"
                      aria-label="Eliminar usuario"
                      onClick={() => handleDeleteClick(usuario)}
                    >
                      <img
                        src={`data:image/svg+xml;utf8,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="#374151" stroke-width="1.5"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>')}`}
                        className="icon-img"
                        width={20}
                        height={20}
                        alt="Eliminar"
                      />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ListaUsuarios
