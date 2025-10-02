import React from 'react';
import LoginForm from '../components/auth/LoginForm';
import { PublicRoute } from '../components/auth/ProtectedRoute';

const LoginPage = () => {
  return (
    <PublicRoute>
      <main className="login-page">
        <LoginForm />
      </main>
    </PublicRoute>
  );
};

export default LoginPage;
