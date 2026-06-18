//useUserSession.js
// 
import { useState, useEffect, useCallback } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { getPerfil } from '../services/api';
import { obtenerOSetearInvitado, limpiarSesionInvitado } from '../utils/guestManager';

export const useUserSession = () => {
    const [user, setUser] = useState(null);
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [loading, setLoading] = useState(true);

    const checkSession = useCallback(async (firebaseUser) => {
        if (!firebaseUser) {
            setUser(obtenerOSetearInvitado());
            setIsLoggedIn(false);
            setLoading(false);
            return;
        }

        try {
            const response = await getPerfil(firebaseUser.uid);

            limpiarSesionInvitado();

            setUser({
                ...firebaseUser,
                ...response.data
            });

            setIsLoggedIn(true);

        } catch (error) {
            console.error("Error al obtener perfil:", error);
            setIsLoggedIn(false);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
            checkSession(firebaseUser);
        });

        return () => unsubscribe();
    }, [checkSession]);

    return { user, isLoggedIn, loading };
};