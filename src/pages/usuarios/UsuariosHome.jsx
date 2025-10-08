import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ListaUsuarios from "../../components/usuarios/ListaUsuarios";
import "./UsuariosHome.css";

const UsuariosHome = () => {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'split'
  const navigate = useNavigate();

  const handleCreateUser = () => {
    navigate('/usuarios/registro');
  };

  const handleEditUser = (usuario) => {
    // Por ahora redirige al registro para edición si se desea
    navigate('/usuarios/registro', { state: { editUser: usuario } });
  };

  const toggleViewMode = () => {
    setViewMode(viewMode === 'split' ? 'list' : 'split');
  };

  return (
    <div className="usuarios-home">
      <div className={`usuarios-content ${viewMode}`}>
        <div className="usuarios-list-container">
          <ListaUsuarios onCreateUser={handleCreateUser} />
        </div>
      </div>
    </div>
  );
};

export default UsuariosHome;