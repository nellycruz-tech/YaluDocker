// CartProvider.jsx
import { useState, useEffect, useCallback, useRef } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../config/firebase';
import { getCarrito, syncCarrito } from '../services/api';
import { CartContext } from './CartContex.js';

const mapearItem = (i) => ({
    id: i.producto,
    nombre: i.producto_nombre || '',
    precio: parseFloat(i.producto_precio || 0),
    imagen: i.producto_imagen || null,
    cantidad: i.cantidad,
    variante_id: i.variante || null,
    peso_gramos: i.producto_peso_gramos || 0,  // ← NUEVO
});

export const CartProvider = ({ children }) => {
    // Inicialización desde localStorage
    const [items, setItems] = useState(() => {
        try {
            const guardado = localStorage.getItem('yalu_carrito');
            return guardado ? JSON.parse(guardado) : [];
        // eslint-disable-next-line no-unused-vars
        } catch (e) {
            return [];
        }
    });

    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [cargando, setCargando] = useState(true);
    const ejecutandoRef = useRef(false);
    const sincronizadoInicialRef = useRef(false);
    const isLoggedInRef = useRef(isLoggedIn);
    const cargandoRef = useRef(cargando);

    useEffect(() => { isLoggedInRef.current = isLoggedIn; }, [isLoggedIn]);
    useEffect(() => { cargandoRef.current = cargando; }, [cargando]);

    const guardarEnBackend = useCallback(async (nuevosItems) => {
        try {
            await syncCarrito(nuevosItems.map(i => ({
                producto_id: i.id,
                variante_id: i.variante_id || null,
                cantidad: i.cantidad,
            })));
        } catch (err) {
            console.error('[Cart] Error al guardar en backend:', err);
        }
    }, []);

    const guardarEnLocal = useCallback((nuevosItems) => {
        localStorage.setItem('yalu_carrito', JSON.stringify(nuevosItems));
    }, []);

    // Lógica de guardado ajustada
    useEffect(() => {
        if (cargandoRef.current) return;
        
        // Si está logueado, requiere sincronización inicial; si es invitado, guarda directo
        if (isLoggedInRef.current && !sincronizadoInicialRef.current) return;

        if (isLoggedInRef.current) {
            guardarEnBackend(items);
        } else {
            guardarEnLocal(items);
        }
    }, [items, guardarEnBackend, guardarEnLocal]);

    const iniciarSesionCarrito = useCallback(async (firebaseUser) => {
        if (ejecutandoRef.current) return;
        let itemsFinales = [];
        try {
            ejecutandoRef.current = true;
            const token = await firebaseUser.getIdToken(true);
            const res = await getCarrito(token);
            itemsFinales = (res.data.items || []).map(mapearItem);
        } catch (err) {
            console.error('[Cart] Error al cargar carrito del backend:', err);
        } finally {
            setItems(itemsFinales);
            ejecutandoRef.current = false;
            sincronizadoInicialRef.current = true;
        }
    }, []);

    useEffect(() => {
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
            if (firebaseUser) {
                try {
                    await firebaseUser.getIdToken(true);
                    setIsLoggedIn(true);
                    await iniciarSesionCarrito(firebaseUser);
                } catch (err) {
                    console.error('[Cart] Error en auth:', err);
                    setIsLoggedIn(false);
                } finally {
                    setCargando(false);
                }
            } else {
                setIsLoggedIn(false);
                ejecutandoRef.current = false;
                sincronizadoInicialRef.current = false;
                // Si el usuario hace logout, limpiamos items y localStorage
                setItems([]);
                localStorage.removeItem('yalu_carrito');
                setCargando(false);
            }
        });

        return () => {
            unsubscribe();
            ejecutandoRef.current = false;
        };
    }, [iniciarSesionCarrito]);

    const agregarItem = useCallback((producto) => {
        setItems(prev => {
            const existe = prev.find(i => i.id === producto.id);
            return existe
                ? prev.map(i => i.id === producto.id
                    ? { ...i, cantidad: i.cantidad + (producto.cantidad || 1) }
                    : i)
                : [...prev, { ...producto, cantidad: producto.cantidad || 1 }];
        });
    }, []);

    const eliminarItem = useCallback((id) => {
        setItems(prev => prev.filter(i => i.id !== id));
    }, []);

    const actualizarCantidad = useCallback((id, cantidad) => {
        setItems(prev => prev.map(i => i.id === id ? { ...i, cantidad } : i));
    }, []);

    const limpiarCarrito = useCallback(() => {
        setItems([]);
    }, []);

    const cartCount = items.reduce((acc, i) => acc + (i.cantidad || 1), 0);
    const subtotal = items.reduce((acc, i) => acc + i.precio * i.cantidad, 0);

    return (
        <CartContext.Provider value={{
            items, cartCount, subtotal, cargando, isLoggedIn,
            agregarItem, eliminarItem, actualizarCantidad, limpiarCarrito,
        }}>
            {children}
        </CartContext.Provider>
    );
};