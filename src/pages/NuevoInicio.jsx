import React from 'react';
import NavegacotLogo from '../assets/NAVEGACOT.png';

export default function NuevoInicio() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#f9fafb'
    }}>
  <div style={{ textAlign: 'center', transform: 'translateY(-40%)', width: '100%', maxWidth: '900px', padding: '0 20px' }}>
        <img src={NavegacotLogo} alt="Logo Navegacot" style={{ width: '380px', margin: '0 auto 8px auto', display: 'block' }} />
        <h1 style={{ color: '#000000', fontSize: '3.2rem', fontWeight: '700', margin: '6px 0' }}>Bienvenido a Navegacot</h1>
        <p style={{ color: '#6b7280', fontSize: '1.05rem', maxWidth: '720px', margin: '0 auto' }}>
          Has iniciado sesión correctamente. Desde aquí puedes navegar a tus módulos y explorar las funcionalidades disponibles.
        </p>
      </div>
    </div>
  );
}
