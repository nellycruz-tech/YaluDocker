import { useState, useEffect, useRef, useCallback } from 'react';
import { calcularEnvio, getConfiguracionEnvio } from '../services/api';

export default function ShippingCalculator({
    onEnvioCalculado,
    departamento,
    provincia,
    distrito
}) {
    const [config, setConfig] = useState(null);
    const [resultado, setResultado] = useState(null);
    const [tarifaSeleccionada, setTarifaSeleccionada] = useState(null);
    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState(null);

    const abortControllerRef = useRef(null);
    const calculandoRef = useRef(false);

    useEffect(() => {
        let cancelado = false;
        const cargarConfig = async () => {
            try {
                const res = await getConfiguracionEnvio();
                if (!cancelado && res.data?.success) {
                    setConfig(res.data.configuracion);
                }
            } catch (e) {
                if (!cancelado) console.warn('No se pudo cargar configuración de envío:', e);
            }
        };
        cargarConfig();
        return () => { cancelado = true; };
    }, []);

    const calcular = useCallback(async () => {
        if (!departamento || !provincia || !distrito) return;
        if (calculandoRef.current) return;
        calculandoRef.current = true;

        if (abortControllerRef.current) {
            abortControllerRef.current.abort();
        }
        abortControllerRef.current = new AbortController();

        setCargando(true);
        setError(null);

        try {
            const res = await calcularEnvio({
                departamento,
                provincia,
                distrito,
                internacional: false,
            });

            if (res.data?.success) {
                setResultado(res.data);
                if (res.data.mejor_tarifa) {
                    setTarifaSeleccionada(res.data.mejor_tarifa);
                    onEnvioCalculado(res.data.mejor_tarifa.importe, res.data);
                }
            } else {
                setError(res.data?.error || 'Error calculando envío');
            }
        } catch (err) {
            if (err.name === 'AbortError' || err.code === 'ERR_CANCELED') return;
            setError(err.response?.data?.error || 'Error de conexión con Serpost');
        } finally {
            setCargando(false);
            calculandoRef.current = false;
        }
    }, [departamento, provincia, distrito, onEnvioCalculado]);

    useEffect(() => {
        if (!departamento || !provincia || !distrito) return;
        if (resultado) return;

        calcular();

        return () => {
            if (abortControllerRef.current) {
                abortControllerRef.current.abort();
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [departamento, provincia, distrito]);

    const handleSeleccionarTarifa = (tarifa) => {
        setTarifaSeleccionada(tarifa);
        onEnvioCalculado(tarifa.importe, {
            ...resultado,
            tarifa_seleccionada: tarifa,
        });
    };

    const handleReintentar = () => {
        setResultado(null);
        setError(null);
        calculandoRef.current = false;
        calcular();
    };

    if (!departamento || !provincia || !distrito) {
        return (
            <div className="rounded-lg border border-yellow-200 bg-yellow-50 p-3 dark:border-yellow-800/30 dark:bg-yellow-900/10">
                <p className="text-sm text-yellow-700 dark:text-yellow-400">
                    Completa tu dirección para calcular el envío.
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
                Calcular envío con Serpost
            </h2>

            {/* Origen */}
            {config && (
                <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <p className="text-[10px] font-bold uppercase tracking-wide" style={{ color: 'var(--text-muted)' }}>Origen</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{config.oficina_descripcion}</p>
                    <p className="text-[10px]" style={{ color: 'var(--text-muted)' }}>Código: {config.oficina_codigo}</p>
                </div>
            )}

            {/* Destino */}
            {resultado?.destino && (
                <div className="rounded-lg border border-emerald-200 p-3 dark:border-emerald-800/30 dark:bg-emerald-900/10" style={{ backgroundColor: 'var(--bg-card)' }}>
                    <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-wide dark:text-emerald-400">Destino</p>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>{resultado.destino.descripcion}</p>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-500">Código: {resultado.destino.codigo}</p>
                </div>
            )}

            {/* Detalle del envío — SIN CAMBIOS */}
            {resultado && (
                <div className="rounded-lg border p-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <p className="text-[10px] font-bold uppercase tracking-wide mb-2" style={{ color: 'var(--text-muted)' }}>Detalle</p>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm">
                        <div>
                            <span style={{ color: 'var(--text-muted)' }}>Peso:</span>
                            <span className="ml-1 font-semibold" style={{ color: 'var(--text-primary)' }}>{resultado.peso_total_kg.toFixed(2)} kg</span>
                        </div>
                        <div>
                            <span style={{ color: 'var(--text-muted)' }}>Tipo:</span>
                            <span className="ml-1 font-semibold" style={{ color: 'var(--text-primary)' }}>{resultado.tipo_contenido.label}</span>
                        </div>
                        <div className="col-span-2">
                            <span style={{ color: 'var(--text-muted)' }}>Dimensiones:</span>
                            <span className="ml-1 font-semibold" style={{ color: 'var(--text-primary)' }}>
                                {resultado.tipo_contenido.ancho > 0
                                    ? `${resultado.tipo_contenido.ancho}×${resultado.tipo_contenido.largo}×${resultado.tipo_contenido.alto} cm`
                                    : 'N/A (carta)'}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            {/* Cargando */}
            {cargando && (
                <div className="text-center py-6">
                    <div className="inline-block w-6 h-6 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>Consultando tarifas...</p>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800/30 dark:bg-red-900/10">
                    <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                    <button
                        onClick={handleReintentar}
                        className="mt-2 text-sm text-red-700 underline font-medium dark:text-red-300"
                    >
                        Reintentar
                    </button>
                </div>
            )}

            {/* Tarifas — 3 COLUMNAS, click funcional */}
            {resultado?.tarifas?.length > 0 && !cargando && (
                <div className="space-y-2">
                    <p className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
                        Opciones disponibles:
                    </p>
                    <div className="grid grid-cols-3 gap-3">
                        {resultado.tarifas.map((t, i) => {
                            const seleccionado = tarifaSeleccionada?.importe === t.importe &&
                                tarifaSeleccionada?.tipo_servicio === t.tipo_servicio;
                            return (
                                <button
                                    key={`${t.tipo_servicio}-${t.tipo_envio}-${i}`}
                                    type="button"
                                    onClick={() => handleSeleccionarTarifa(t)}
                                    className="flex flex-col rounded-lg border p-4 cursor-pointer transition-colors text-left"
                                    style={{
                                        backgroundColor: seleccionado ? 'var(--accent-light)' : 'var(--bg-card)',
                                        borderColor: seleccionado ? 'var(--accent)' : 'var(--border-color)',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!seleccionado) e.currentTarget.style.borderColor = 'var(--accent)';
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!seleccionado) e.currentTarget.style.borderColor = 'var(--border-color)';
                                    }}
                                >
                                    {/* Fila: texto izquierda, precio derecha */}
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex flex-col">
                                            <p className="text-sm font-medium leading-tight" style={{ color: 'var(--text-primary)' }}>
                                                {t.tipo_servicio}
                                            </p>
                                            <p className="text-[11px]" style={{ color: 'var(--text-muted)' }}>
                                                {t.tipo_envio}
                                            </p>
                                        </div>
                                        <p className="text-lg font-bold leading-tight shrink-0" style={{ color: 'var(--text-primary)' }}>
                                            S/. {t.importe.toFixed(2)}
                                        </p>
                                    </div>

                                    {/* Tag [Seleccionado] */}
                                    {seleccionado && (
                                        <span
                                            className="text-[10px] font-semibold mt-2"
                                            style={{ color: 'var(--accent)', userSelect: 'none' }}
                                        >
                                            [Seleccionado]
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}