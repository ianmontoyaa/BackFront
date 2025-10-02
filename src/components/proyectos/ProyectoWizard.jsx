import React, { useState, useEffect } from 'react';
import ProyectoWizardStep1 from './ProyectoWizardStep1';
import ProyectoWizardStep2 from './ProyectoWizardStep2';
import ProyectoWizardStep3 from './ProyectoWizardStep3';

import './ProyectoWizard.css';

const ProyectoWizard = ({ onComplete, onCancel, initialData = null, isEditMode = false, isSubmitting = false }) => {
  const [currentStep, setCurrentStep] = useState(1);
  
  const defaultFormData = {
    // Paso 1: Información básica del proyecto
    nombre: '',
    fechaCierre: '',
    fechaInicio: '',
    departamento: '',
    gerencia: '',
    presupuesto: '',
    montoReal: '',
    costoCargado: '',
    objGeneral: '',
    estado: 'EN_PROCESO',
    tipoProyecto: '',
    identificador: '',
    // Distribución del presupuesto
    personal: '',
    papeleria: '',
    transporte: '',
    asesoria: '',
    materiales: '',
    otros: '',
    // Paso 2: Objetivos y actividades
    objetivos: [],
  };
  
  const [formData, setFormData] = useState(initialData || defaultFormData);

  // Efecto para actualizar formData cuando initialData cambia
  useEffect(() => {
    if (initialData) {
      setFormData(prevData => ({ ...defaultFormData, ...initialData }));
    }
  }, [initialData]);

  const totalSteps = 3;

  const goToStep = (stepNumber) => {
    if (typeof stepNumber === 'number' && stepNumber >= 1 && stepNumber <= totalSteps) {
      setCurrentStep(stepNumber);
    }
  };

  const handleStepData = (stepData) => {
    setFormData(prev => {
      const newData = {
        ...prev,
        ...stepData
      };
      return newData;
    });
  };

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = () => {
    onComplete(formData);
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <ProyectoWizardStep1
            data={formData}
            onDataChange={handleStepData}
            onNext={nextStep}
            onCancel={onCancel}
            isEditMode={isEditMode}
          />
        );
      case 2:
        return (
          <ProyectoWizardStep2
            data={formData}
            onDataChange={handleStepData}
            onNext={nextStep}
            onBack={prevStep}
            onCancel={onCancel}
            isEditMode={isEditMode}
          />
        );
      case 3:
        return (
          <ProyectoWizardStep3
            data={formData}
            onDataChange={handleStepData}
            onNext={nextStep}
            onBack={prevStep}
            onCancel={onCancel}
            goToStep={goToStep}
            onComplete={onComplete}
            isEditMode={isEditMode}
            isSubmitting={isSubmitting}
          />
        );
      
      default:
        return null;
    }
  };

  return (
    <div className="proyecto-wizard">
      <div className="wizard-header">
        <div className="wizard-breadcrumb">
          Proyectos / {isEditMode ? 'Editar Proyecto' : 'Nuevo Proyecto'}
        </div>
        <h2>{isEditMode ? 'Edición de proyecto' : 'Creación de proyecto'}</h2>
        <div className="wizard-progress">
          {Array.from({ length: totalSteps }, (_, index) => (
            <div
              key={index + 1}
              className={`step-indicator ${
                index + 1 === currentStep
                  ? 'active'
                  : index + 1 < currentStep
                  ? 'completed'
                  : 'pending'
              }`}
            >
              <div className="step-number">{index + 1}</div>
              <div className="step-title">
                {index === 0 && 'Información Básica'}
                {index === 1 && 'Objetivos y Actividades'}
                {index === 2 && 'Resumen y Envío'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="wizard-content">
        {renderStep()}
      </div>
    </div>
  );
};

export default ProyectoWizard;
