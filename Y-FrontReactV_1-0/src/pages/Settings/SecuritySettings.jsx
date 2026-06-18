import { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { UserMinus, KeyRound, Trash2, Eye, EyeOff } from 'lucide-react';
import api from '../../services/api';
import {
    getAuth, signOut, sendPasswordResetEmail,
    GoogleAuthProvider, linkWithPopup, unlink,
    EmailAuthProvider, linkWithCredential
} from 'firebase/auth';

export const SecuritySettings = ({ email }) => {
    const [loadingKey, setLoadingKey] = useState(null);
    const [estadoEliminacion, setEstadoEliminacion] = useState(null);

    const auth = getAuth();
    const user = auth.currentUser;

    const [googleVinculado, setGoogleVinculado] = useState(
        user?.providerData.some(p => p.providerId === 'google.com') ?? false
    );
    const [tienePassword, setTienePassword] = useState(
        user?.providerData.some(p => p.providerId === 'password') ?? false
    );

    // Estado del formulario inline para añadir contraseña
    const [mostrarFormPassword, setMostrarFormPassword] = useState(false);
    const [nuevaPassword, setNuevaPassword] = useState('');
    const [confirmarPassword, setConfirmarPassword] = useState('');
    const [showNueva, setShowNueva] = useState(false);
    const [showConfirmar, setShowConfirmar] = useState(false);

    useEffect(() => {
        api.get('/api/usuarios/estado-eliminacion/')
            .then(res => setEstadoEliminacion(res.data))
            .catch(() => {});
    }, []);

    const setLoading = (key) => setLoadingKey(key);
    const clearLoading = () => setLoadingKey(null);

    // Añadir contraseña directamente con linkWithCredential
    const handleAnadirPassword = async () => {
        if (nuevaPassword.length < 6) {
            toast.error('La contraseña debe tener al menos 6 caracteres.');
            return;
        }
        if (nuevaPassword !== confirmarPassword) {
            toast.error('Las contraseñas no coinciden.');
            return;
        }
        setLoading('password');
        try {
            const credential = EmailAuthProvider.credential(email, nuevaPassword);
            await linkWithCredential(user, credential);
            setTienePassword(true);
            setMostrarFormPassword(false);
            setNuevaPassword('');
            setConfirmarPassword('');
            toast.success('Contraseña añadida', {
                description: 'Ya puedes iniciar sesión con tu correo y contraseña.'
            });
        } catch (err) {
            if (err.code === 'auth/credential-already-in-use') {
                toast.error('Este correo ya tiene una contraseña vinculada.');
            } else {
                toast.error('No se pudo añadir la contraseña. Intenta de nuevo.');
            }
        } finally {
            clearLoading();
        }
    };

    const handleResetPassword = async () => {
        setLoading('password');
        try {
            await sendPasswordResetEmail(auth, email);
            toast.success('Correo enviado', {
                description: 'Revisa tu bandeja para cambiar la contraseña.'
            });
        } catch {
            toast.error('No se pudo enviar el correo.');
        } finally {
            clearLoading();
        }
    };

    const handleVincularGoogle = async () => {
        setLoading('google');
        try {
            await linkWithPopup(auth.currentUser, new GoogleAuthProvider());
            setGoogleVinculado(true);
            toast.success('Cuenta de Google vinculada correctamente.');
        } catch (err) {
            if (err.code === 'auth/credential-already-in-use') {
                toast.error('Esa cuenta de Google ya está en uso.');
            } else if (err.code !== 'auth/popup-closed-by-user') {
                toast.error('Error al vincular Google.');
            }
        } finally {
            clearLoading();
        }
    };

    const handleDesvincularGoogle = async () => {
        if (user?.providerData.length === 1) {
            toast.error('No puedes desvincular Google si es tu único método de acceso.');
            return;
        }
        if (!window.confirm('¿Desvincular Google? Asegúrate de tener contraseña configurada para no perder acceso.')) return;
        setLoading('google');
        try {
            await unlink(auth.currentUser, 'google.com');
            setGoogleVinculado(false);
            toast.success('Google desvinculado.');
        } catch {
            toast.error('Error al desvincular Google.');
        } finally {
            clearLoading();
        }
    };

    const handleDesactivar = async () => {
        if (!window.confirm('¿Seguro? Tu cuenta será desactivada. Podrás reactivarla cuando quieras.')) return;
        setLoading('desactivar');
        try {
            await api.post('/api/usuarios/desactivar/');
            await signOut(auth);
            toast.success('Cuenta desactivada');
            window.location.href = '/';
        } catch {
            toast.error('Error al desactivar la cuenta.');
            clearLoading();
        }
    };

    const handleSolicitarEliminacion = async () => {
        if (!window.confirm('¿Seguro? Tu cuenta y todos tus datos se eliminarán en 30 días. Puedes cancelarlo antes.')) return;
        setLoading('eliminar');
        try {
            await api.post('/api/usuarios/solicitar-eliminacion/');
            await signOut(auth);
            toast.success('Solicitud registrada. Tu cuenta se eliminará en 30 días.');
            window.location.href = '/';
        } catch (err) {
            toast.error(err?.response?.data?.error || 'Error al solicitar eliminación.');
            clearLoading();
        }
    };

    const handleCancelarEliminacion = async () => {
        setLoading('cancelar');
        try {
            await api.post('/api/usuarios/cancelar-eliminacion/');
            toast.success('Solicitud cancelada. Tu cuenta está activa.');
            window.location.href = '/';
        } catch {
            toast.error('Error al cancelar la solicitud.');
            clearLoading();
        }
    };

    return (
        <Card className="shadow-none border-border">
            <CardHeader>
                <CardTitle className="text-accent">Seguridad</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">

                {/* Contraseña */}
                {tienePassword ? (
                    // Ya tiene contraseña → restablecer por correo
                    <Row
                        icon={<KeyRound size={18} />}
                        title="Restablecer contraseña"
                        desc={`Te enviaremos un enlace a ${email}`}
                    >
                        <Button variant="outline" onClick={handleResetPassword} disabled={loadingKey === 'password'}>
                            {loadingKey === 'password' ? '...' : 'Enviar correo'}
                        </Button>
                    </Row>
                ) : (
                    // Sin contraseña → formulario inline
                    <div className="flex flex-col gap-3">
                        <Row
                            icon={<KeyRound size={18} />}
                            title="Añadir contraseña"
                            desc="Podrás iniciar sesión con tu correo sin depender de Google"
                        >
                            <Button
                                variant="outline"
                                onClick={() => setMostrarFormPassword(!mostrarFormPassword)}
                                disabled={!!loadingKey}
                            >
                                {mostrarFormPassword ? 'Cancelar' : 'Añadir'}
                            </Button>
                        </Row>

                        {mostrarFormPassword && (
                            <div className="flex flex-col gap-2 pl-14">
                                {/* Input nueva contraseña */}
                                <div className="relative">
                                    <input
                                        type={showNueva ? 'text' : 'password'}
                                        placeholder="Nueva contraseña"
                                        value={nuevaPassword}
                                        onChange={e => setNuevaPassword(e.target.value)}
                                        className="w-full border border-border rounded-lg px-3 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-red-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowNueva(!showNueva)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                                    >
                                        {showNueva ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                </div>

                                {/* Input confirmar contraseña */}
                                <div className="relative">
                                    <input
                                        type={showConfirmar ? 'text' : 'password'}
                                        placeholder="Confirmar contraseña"
                                        value={confirmarPassword}
                                        onChange={e => setConfirmarPassword(e.target.value)}
                                        className="w-full border border-border rounded-lg px-3 py-2 text-sm pr-10 focus:outline-none focus:ring-2 focus:ring-red-200"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmar(!showConfirmar)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-secondary"
                                    >
                                        {showConfirmar ? <EyeOff size={15} /> : <Eye size={15} />}
                                    </button>
                                </div>

                                <Button
                                    onClick={handleAnadirPassword}
                                    disabled={loadingKey === 'password'}
                                    className="self-end"
                                >
                                    {loadingKey === 'password' ? 'Guardando...' : 'Guardar contraseña'}
                                </Button>
                            </div>
                        )}
                    </div>
                )}

                <Divider />

                {/* Vincular / desvincular Google */}
                <Row
                    icon={
                        <svg viewBox="0 0 24 24" width="18" height="18">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                        </svg>
                    }
                    title="Cuenta de Google"
                    desc={googleVinculado ? 'Google vinculado — puedes iniciar sesión con él' : 'Vincula Google para acceder más fácil'}
                >
                    {googleVinculado ? (
                        <Button variant="outline" onClick={handleDesvincularGoogle} disabled={!!loadingKey}>
                            {loadingKey === 'google' ? '...' : 'Desvincular'}
                        </Button>
                    ) : (
                        <Button variant="outline" onClick={handleVincularGoogle} disabled={!!loadingKey}>
                            {loadingKey === 'google' ? '...' : 'Vincular'}
                        </Button>
                    )}
                </Row>

                <Divider />

                {/* Desactivar cuenta */}
                <Row
                    icon={<UserMinus size={18} />}
                    title="Desactivar cuenta"
                    desc="Oculta tu cuenta. Puedes reactivarla cuando quieras."
                >
                    <Button variant="destructive" onClick={handleDesactivar} disabled={!!loadingKey}>
                        {loadingKey === 'desactivar' ? '...' : 'Desactivar'}
                    </Button>
                </Row>

                <Divider />

                {/* Eliminar cuenta */}
                {estadoEliminacion?.pendiente ? (
                    <Row
                        icon={<Trash2 size={18} />}
                        title="Eliminación programada"
                        desc={`Tu cuenta se eliminará en ${estadoEliminacion.dias_restantes} días. ¿Cambias de opinión?`}
                    >
                        <Button variant="outline" onClick={handleCancelarEliminacion} disabled={!!loadingKey}>
                            {loadingKey === 'cancelar' ? '...' : 'Cancelar eliminación'}
                        </Button>
                    </Row>
                ) : (
                    <Row
                        icon={<Trash2 size={18} />}
                        title="Eliminar cuenta"
                        desc="Tienes 30 días para cancelarlo. Después, todo se borra permanentemente."
                    >
                        <Button variant="destructive" onClick={handleSolicitarEliminacion} disabled={!!loadingKey}>
                            {loadingKey === 'eliminar' ? '...' : 'Eliminar cuenta'}
                        </Button>
                    </Row>
                )}

            </CardContent>
        </Card>
    );
};

const Row = ({ icon, title, desc, children }) => (
    <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
            <div className="shrink-0 p-2.5 bg-accent-light text-accent rounded-xl">{icon}</div>
            <div className="min-w-0">
                <p className="font-semibold text-text-primary text-sm">{title}</p>
                <p className="text-xs text-text-secondary truncate">{desc}</p>
            </div>
        </div>
        <div className="shrink-0">{children}</div>
    </div>
);

const Divider = () => <hr className="border-border-light" />;

SecuritySettings.propTypes = {
    email: PropTypes.string.isRequired,
};

export default SecuritySettings;