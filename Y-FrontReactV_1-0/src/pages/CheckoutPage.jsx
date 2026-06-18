import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/useCart';
import { useCulqi } from '../hooks/useCulqi';
import { getPerfil, crearPedido, crearPedidoInvitado, procesarPagoCulqi, calcularDesglose } from '../services/api';
import { auth } from '../config/firebase';
import { useGeoLocation } from '../hooks/useGeoLocation';
import ShippingCalculator from '../components/ShippingCalculator';

const inputCls = "block w-full rounded-lg border border-border bg-theme-page p-2.5 text-sm text-text-primary focus:border-red-500 focus:ring-red-500 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder:text-text-muted dark:focus:border-red-500 dark:focus:ring-red-500";
const labelCls = "mb-2 block text-sm font-medium text-text-primary dark:text-white";

// PASOS base (sin courier)
const PASOS_BASE = ['Carrito', 'Datos de entrega', 'Pago'];

export default function CheckoutPage() {
    const navigate = useNavigate();
    const { items, subtotal, cartCount, eliminarItem, actualizarCantidad, limpiarCarrito } = useCart();
    const [paso, setPaso] = useState(0);
    const [cargandoPerfil, setCargandoPerfil] = useState(true);
    const [procesando, setProcesando] = useState(false);
    const [error, setError] = useState(null);
    const [exito, setExito] = useState(false);
    const [reniecData, setReniecData] = useState(null);
    const [mostrarBannerReniec, setMostrarBannerReniec] = useState(false);
    const [buscandoDni, setBuscandoDni] = useState(false);
    const pedidoCodigoRef = useRef(null);
    const [desglose, setDesglose] = useState(null);

    // NUEVO: estado para el costo de envío calculado por Serpost
    const [costoEnvioCalculado, setCostoEnvioCalculado] = useState(10); // default temporal
    const [datosEnvio, setDatosEnvio] = useState(null); // guarda toda la respuesta de Serpost

    const [form, setForm] = useState({
        nombres: '', apellidos: '', dni: '', correo: '',
        telefono: '', departamento: '', provincia: '',
        distrito: '', direccion_detallada: '', referencia: '',
        metodo_entrega: 'courier', tipo_comprobante: 'boleta', observacion: '',
    });

    // PASOS dinámico según método de entrega
    const PASOS = form.metodo_entrega === 'courier'
        ? ['Carrito', 'Datos de entrega', 'Calcular envío', 'Pago']
        : PASOS_BASE;

    // Calcular peso total del carrito para pasar al ShippingCalculator
    const pesoTotalGramos = items.reduce((total, item) => {
        return total + (item.peso_gramos || 0) * item.cantidad;
    }, 0);

    const costoEnvio = form.metodo_entrega === 'courier'
        ? costoEnvioCalculado
        : (form.metodo_entrega === 'recojo' ? 0 : 10); // recojo = 0, delivery = 10

    const {
        departamentos,
        provinciasFiltradas,
        distritosFiltrados,
        cargarProvincias,
        cargarDistritos,
    } = useGeoLocation();

    // Efecto para cargar provincias cuando hay departamento en el form
    useEffect(() => {
        if (form.departamento) {
            const deptoObj = departamentos.find(d => d.departamento === form.departamento);
            if (deptoObj) cargarProvincias(deptoObj.id);
        }
    }, [form.departamento, departamentos]);

    // Efecto para cargar distritos cuando hay provincia
    useEffect(() => {
        if (form.provincia && provinciasFiltradas.length > 0) {
            const provObj = provinciasFiltradas.find(p => p.provincia === form.provincia);
            if (provObj) cargarDistritos(provObj.id);
        }
    }, [form.provincia, provinciasFiltradas]);

    // Calcular desglose desde el backend
    const calcularDesgloseDesdeBackend = useCallback(async () => {
        if (items.length === 0) return;
        try {
            const res = await calcularDesglose({
                items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
                costo_envio: costoEnvio,
                descuento: 0,
            });
            if (res.data) setDesglose(res.data);
        } catch (e) {
            console.warn('Error calculando desglose:', e);
        }
    }, [items, costoEnvio]);

    useEffect(() => {
        calcularDesgloseDesdeBackend();
    }, [calcularDesgloseDesdeBackend]);

    useEffect(() => {
        if (items.length === 0 && !exito) navigate('/carrito');
    }, [items, exito, navigate]);

    useEffect(() => {
        const cargarDeLocalStorage = () => {
            const guestSessionRaw = localStorage.getItem('yalu_guest_session');
            if (!guestSessionRaw) return;
            try {
                const sesion = JSON.parse(guestSessionRaw);
                const dir = sesion.direcciones?.find(d => d.es_principal === true) || sesion.direcciones?.[0];
                if (dir) {
                    setForm(prev => ({
                        ...prev,
                        departamento: dir.departamento || '',
                        provincia: dir.provincia || '',
                        distrito: dir.distrito || '',
                        direccion_detallada: dir.direccion_detallada || '',
                        referencia: dir.referencia || '',
                    }));
                }
            } catch (e) { console.warn("Error leyendo localStorage", e); }
        };

        cargarDeLocalStorage();

        const cargarPerfil = async () => {
            try {
                const res = await getPerfil();
                const u = res.data;
                const dir = u.direcciones?.find(d => d.es_principal) || u.direcciones?.[0];
                setForm(prev => ({
                    ...prev,
                    nombres: u.nombres || prev.nombres,
                    apellidos: u.apellidos || prev.apellidos,
                    correo: u.email || prev.correo,
                    telefono: u.telefono || prev.telefono,
                    departamento: dir?.departamento || prev.departamento,
                    provincia: dir?.provincia || prev.provincia,
                    distrito: dir?.distrito || prev.distrito,
                    direccion_detallada: dir?.direccion_detallada || prev.direccion_detallada,
                    referencia: dir?.referencia || prev.referencia,
                }));
            } catch {
                console.warn('Sin perfil de usuario, manteniendo datos locales si existen.');
            } finally {
                setCargandoPerfil(false);
            }
        };
        cargarPerfil();
    }, []);

    const set = (k) => (e) => {
        setForm(prev => ({ ...prev, [k]: e.target.value }));
        if (k === 'dni' && e.target.value.length === 8) buscarReniec(e.target.value);
        if (k === 'dni' && e.target.value.length < 8) {
            setMostrarBannerReniec(false);
            setReniecData(null);
        }
    };

    const buscarReniec = async (dni) => {
        setBuscandoDni(true);
        setMostrarBannerReniec(false);
        try {
            const res = await fetch(`https://api.apis.net.pe/v2/reniec/dni?numero=${dni}`);
            if (!res.ok) return;
            const data = await res.json();
            if (data.nombres) {
                setReniecData(data);
                setMostrarBannerReniec(true);
            }
        } catch (_e) { console.warn(_e); } finally { setBuscandoDni(false); }
    };

    const usarDatosReniec = () => {
        if (reniecData) {
            setForm(prev => ({
                ...prev,
                nombres: reniecData.nombres || prev.nombres,
                apellidos: `${reniecData.apellidoPaterno || ''} ${reniecData.apellidoMaterno || ''}`.trim() || prev.apellidos,
            }));
        }
        setMostrarBannerReniec(false);
    };

    // Callback cuando el usuario selecciona una tarifa
    const handleEnvioCalculado = (importe, datosCompletos) => {
        console.log('datosCompletos:', datosCompletos); // ← AGREGA ESTO
        setCostoEnvioCalculado(importe);
        setDatosEnvio(datosCompletos);
    };

    // Validación para avanzar del paso 2 al 3 (courier)
    const puedeAvanzarAEnvio = () => {
        return form.nombres && form.apellidos && form.dni && form.direccion_detallada;
    };

    // Validación para avanzar del paso 3 al 4 (courier) o 2 al 3 (no courier)
    const puedeAvanzarAPago = () => {
        if (form.metodo_entrega === 'courier') {
            return datosEnvio?.tarifa_seleccionada != null; // debe haber seleccionado una tarifa
        }
        return true;
    };

    const handleToken = useCallback(async (token) => {
        window.Culqi?.close();
        setProcesando(true);
        setError(null);
        try {
            if (!pedidoCodigoRef.current) throw new Error('Sin orden activa.');
            await procesarPagoCulqi(token, pedidoCodigoRef.current);
            setExito(true);
            limpiarCarrito();
        } catch (err) {
            setError(err.response?.data?.error || 'Error al procesar el pago.');
        } finally {
            setProcesando(false);
        }
    }, [limpiarCarrito]);

    useCulqi(handleToken);

    const abrirCulqi = (pedidoCodigo, montoTotal) => {
        pedidoCodigoRef.current = pedidoCodigo;
        const culqi = window.Culqi;
        culqi.publicKey = import.meta.env.VITE_CULQI_PUBLIC_KEY;
        culqi.settings({
            title: 'Bazar Yalú',
            currency: 'PEN',
            amount: Math.round(parseFloat(montoTotal) * 100),
        });
        culqi.options({
            lang: 'es',
            modal: true,
            style: {
                maincolor: '#dc2626',
                buttontext: '#ffffff',
                maintext: '#111827',
                desctext: '#6b7280',
                errorstext: '#dc2626',
            },
            paymentMethods: { tarjeta: true, yape: true, billetera: false, bancaMovil: false, agente: false, cuotealo: false },
        });
        culqi.client = { email: form.correo };
        culqi.open();
    };

    const irAPago = async () => {
        setProcesando(true);
        setError(null);
        try {
            const uid = auth.currentUser?.uid;
            let res;

            // Preparar datos comunes del envío courier
            const courierPayload = form.metodo_entrega === 'courier' && datosEnvio ? {
                peso_total_kg: datosEnvio.peso_total_kg || 0,
                dimensiones: datosEnvio.tipo_contenido ?
                    (datosEnvio.tipo_contenido.ancho > 0
                        ? `${datosEnvio.tipo_contenido.ancho}×${datosEnvio.tipo_contenido.largo}×${datosEnvio.tipo_contenido.alto} cm`
                        : datosEnvio.tipo_contenido.label || '')
                    : '',
                tipo_servicio_courier: datosEnvio.tarifa_seleccionada?.tipo_servicio || '',
                tipo_envio_courier: datosEnvio.tarifa_seleccionada?.tipo_envio || '',
                oficina_origen_codigo: datosEnvio.origen?.codigo || '',
                oficina_destino_codigo: datosEnvio.destino?.codigo || '',
                oficina_destino_descripcion: datosEnvio.destino?.descripcion || '',
            } : {};

            console.log('datosEnvio:', datosEnvio); // ← AQUÍ ABAJO
            console.log('courierPayload:', courierPayload); // ← AQUÍ ABAJO

            if (uid) {
                res = await crearPedido({
                    uid,
                    items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
                    metodo_entrega: form.metodo_entrega,
                    tipo_comprobante: form.tipo_comprobante,
                    observacion: form.observacion,
                    costo_envio: costoEnvio,
                    // NUEVO: datos del cliente
                    cliente_nombre: `${form.nombres} ${form.apellidos}`.trim(),
                    cliente_dni: form.dni,
                    cliente_correo: form.correo,
                    // NUEVO: datos courier
                    ...courierPayload,
                });
            } else {
                res = await crearPedidoInvitado({
                    nombre: `${form.nombres} ${form.apellidos}`.trim(),
                    dni: form.dni,
                    correo: form.correo,
                    items: items.map(i => ({ producto_id: i.id, cantidad: i.cantidad })),
                    metodo_entrega: form.metodo_entrega,
                    costo_envio: costoEnvio,
                    // NUEVO: datos courier
                    ...courierPayload,
                });
            }

            const { codigo, total } = res.data;
            if (!codigo) throw new Error('Sin código de pedido.');

            setDesglose(res.data);
            abrirCulqi(codigo, total);
        } catch (err) {
            setError(err.response?.data?.error || 'Error al registrar la orden.');
        } finally {
            setProcesando(false);
        }
    };

    if (exito) return (
        <div className="min-h-screen bg-theme-card dark:bg-theme-card flex items-center justify-center px-4">
            <div className="text-center space-y-4 max-w-sm">
                <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-10 h-10 text-green-600" fill="none" viewBox="0 0 24 24">
                        <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
                <h2 className="text-2xl font-bold text-text-primary dark:text-white">¡Pago exitoso!</h2>
                <p className="text-text-primary dark:text-text-muted">Tu pedido ha sido registrado. Nos pondremos en contacto contigo pronto.</p>
                <button onClick={() => navigate('/productos')}
                    className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors">
                    Seguir comprando
                </button>
            </div>
        </div>
    );

    return (
        <section className="bg-theme-card dark:bg-theme-card py-8 antialiased md:py-16 min-h-screen">
            <div className="mx-auto max-w-screen-xl px-4 2xl:px-0">

                {/* STEPPER DINÁMICO */}
                <ol className="flex items-center w-full max-w-3xl mb-8 text-sm font-medium text-center text-text-primary dark:text-text-muted sm:text-base">
                    {PASOS.map((nombre, i) => {
                        const isCompleted = i < paso;
                        const isCurrent = i === paso;
                        const isLast = i === PASOS.length - 1;

                        return (
                            <li
                                key={i}
                                className={`flex items-center ${!isLast ? 'md:w-full' : ''} 
                                    ${isCompleted ? 'text-red-600 dark:text-red-400' : ''}
                                    ${!isLast ? "after:content-[''] after:w-full after:h-1 after:border-b after:border-border after:border-px after:hidden sm:after:inline-block after:mx-2 lg:after:mx-4" : ''}
                                    ${isCompleted && !isLast ? 'sm:after:border-red-600' : ''}
                                `}
                            >
                                <span className={`flex items-center whitespace-nowrap
                                    ${!isLast ? "after:content-['/'] sm:after:hidden after:mx-1 after:text-text-muted" : ''}
                                `}>
                                    {isCompleted ? (
                                        <svg className="w-5 h-5 me-1.5" fill="none" viewBox="0 0 24 24">
                                            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.5 11.5 11 14l4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
                                        </svg>
                                    ) : (
                                        <span className={`me-2 ${isCurrent ? 'text-red-600 dark:text-red-400 font-bold' : ''}`}>
                                            {i + 1}
                                        </span>
                                    )}
                                    <span className={isCurrent ? 'text-red-600 dark:text-red-400 font-semibold' : ''}>
                                        {nombre}
                                    </span>
                                </span>
                            </li>
                        );
                    })}
                </ol>

                <div className="lg:flex lg:items-start lg:gap-12 xl:gap-16">
                    <div className="min-w-0 flex-1 space-y-6">

                        {/* ── PASO 0: Carrito ── */}
                        {paso === 0 && (
                            <div className="space-y-4">
                                <h2 className="text-xl font-semibold text-text-primary dark:text-white">Tu carrito</h2>
                                {items.map(item => (
                                    <div key={item.id} className="rounded-lg border border-border dark:border-gray-700 bg-theme-card dark:bg-gray-800 p-4 shadow-sm">
                                        <div className="flex gap-4 items-center">
                                            <img src={item.imagen || '/placeholder.png'} alt={item.nombre} className="w-16 h-16 rounded-lg object-cover bg-theme-hover dark:bg-gray-700" onError={e => { e.target.src = '/placeholder.png'; }} />
                                            <div className="flex-1 min-w-0">
                                                <p className="text-sm font-semibold text-text-primary dark:text-white line-clamp-2">{item.nombre}</p>
                                                <div className="flex items-center justify-between mt-2">
                                                    <div className="flex items-center border border-border dark:border-gray-600 rounded-lg overflow-hidden">
                                                        <button onClick={() => item.cantidad <= 1 ? eliminarItem(item.id) : actualizarCantidad(item.id, item.cantidad - 1)}
                                                            className="w-7 h-7 flex items-center justify-center bg-theme-hover dark:bg-gray-700 hover:bg-theme-hover dark:hover:bg-gray-600 text-text-primary dark:text-text-muted transition-colors text-lg font-bold">−</button>
                                                        <span className="w-8 text-center text-sm font-semibold text-text-primary dark:text-white border-x border-border dark:border-gray-600 h-7 flex items-center justify-center">{item.cantidad}</span>
                                                        <button onClick={() => actualizarCantidad(item.id, item.cantidad + 1)}
                                                            className="w-7 h-7 flex items-center justify-center bg-theme-hover dark:bg-gray-700 hover:bg-theme-hover dark:hover:bg-gray-600 text-text-primary dark:text-text-muted transition-colors text-lg font-bold">+</button>
                                                    </div>
                                                    <p className="text-sm font-bold text-text-primary dark:text-white">S/. {(item.precio * item.cantidad).toFixed(2)}</p>
                                                </div>
                                            </div>
                                            <button onClick={() => eliminarItem(item.id)} className="text-text-muted hover:text-red-500 transition-colors p-1">
                                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24"><path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            </button>
                                        </div>
                                    </div>
                                ))}
                                <button onClick={() => setPaso(1)} disabled={items.length === 0}
                                    className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                    Continuar con los datos de entrega →
                                </button>
                            </div>
                        )}

                        {/* ── PASO 1: Datos de entrega ── */}
                        {paso === 1 && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-semibold text-text-primary dark:text-white">Datos de entrega</h2>
                                {cargandoPerfil ? (
                                    <div className="text-sm text-text-primary dark:text-text-muted">Cargando perfil...</div>
                                ) : (
                                    <>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={labelCls}>Nombres *</label>
                                                <input type="text" className={inputCls} value={form.nombres} onChange={set('nombres')} placeholder="Nombres" required />
                                            </div>
                                            <div>
                                                <label className={labelCls}>Apellidos *</label>
                                                <input type="text" className={inputCls} value={form.apellidos} onChange={set('apellidos')} placeholder="Apellidos" required />
                                            </div>
                                            <div>
                                                <label className={labelCls}>DNI *</label>
                                                <div className="relative">
                                                    <input
                                                        type="tel"
                                                        className={inputCls}
                                                        value={form.dni}
                                                        onChange={(e) => {
                                                            const soloNumeros = e.target.value.replace(/\D/g, '').slice(0, 8);
                                                            setForm(prev => ({ ...prev, dni: soloNumeros }));
                                                            if (soloNumeros.length === 8) buscarReniec(soloNumeros);
                                                            if (soloNumeros.length < 8) {
                                                                setMostrarBannerReniec(false);
                                                                setReniecData(null);
                                                            }
                                                        }}
                                                        placeholder="12345678"
                                                        maxLength={8}
                                                        inputMode="numeric"
                                                        pattern="[0-9]{8}"
                                                        required
                                                    />
                                                    {buscandoDni && <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-muted">Buscando...</span>}
                                                </div>
                                                {mostrarBannerReniec && reniecData && (
                                                    <div className="mt-2 rounded-lg border border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-950/30 px-3 py-2 flex items-center justify-between gap-2">
                                                        <div>
                                                            <p className="text-xs font-bold text-green-700 dark:text-green-400 uppercase tracking-wide">RENIEC ENCONTRÓ</p>
                                                            <p className="text-sm font-semibold text-text-primary dark:text-white truncate">{reniecData.nombres} {reniecData.apellidoPaterno} {reniecData.apellidoMaterno}</p>
                                                        </div>
                                                        <div className="flex gap-2 shrink-0">
                                                            <button type="button" onClick={() => setMostrarBannerReniec(false)} className="text-xs text-text-primary hover:text-text-primary font-semibold px-2 py-1">No</button>
                                                            <button type="button" onClick={usarDatosReniec} className="text-xs bg-green-600 hover:bg-green-700 text-white font-bold px-3 py-1 rounded-lg">Usar datos</button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            <div>
                                                <label className={labelCls}>Teléfono *</label>
                                                <input
                                                    type="tel"
                                                    className={inputCls}
                                                    value={form.telefono}
                                                    onChange={(e) => {
                                                        const soloNumeros = e.target.value.replace(/\D/g, '').slice(0, 9);
                                                        setForm(prev => ({ ...prev, telefono: soloNumeros }));
                                                    }}
                                                    placeholder="987123654"
                                                    maxLength={9}
                                                    inputMode="numeric"
                                                    pattern="[0-9]{9}"
                                                    required
                                                />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className={labelCls}>Correo electrónico *</label>
                                                <input type="email" className={inputCls} value={form.correo} onChange={set('correo')} placeholder="correo@ejemplo.com" required />
                                            </div>
                                        </div>

                                        {/* ── Dirección con selects de ubicación ── */}
                                        <h3 className="text-base font-semibold text-text-primary dark:text-white border-t border-border dark:border-gray-700 pt-4">Dirección de entrega</h3>
                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={labelCls}>Departamento *</label>
                                                <select
                                                    className={inputCls}
                                                    value={form.departamento}
                                                    onChange={(e) => {
                                                        const deptoNombre = e.target.value;
                                                        setForm(prev => ({
                                                            ...prev,
                                                            departamento: deptoNombre,
                                                            provincia: '',
                                                            distrito: ''
                                                        }));
                                                        const deptoObj = departamentos.find(d => d.departamento === deptoNombre);
                                                        if (deptoObj) cargarProvincias(deptoObj.id);
                                                    }}
                                                    required
                                                >
                                                    <option value="">Seleccione departamento</option>
                                                    {departamentos.map(d => (
                                                        <option key={d.id} value={d.departamento}>{d.departamento}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className={labelCls}>Provincia *</label>
                                                <select
                                                    className={inputCls}
                                                    value={form.provincia}
                                                    onChange={(e) => {
                                                        const provNombre = e.target.value;
                                                        setForm(prev => ({
                                                            ...prev,
                                                            provincia: provNombre,
                                                            distrito: ''
                                                        }));
                                                        const provObj = provinciasFiltradas.find(p => p.provincia === provNombre);
                                                        if (provObj) cargarDistritos(provObj.id);
                                                    }}
                                                    disabled={!form.departamento}
                                                    required
                                                >
                                                    <option value="">Seleccione provincia</option>
                                                    {provinciasFiltradas.map(p => (
                                                        <option key={p.id} value={p.provincia}>{p.provincia}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className={labelCls}>Distrito *</label>
                                                <select
                                                    className={inputCls}
                                                    value={form.distrito}
                                                    onChange={set('distrito')}
                                                    disabled={!form.provincia}
                                                    required
                                                >
                                                    <option value="">Seleccione distrito</option>
                                                    {distritosFiltrados.map(d => (
                                                        <option key={d.id} value={d.distrito}>{d.distrito}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div>
                                                <label className={labelCls}>Referencia</label>
                                                <input type="text" className={inputCls} value={form.referencia} onChange={set('referencia')} placeholder="Cerca al parque..." />
                                            </div>
                                            <div className="sm:col-span-2">
                                                <label className={labelCls}>Dirección detallada *</label>
                                                <input type="text" className={inputCls} value={form.direccion_detallada} onChange={set('direccion_detallada')} placeholder="Av. Principal 123, Int. 4B" required />
                                            </div>
                                        </div>

                                        <h3 className="text-base font-semibold text-text-primary dark:text-white border-t border-border dark:border-gray-700 pt-4">Método de entrega</h3>
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                                            {[
                                                { val: 'recojo', label: 'Recojo en tienda', sub: 'Sin costo' },
                                                { val: 'delivery', label: 'Delivery', sub: 'La Esperanza' },
                                                { val: 'courier', label: 'Courier', sub: 'Calcular envío' },
                                            ].map(({ val, label, sub }) => (
                                                <label key={val} className={`flex items-start gap-3 rounded-lg border p-4 cursor-pointer transition-colors ${form.metodo_entrega === val ? 'border-red-600 bg-accent-light dark:bg-red-900/10' : 'border-border dark:border-gray-700 bg-theme-page dark:bg-gray-800'}`}>
                                                    <input type="radio" name="metodo_entrega" value={val} checked={form.metodo_entrega === val} onChange={set('metodo_entrega')}
                                                        className="mt-0.5 h-4 w-4 border-border text-accent focus:ring-red-600 dark:border-gray-600 dark:bg-gray-700 dark:ring-offset-gray-800" />
                                                    <div>
                                                        <p className="text-sm font-medium text-text-primary dark:text-white">{label}</p>
                                                        <p className="text-xs text-text-primary dark:text-text-muted mt-0.5">{sub}</p>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                            <div>
                                                <label className={labelCls}>Tipo de comprobante</label>
                                                <select className={inputCls} value={form.tipo_comprobante} onChange={set('tipo_comprobante')}>
                                                    <option value="boleta">Boleta</option>
                                                    <option value="factura">Factura</option>
                                                </select>
                                            </div>
                                            <div>
                                                <label className={labelCls}>Observación</label>
                                                <input type="text" className={inputCls} value={form.observacion} onChange={set('observacion')} placeholder="Instrucciones para el repartidor..." />
                                            </div>
                                        </div>

                                        <div className="flex gap-3 pt-2">
                                            <button onClick={() => setPaso(0)}
                                                className="flex-1 py-3 rounded-xl border border-border dark:border-gray-600 text-text-primary dark:text-text-muted font-semibold text-sm hover:bg-theme-page dark:hover:bg-gray-700 transition-colors">
                                                ← Volver
                                            </button>
                                            <button
                                                onClick={() => setPaso(form.metodo_entrega === 'courier' ? 2 : 2)}
                                                disabled={!puedeAvanzarAEnvio()}
                                                className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                                {form.metodo_entrega === 'courier' ? 'Continuar →' : 'Continuar al pago →'}
                                            </button>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}

                        {/* ── PASO 2: Calcular envío (SOLO si courier) ── */}
                        {paso === 2 && form.metodo_entrega === 'courier' && (
                            <div className="space-y-6">
                                <ShippingCalculator
                                    onEnvioCalculado={handleEnvioCalculado}
                                    pesoTotalGramos={pesoTotalGramos}
                                    departamento={form.departamento}
                                    provincia={form.provincia}
                                    distrito={form.distrito}
                                />

                                <div className="flex gap-3 pt-4">
                                    <button onClick={() => setPaso(1)}
                                        className="flex-1 py-3 rounded-xl border border-border dark:border-gray-600 text-text-primary dark:text-text-muted font-semibold text-sm hover:bg-theme-page dark:hover:bg-gray-700 transition-colors">
                                        ← Volver
                                    </button>
                                    <button
                                        onClick={() => setPaso(3)}
                                        disabled={!puedeAvanzarAPago()}
                                        className="flex-1 py-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                                        Continuar al pago →
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* ── PASO 2 o 3: Confirmar y pagar ── */}
                        {paso === (form.metodo_entrega === 'courier' ? 3 : 2) && (
                            <div className="space-y-6">
                                <h2 className="text-xl font-semibold text-text-primary dark:text-white">Confirmar y pagar</h2>

                                <div className="rounded-lg border border-border dark:border-gray-700 bg-theme-page dark:bg-gray-800 p-4 space-y-2">
                                    <p className="text-sm font-semibold text-text-primary dark:text-white">Resumen del pedido</p>
                                    {items.map(i => (
                                        <div key={i.id} className="flex justify-between text-sm text-text-primary dark:text-text-muted">
                                            <span>{i.nombre} × {i.cantidad}</span>
                                            <span>S/. {(i.precio * i.cantidad).toFixed(2)}</span>
                                        </div>
                                    ))}

                                    {/* Envío con detalle de Serpost */}
                                    <div className="border-t border-border dark:border-gray-700 pt-2">
                                        <div className="flex justify-between text-sm font-semibold text-text-primary dark:text-white">
                                            <span>Entrega: {form.metodo_entrega === 'recojo' ? 'Recojo en tienda' : form.metodo_entrega === 'delivery' ? 'Delivery' : 'Courier'}</span>
                                            <span>{costoEnvio > 0 ? `S/. ${costoEnvio.toFixed(2)}` : 'Gratis'}</span>
                                        </div>
                                        {form.metodo_entrega === 'courier' && datosEnvio?.tarifa_seleccionada && (
                                            <p className="text-xs text-text-muted">
                                                {datosEnvio.tarifa_seleccionada.tipo_servicio} — {datosEnvio.tarifa_seleccionada.tipo_envio}
                                                {datosEnvio.destino && ` → ${datosEnvio.destino.descripcion}`}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex justify-between text-sm text-text-primary dark:text-text-muted">
                                        <span>Comisión pasarela (4.71%)</span>
                                        <span>S/. {desglose?.comision_pasarela ? parseFloat(desglose.comision_pasarela).toFixed(2) : '—'}</span>
                                    </div>
                                </div>

                                <div className="rounded-lg border border-border dark:border-gray-700 bg-theme-page dark:bg-gray-800 p-4 space-y-1">
                                    <p className="text-sm font-semibold text-text-primary dark:text-white">Dirección de entrega</p>
                                    <p className="text-sm text-text-primary dark:text-text-muted">{form.nombres} {form.apellidos}</p>
                                    <p className="text-sm text-text-primary dark:text-text-muted">{form.direccion_detallada}, {form.distrito}, {form.provincia}, {form.departamento}</p>
                                    {form.referencia && <p className="text-xs text-text-primary dark:text-text-primary">Ref: {form.referencia}</p>}
                                    <p className="text-sm text-text-primary dark:text-text-muted">{form.telefono} · {form.correo}</p>
                                </div>

                                {error && (
                                    <p className="text-accent text-sm text-center bg-accent-light dark:bg-red-950/30 border border-red-200 dark:border-red-900/30 rounded-xl px-3 py-2.5">
                                        {error}
                                    </p>
                                )}

                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setPaso(form.metodo_entrega === 'courier' ? 2 : 1)}
                                        className="flex-1 py-3 rounded-xl border border-border dark:border-gray-600 text-text-primary dark:text-text-muted font-semibold text-sm hover:bg-theme-page dark:hover:bg-gray-700 transition-colors">
                                        ← Volver
                                    </button>
                                    <button onClick={irAPago} disabled={procesando}
                                        className={`flex-1 py-3 rounded-xl font-bold text-sm transition-colors ${procesando ? 'bg-gray-400 text-white cursor-not-allowed' : 'bg-red-600 hover:bg-red-700 text-white'}`}>
                                        {procesando ? 'Procesando...' : `Pagar S/. ${desglose?.total ? parseFloat(desglose.total).toFixed(2) : '—'}`}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Sidebar resumen ── */}
                    <div className="mt-6 w-full space-y-4 sm:mt-8 lg:mt-0 lg:max-w-xs xl:max-w-sm">
                        <div className="rounded-lg border border-border dark:border-gray-700 bg-theme-card dark:bg-gray-800 p-4 shadow-sm space-y-3">
                            <p className="text-base font-semibold text-text-primary dark:text-white">Resumen</p>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between text-text-primary dark:text-text-muted">
                                    <span>Subtotal ({cartCount} productos)</span>
                                    <span>S/. {desglose?.subtotal ? parseFloat(desglose.subtotal).toFixed(2) : subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-text-primary dark:text-text-muted items-start">
                                    <div className="flex flex-col">
                                        <span>Envío</span>
                                        {form.metodo_entrega === 'courier' && datosEnvio?.tarifa_seleccionada && (
                                            <span className="text-[10px] text-text-muted leading-tight mt-0.5">
                                                {datosEnvio.tarifa_seleccionada.tipo_servicio}
                                            </span>
                                        )}
                                    </div>
                                    <span>
                                        {costoEnvio > 0 ? `S/. ${costoEnvio.toFixed(2)}` : 'Gratis'}
                                    </span>
                                </div>
                                <div className="flex justify-between text-text-primary dark:text-text-muted">
                                    <span>Comisión pasarela</span>
                                    <span>S/. {desglose?.comision_pasarela ? parseFloat(desglose.comision_pasarela).toFixed(2) : '—'}</span>
                                </div>
                                <div className="flex justify-between font-bold text-text-primary dark:text-white border-t border-border dark:border-gray-700 pt-2">
                                    <span>Total</span>
                                    <span className="text-accent dark:text-red-400 text-lg">
                                        S/. {desglose?.total ? parseFloat(desglose.total).toFixed(2) : (subtotal + costoEnvio).toFixed(2)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}