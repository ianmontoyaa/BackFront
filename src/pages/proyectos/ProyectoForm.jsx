import React, { useState } from 'react';

const ProyectoForm = ({ onSubmit, proyecto = null, isEditing = false }) => {
  const [formData, setFormData] = useState({
    nombre: proyecto?.nombre || '',
    descripcion: proyecto?.descripcion || '',
    estado: proyecto?.estado || 'PLANIFICACION',
    fechaInicio: proyecto?.fechaInicio || '',
    fechaFin: proyecto?.fechaFin || ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="proyecto-form">
      <h3>{isEditing ? 'Editar Proyecto' : 'Crear Nuevo Proyecto'}</h3>
      
      <div className="form-group">
        <label htmlFor="nombre">Nombre del Proyecto</label>
        <input
          type="text"
          id="nombre"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label htmlFor="descripcion">Descripción</label>
        <textarea
          id="descripcion"
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          rows="4"
        />
      </div>

      <div className="form-group">
        <label htmlFor="estado">Estado</label>
        <select
          id="estado"
          name="estado"
          value={formData.estado}
          onChange={handleChange}
        >
          <option value="PLANIFICACION">Planificación</option>
          <option value="EN_PROGRESO">En Progreso</option>
          <option value="COMPLETADO">Completado</option>
          <option value="SUSPENDIDO">Suspendido</option>
        </select>
      </div>

      <div className="form-row">
        <div className="form-group">
          <label htmlFor="fechaInicio">Fecha de Inicio</label>
          <input
            type="date"
            id="fechaInicio"
            name="fechaInicio"
            value={formData.fechaInicio}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label htmlFor="fechaFin">Fecha de Fin</label>
          <input
            type="date"
            id="fechaFin"
            name="fechaFin"
            value={formData.fechaFin}
            onChange={handleChange}
          />
        </div>
      </div>

      <button type="submit" className="btn-primary">
        {isEditing ? 'Actualizar' : 'Crear'} Proyecto
      </button>
    </form>
  );
};

export default ProyectoForm;
