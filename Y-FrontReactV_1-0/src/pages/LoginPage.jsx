import AuthForm from '../components/Auth/AuthForm';
import { useNavigate } from 'react-router-dom';

const LoginPage = () => {
  const navigate = useNavigate();

  const handleSuccess = (data) => {
    navigate(data?.usuario?.estado === false ? '/reactivar-cuenta' : '/');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', background: '#f3f5fc' }}>
      <AuthForm
        initialMode="login"
        onSuccess={handleSuccess}
        lang={localStorage.getItem('yalu_lang') || 'es'}
      />
    </div>
  );
};

export default LoginPage;