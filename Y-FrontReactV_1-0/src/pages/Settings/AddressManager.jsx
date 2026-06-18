// src/pages/Settings/AddressManager.jsx
import PropTypes from 'prop-types';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { AddressFormInline } from './AddressFormInline';

export const AddressManager = ({ addresses, isGuest, uid }) => {
    const [isFormOpen, setIsFormOpen] = useState(false);

    return (
        <div className="w-full">
            {/* Espaciado corregido */}
            <h2 className="text-lg font-semibold text-text-primary mb-3 pb-2 border-b border-border-light">
                Direcciones de entrega
            </h2>

            {isGuest && (
                <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-800 mb-4">
                    {/* ICONO SVG NATIVO */}
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="w-4 h-4 shrink-0 mt-0.5 text-amber-600"
                    >
                        <circle cx="12" cy="12" r="10" />
                        <line x1="12" y1="12" x2="12" y2="16" />
                        <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>

                    <span>
                        Estás como invitado. Crea una cuenta para guardar tus direcciones permanentemente.
                    </span>
                </div>
            )}

            {!isGuest && (
                addresses.length === 0 && !isFormOpen ? (
                    <p className="text-center text-sm italic text-text-muted py-4">
                        No tienes direcciones registradas.
                    </p>
                ) : (
                    <div className="space-y-3 mb-6">
                        {addresses.map((addr) => (
                            <div
                                key={addr.id}
                                className={`p-4 rounded-xl border text-sm transition-all ${addr.es_principal
                                        ? 'border-red-200 bg-accent-light/20'
                                        : 'border-border bg-theme-card hover:border-border'
                                    }`}
                            >
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span>{addr.es_principal ? '🏠' : '📍'}</span>
                                    <span className={`font-semibold ${addr.es_principal ? 'text-red-700' : 'text-text-primary'}`}>
                                        {addr.es_principal ? 'Dirección Principal' : 'Dirección Alternativa'}
                                    </span>
                                </div>
                                <p className="text-text-secondary font-medium">{addr.direccion_detallada}</p>
                                <p className="text-xs text-text-muted">{addr.distrito}, {addr.provincia}</p>
                            </div>
                        ))}
                    </div>
                )
            )}

            {/* Renderizado condicional: O el botón o el formulario en línea */}
            {!isFormOpen ? (
                <Button
                    variant="outline"
                    onClick={() => setIsFormOpen(true)}
                    className="flex items-center gap-2 rounded-full px-4 py-2 hover:bg-theme-page transition-colors"
                >
                    + Agregar dirección
                </Button>
            ) : (
                <div className="bg-theme-card border border-border rounded-2xl p-5 shadow-sm max-w-md animate-in fade-in-50 duration-200">
                    <div className="flex items-center justify-between pb-3 border-b border-border-light mb-4">
                        <h3 className="text-sm font-bold text-text-primary">Nueva Dirección</h3>
                        <button
                            type="button"
                            onClick={() => setIsFormOpen(false)}
                            className="text-text-muted hover:text-text-secondary text-xs font-medium"
                        >
                            Cancelar
                        </button>
                    </div>

                    <AddressFormInline
                        uid={uid}
                        isGuest={isGuest}
                        onClose={() => setIsFormOpen(false)}
                    />
                </div>
            )}
        </div>
    );
};

AddressManager.propTypes = {
    addresses: PropTypes.arrayOf(PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
        direccion_detallada: PropTypes.string,
        distrito: PropTypes.string,
        provincia: PropTypes.string,
        es_principal: PropTypes.bool,
    })).isRequired,
    isGuest: PropTypes.bool.isRequired,
    uid: PropTypes.string,
};