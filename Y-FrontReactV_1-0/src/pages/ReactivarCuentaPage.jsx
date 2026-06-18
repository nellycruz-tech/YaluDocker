import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import api from '../services/api';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { getAuth, signOut } from 'firebase/auth';
import { Undo2, LogOut, ArrowRight, Loader2, HelpCircle } from 'lucide-react';

const ReactivarCuentaPage = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [checking, setChecking] = useState(true);

    useEffect(() => {
        const verificar = async () => {
            try {
                await api.get('/api/usuarios/perfil/');
                navigate('/', { replace: true });
            } catch (err) {
                const status = err?.response?.status;
                const detail = err?.response?.data?.detail || '';
                if (status === 401 && detail.toLowerCase().includes('desactivada')) {
                    setChecking(false);
                } else {
                    setChecking(false);
                }
            }
        };
        verificar();
    }, [navigate]);

    const handleReactivar = async () => {
        setIsLoading(true);
        try {
            await api.post('/api/usuarios/reactivar/');
            toast.success('¡Cuenta reactivada! Bienvenido de vuelta.');
            window.location.href = '/';
        } catch (err) {
            const status = err?.response?.status;
            const detail = err?.response?.data?.detail || '';

            if (status === 400 || status === 200) {
                toast.success('Tu cuenta ya está activa. Redirigiendo...');
                window.location.href = '/';
                return;
            }

            if (detail.toLowerCase().includes('ya') && detail.toLowerCase().includes('activa')) {
                window.location.href = '/';
                return;
            }

            toast.error('No se pudo reactivar la cuenta. Inténtalo de nuevo.');
            setIsLoading(false);
        }
    };

    const handleLogout = async () => {
        try {
            await signOut(getAuth());
            navigate('/login', { replace: true });
        } catch {
            toast.error('Error al cerrar sesión.');
        }
    };

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-theme-page">
                <div className="flex flex-col items-center gap-3">
                    <svg className="animate-spin text-accent" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <circle cx="12" cy="12" r="10" strokeOpacity="0.2" />
                        <path d="M12 2a10 10 0 0 1 10 10" strokeLinecap="round" />
                    </svg>
                    <span className="text-sm text-text-muted font-medium">Verificando...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-theme-page p-4">
            <div className="w-full max-w-sm rounded-2xl border border-border bg-theme-card p-8 shadow-sm">

                <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent-light ring-4 ring-theme-card">
                    <Undo2 className="h-10 w-10 text-accent" />
                </div>

                <div className="text-center">
                    <h1 className="text-2xl font-bold tracking-tight text-text-primary">
                        Tu cuenta está en pausa
                    </h1>
                    <p className="mt-3 text-sm leading-relaxed text-text-secondary">
                        Un paso y todo vuelve a la normalidad. Tus datos y progreso están intactos.
                    </p>
                </div>

                <div className="mt-8">
                    <Button
                        onClick={handleReactivar}
                        disabled={isLoading}
                        className="group h-12 w-full rounded-xl bg-red-600 font-semibold text-white shadow-sm transition-all duration-200 hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isLoading ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Reactivando...
                            </>
                        ) : (
                            <>
                                Reactivar cuenta
                                <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
                            </>
                        )}
                    </Button>
                </div>

                <div className="mt-4 text-center">
                    <button
                        onClick={handleLogout}
                        disabled={isLoading}
                        className="inline-flex items-center gap-1.5 text-sm font-medium text-text-secondary transition-colors hover:text-text-primary disabled:opacity-50"
                    >
                        <LogOut className="h-4 w-4" />
                        Cerrar sesión
                    </button>
                </div>

                <div className="mt-6 border-t border-border-light pt-4">
                    <a href="/ayuda" className="flex items-center justify-center gap-1 text-xs text-text-muted transition-colors hover:text-accent">
                        <HelpCircle className="h-3.5 w-3.5" />
                        Centro de ayuda
                    </a>
                </div>

            </div>
        </div>
    );
};

export default ReactivarCuentaPage;