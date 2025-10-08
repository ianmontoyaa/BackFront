import { useNavigate } from "react-router-dom";
import RegistroUsuarioForm from "../../components/usuarios/RegistroUsuarioForm";
import { useToast } from "../../hooks/useToast";
import "./RegistroUsuarioPage.css";

const RegistroUsuarioPage = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const handleRegistroSuccess = (userData) => {
    showToast('Usuario registrado exitosamente', 'success');
    // El formulario ya maneja su propia redirección
  };

  const handleCancel = () => {
    // Redirigir directamente a la lista de usuarios
    navigate('/usuarios');
  };

  return (
    <div className="registro-usuario-page">
      <RegistroUsuarioForm 
        onSuccess={handleRegistroSuccess}
        onCancel={handleCancel}
      />
    </div>
  );
};

export default RegistroUsuarioPage;