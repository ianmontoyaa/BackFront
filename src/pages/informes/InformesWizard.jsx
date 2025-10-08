import React, { useState, useEffect } from 'react';
import InformesWizardStep1 from './InformesWizardStep1';
import InformesWizardStep2 from './InformesWizardStep2';
import InformesWizardStep3 from './InformesWizardStep3';
import './InformesWizard.css';

const InformesWizard = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedProjects, setSelectedProjects] = useState([]);
  const [informeData, setInformeData] = useState([]);
  const [proyectosData, setProyectosData] = useState([]);
  const [savedActivityData, setSavedActivityData] = useState({});
  const [savedCargoData, setSavedCargoData] = useState({});
  // Guardamos las novedades como un mapa { [actividadId]: novedadObj } para persistencia entre pasos
  const [novedadesData, setNovedadesData] = useState({});

  // Cargar datos de cargo guardados al montar el componente
  useEffect(() => {
    const savedCargo = localStorage.getItem('informes-cargo-data');
    if (savedCargo) {
      try {
        const parsedCargo = JSON.parse(savedCargo);
        setSavedCargoData(parsedCargo);
      } catch (error) {
        console.error('Error parsing saved cargo data:', error);
      }
    }
  }, []);

  // Guardar datos de cargo cuando cambien
  const handleCargoDataChange = (newCargoData) => {
    console.groupCollapsed('InformesWizard: handleCargoDataChange invoked');
    console.trace('Trace caller for handleCargoDataChange');
    console.log('newCargoData snapshot keys:', Object.keys(newCargoData || {}));
    console.groupEnd();
    setSavedCargoData(newCargoData);
    localStorage.setItem('informes-cargo-data', JSON.stringify(newCargoData));
  };

  const handleStep1Complete = (projects) => {
    setSelectedProjects(projects);
    setCurrentStep(2);
  };

  const handleStep2Complete = (data) => {
    // If Step2 passed informeData use it; otherwise try to build from savedActivityData
    if (data && data.informeData) {
      setInformeData(data.informeData);
    } else {
      // If the child didn't send informeData, assume savedActivityData contains the latest inputs
      // savedActivityData is an object keyed by activityId; convert it to the same informeData shape if possible
      // For simplicity, if savedActivityData is empty just set informeData to []
      setInformeData(prev => prev);
    }
    
    // Capturar proyectosData si fue enviado desde Step2
    if (data && data.proyectosData) {
      setProyectosData(data.proyectosData);
    }
    
    // Capturar novedades si fueron enviadas desde Step2 (data.novedades viene como array)
    if (data && data.novedades) {
      // Convertir array a mapa por idActividadObj para persistir y poder reinyectar en Step2
      const map = {};
      data.novedades.forEach(n => {
        if (n && (n.idActividadObj || n.idActividadObj === 0)) {
          map[n.idActividadObj] = n;
        }
      });
      setNovedadesData(map);
    }
    
    setCurrentStep(3);
  };

  const handleActivityDataChange = (newActivityData) => {
    console.groupCollapsed('InformesWizard: handleActivityDataChange invoked');
    console.trace('Trace caller for handleActivityDataChange');
    console.log('newActivityData snapshot keys:', Object.keys(newActivityData || {}));
    console.groupEnd();
    setSavedActivityData(newActivityData);
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleCancel = () => {
    // Resetear wizard y regresar
    setCurrentStep(1);
    setSelectedProjects([]);
    setInformeData([]);
    setProyectosData([]);
    setSavedCargoData({});
    setNovedadesData([]);
    // Limpiar datos de cargo del localStorage
    localStorage.removeItem('informes-cargo-data');
  };

  const handleFinish = (finalData) => {
    // Aquí se podría enviar al backend o mostrar confirmación
    console.log('Informe generado:', finalData);
    alert('Informe generado exitosamente');
    handleCancel(); // Resetear wizard
  };

  return (
    <div className="informes-wizard">
      <div className="wizard-header">
        <h1>Crear Informe</h1>
        <div className="wizard-progress">
          {[
            { title: 'Seleccionar Proyectos' },
            { title: 'Reportar Avances' },
            { title: 'Generar Informe' },
          ].map((step, index) => {
            const stepNumber = index + 1;
            const statusClass =
              stepNumber === currentStep
                ? 'active'
                : stepNumber < currentStep
                ? 'completed'
                : 'pending';
            return (
              <div key={stepNumber} className={`step-indicator ${statusClass}`}>
                <div className="step-number">{stepNumber}</div>
                <div className="step-title">{step.title}</div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="wizard-content">
        {currentStep === 1 && (
          <InformesWizardStep1
            selectedProjects={selectedProjects}
            onNext={handleStep1Complete}
            onCancel={handleCancel}
          />
        )}
        {currentStep === 2 && (
          <InformesWizardStep2
            selectedProjects={selectedProjects}
            onNext={handleStep2Complete}
            onBack={handleBack}
            onCancel={handleCancel}
            initialActivityData={savedActivityData}
            initialCargoData={savedCargoData}
            initialNovedadesData={novedadesData}
            onNovedadesChange={(newNovedades) => setNovedadesData(newNovedades)}
            onActivityDataChange={handleActivityDataChange}
            onCargoDataChange={handleCargoDataChange}
          />
        )}
        {currentStep === 3 && (
          <InformesWizardStep3
            informeData={informeData}
            proyectosData={proyectosData}
            selectedProjects={selectedProjects}
            novedadesData={Object.values(novedadesData || {})}
            onFinish={handleFinish}
            onBack={handleBack}
            onCancel={handleCancel}
            savedActivityData={savedActivityData}
          />
        )}
      </div>
    </div>
  );
};

export default InformesWizard;