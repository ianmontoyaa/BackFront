import React, { memo } from 'react';
import { Link } from 'react-router-dom';
import ProyectoCard from './ProyectoCard';

const ProyectoList = ({ proyectos = [] }) => {
  return (
    <div className="proyectos-list">
      {proyectos.map(proyecto => (
        <ProyectoCard key={proyecto.id} proyecto={proyecto} />
      ))}

  
    </div>
  );
};

export default memo(ProyectoList);
