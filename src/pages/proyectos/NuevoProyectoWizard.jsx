import React from 'react';
import { useNavigate } from 'react-router-dom';
import ProyectoWizard from '../../components/proyectos/ProyectoWizard';
import './NuevoProyectoWizard.css';

const NuevoProyectoWizard = () => {
  const navigate = useNavigate();

  const handleWizardComplete = async (formData) => {
    try {

      navigate('/proyectos');
    } catch (error) {
      console.error('Error en la redirección:', error);
      navigate('/proyectos');
    }
  };

  const handleCancel = () => {
    navigate('/proyectos');
  };

  return (
    <div className="nuevo-proyecto-wizard-page">
      <ProyectoWizard 
        onComplete={handleWizardComplete}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default NuevoProyectoWizard;
