// src/pages/Settings/SettingsPage.jsx
import { useState } from 'react';
import { DashboardLayout } from './settingsLayout/setDashLayout';
import { ProfileForm } from './ProfileForm';
import { AddressManager } from './AddressManager';
import { SecuritySettings } from './SecuritySettings';
import { useUserSession } from '../../hooks/useUserSession';

// Asegúrate de que openAuthModal venga aquí como prop desde tu router o App.jsx
const SettingsPage = ({ onLogout, openAuthModal }) => {
    const { user, loading, isLoggedIn } = useUserSession();
    const [view, setView] = useState('configuracion');

    if (loading) {
        return <div className="flex min-h-screen items-center justify-center">Cargando...</div>;
    }

    return (
        <DashboardLayout activeView={view} setView={setView} user={user} isLoggedIn={isLoggedIn}>

            {view === 'configuracion' && (
                <div className="animate-in fade-in duration-500">
                    <ProfileForm
                        userData={isLoggedIn ? user : null}   
                        onLogout={onLogout}
                        // ¡AQUÍ ESTABA EL ERROR! Faltaba pasarle la prop al hijo para que los botones reaccionen
                        openAuthModal={openAuthModal} 
                    />
                </div>
            )}

            {view === 'direcciones' && (
                <div className="animate-in fade-in duration-500">
                    <AddressManager
                        uid={user?.firebase_uid}
                        addresses={user?.direcciones || []}
                        isGuest={!isLoggedIn}
                    />
                </div>
            )}

            {view === 'seguridad' && isLoggedIn && (
                <div className="space-y-8 animate-in fade-in duration-500">
                    <h2 className="text-2xl font-bold text-text-primary">Seguridad</h2>
                    <SecuritySettings email={user?.email} />
                </div>
            )}

        </DashboardLayout>
    );
};

export default SettingsPage;