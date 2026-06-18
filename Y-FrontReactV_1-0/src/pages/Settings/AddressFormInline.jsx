// src/pages/Settings/AddressFormInline.jsx
import { useState } from 'react';
import PropTypes from 'prop-types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useGeoLocation } from '../../hooks/useGeoLocation';
import api from '../../services/api';

export const AddressFormInline = ({ uid, isGuest, onClose }) => {
    const {
        departamentos,
        provinciasFiltradas,
        distritosFiltrados,
        cargarProvincias,
        cargarDistritos,
    } = useGeoLocation();

    const [depto, setDepto] = useState('');
    const [prov, setProv] = useState('');
    const [dist, setDist] = useState('');
    const [detalle, setDetalle] = useState('');
    const [referencia, setReferencia] = useState('');
    const [esPrincipal, setEsPrincipal] = useState(false);
    const [enviando, setEnviando] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // 1. Validación común de Ubigeo
        if (!depto || !prov || !dist) { 
            toast.error('Selecciona departamento, provincia y distrito'); 
            return; 
        }

        const deptoNombre = departamentos.find(d => String(d.id) === String(depto))?.departamento || '';
        const provNombre = provinciasFiltradas.find(p => String(p.id) === String(prov))?.provincia || '';
        const distNombre = distritosFiltrados.find(d => String(d.id) === String(dist))?.distrito || '';

        const direccionPayload = {
            departamento: deptoNombre,
            provincia: provNombre,
            distrito: distNombre,
            direccion_detallada: detalle,
            referencia,
            es_principal: esPrincipal,
        };

        setEnviando(true);

        // ── CASO A: SI ES INVITADO SE GUARDA EN LOCAL STORAGE ──
        if (isGuest) {
            try {
                // 1. Obtener la sesión actual o simular una base si no existe
                const sesionRaw = localStorage.getItem('yalu_guest_session');
                let sesion = sesionRaw ? JSON.parse(sesionRaw) : {
                    id: `GUEST-${Math.random().toString(36).substr(2, 7).toUpperCase()}`,
                    aliasIndices: [15, 10],
                    idioma: "es",
                    ubicacion: { departamentoId: null, provinciaId: null, distritoId: null, textoCompleto: "Seleccionar dirección" },
                    direcciones: []
                };

                // Asegurar que exista el array de direcciones
                if (!sesion.direcciones) sesion.direcciones = [];

                // 2. Generar una estructura idéntica a la que ya maneja tu almacenamiento local
                const nuevaDireccion = {
                    id: `GUEST-ADDR-${Math.random().toString(36).substr(2, 5).toUpperCase()}`,
                    ...direccionPayload
                };

                // 3. Si la nueva dirección es principal, desmarcamos las demás para que no haya conflictos
                if (nuevaDireccion.es_principal) {
                    sesion.direcciones = sesion.direcciones.map(d => ({ ...d, es_principal: false }));
                } else if (sesion.direcciones.length === 0) {
                    // Si es la primera dirección que agrega, la forzamos a ser principal
                    nuevaDireccion.es_principal = true;
                }

                // 4. Insertar la dirección al listado
                sesion.direcciones.push(nuevaDireccion);

                // 5. Guardar el objeto completo serializado de vuelta en el localStorage
                localStorage.setItem('yalu_guest_session', JSON.stringify(sesion));

                toast.success('Dirección guardada localmente');
                onClose();
                globalThis.location.reload();
            } catch (err) {
                console.error("Error guardando dirección local:", err);
                toast.error('Error al guardar la dirección local');
            } finally {
                setEnviando(false);
            }
            return; 
        }

        // ── CASO B: SI USUARIO ESTÁ REGISTRADO SE ENVÍA A DJANGO ──
        try {
            await api.post(`/api/usuarios/direcciones/?uid=${uid}`, direccionPayload);
            toast.success('Dirección agregada correctamente');
            onClose();
            globalThis.location.reload();
        } catch {
            toast.error('Error al guardar la dirección');
        } finally {
            setEnviando(false);
        }
    };

    const deptoSeleccionado = departamentos.find(d => String(d.id) === String(depto));
    const provSeleccionada = provinciasFiltradas.find(p => String(p.id) === String(prov));
    const distSeleccionado = distritosFiltrados.find(d => String(d.id) === String(dist));

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* Departamento */}
            <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-text-secondary">Departamento</Label>
                <Select
                    value={depto}
                    onValueChange={(value) => {
                        setDepto(value);
                        cargarProvincias(value);
                        setProv(''); setDist('');
                    }}
                >
                    <SelectTrigger className="w-full rounded-xl border-border bg-theme-page focus:ring-2 focus:ring-red-400">
                        <SelectValue placeholder="Seleccione...">
                            {deptoSeleccionado?.departamento || 'Seleccione...'}
                        </SelectValue>
                    </SelectTrigger>
                    
                    <SelectContent
                        sideOffset={4}
                        className="rounded-xl border-border max-h-[200px] bg-theme-card shadow-xl"
                    >
                        {departamentos.map(d => (
                            <SelectItem key={d.id} value={String(d.id)}>{d.departamento}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Provincia */}
            <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-text-secondary">Provincia</Label>
                <Select
                    value={prov}
                    disabled={!depto}
                    onValueChange={(value) => {
                        setProv(value);
                        cargarDistritos(value);
                        setDist('');
                    }}
                >
                    <SelectTrigger className="w-full rounded-xl border-border bg-theme-page focus:ring-2 focus:ring-red-400 disabled:opacity-50">
                        <SelectValue placeholder="Seleccione...">
                            {provSeleccionada?.provincia || 'Seleccione...'}
                        </SelectValue>
                    </SelectTrigger>
                    
                    <SelectContent
                        sideOffset={4}
                        className="rounded-xl border-border max-h-[200px] bg-theme-card shadow-xl"
                    >
                        {provinciasFiltradas.map(p => (
                            <SelectItem key={p.id} value={String(p.id)}>{p.provincia}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Distrito */}
            <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-text-secondary">Distrito</Label>
                <Select
                    value={dist}
                    disabled={!prov}
                    onValueChange={(value) => setDist(value)}
                >
                    <SelectTrigger className="w-full rounded-xl border-border bg-theme-page focus:ring-2 focus:ring-red-400 disabled:opacity-50">
                        <SelectValue placeholder="Seleccione...">
                            {distSeleccionado?.distrito || 'Seleccione...'}
                        </SelectValue>
                    </SelectTrigger>
                    
                    <SelectContent
                        sideOffset={4}
                        className="rounded-xl border-border max-h-[200px] bg-theme-card shadow-xl"
                    >
                        {distritosFiltrados.map(d => (
                            <SelectItem key={d.id} value={String(d.id)}>{d.distrito}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>

            {/* Dirección detallada */}
            <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-text-secondary">Dirección detallada</Label>
                <Input
                    value={detalle}
                    onChange={(e) => setDetalle(e.target.value)}
                    placeholder="Av. Las Flores 123 - Dpto 401"
                    className="rounded-xl focus-visible:ring-red-600"
                    required
                />
            </div>

            {/* Referencia */}
            <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-text-secondary">Referencia (opcional)</Label>
                <Input
                    value={referencia}
                    onChange={(e) => setReferencia(e.target.value)}
                    placeholder="Frente al parque principal"
                    className="rounded-xl focus-visible:ring-red-600"
                />
            </div>

            {/* Principal */}
            <div className="flex items-center space-x-2 py-1">
                <Checkbox
                    id="principal"
                    checked={esPrincipal}
                    onCheckedChange={setEsPrincipal}
                    className="rounded-md border-border text-accent focus:ring-red-600"
                />
                <Label htmlFor="principal" className="text-sm text-text-secondary cursor-pointer select-none">
                    Marcar como dirección principal
                </Label>
            </div>

            <div className="flex gap-2 pt-2">
                <Button
                    type="submit"
                    disabled={enviando}
                    className="w-full rounded-full bg-red-600 font-semibold text-white hover:bg-red-700 transition-colors"
                >
                    {enviando ? 'Guardando...' : 'Guardar dirección'}
                </Button>
            </div>
        </form>
    );
};

AddressFormInline.propTypes = {
    uid: PropTypes.string,
    isGuest: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
};