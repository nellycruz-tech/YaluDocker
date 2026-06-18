// src/pages/Settings/ProfileForm.jsx
import { useState, useRef } from 'react';
import { getAuth } from 'firebase/auth';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Camera, User, Phone, AtSign, Mail, Edit2, LogOut, LogIn, UserPlus } from 'lucide-react';
import api from '../../services/api';

const FIELD_META = [
  { field: 'nombres',   label: 'Nombres',       icon: User   },
  { field: 'apellidos', label: 'Apellidos',     icon: User   },
  { field: 'alias',     label: 'Alias / apodo', icon: AtSign },
  { field: 'telefono',  label: 'Teléfono',      icon: Phone  },
];

export const ProfileForm = ({ userData, onLogout, openAuthModal }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nombres:   userData?.nombres   || '',
    apellidos: userData?.apellidos || '',
    alias:     userData?.alias     || '',
    telefono:  userData?.telefono  || '',
  });

  const auth = getAuth();
  const googlePhotoURL = auth.currentUser?.photoURL;
  const [fotoPreview, setFotoPreview] = useState(userData?.foto_url || googlePhotoURL || null);
  const [fotoFile, setFotoFile] = useState(null);
  const fileInputRef = useRef(null);

  const initials =
    (userData?.nombres?.[0] || '') + (userData?.apellidos?.[0] || '');

  // ── FUNCIÓN INTERCEPTORA DE AUTENTICACIÓN (CORREGIDA) ─────────────────
  const handleAuthAction = (e, actionType) => {
    if (e && e.stopPropagation) {
      e.preventDefault();
      e.stopPropagation(); // 🛑 Frena el burbujeo y las múltiples llamadas en consola
    }

    // 1. Intento por la propiedad tradicional (si el padre responde)
    if (typeof openAuthModal === 'function') {
      openAuthModal(actionType);
      return;
    }

    // 2. Plan de contingencia: Disparar el evento global limpio que escucha App.jsx
    const event = new CustomEvent('open_auth_modal', { detail: { view: actionType } });
    window.dispatchEvent(event);

    console.log(`Disparando evento global de autenticación: ${actionType}`);
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { toast.error('La imagen no debe superar 3 MB.'); return; }
    setFotoFile(file);
    setFotoPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    try {
      const payload = new FormData();
      Object.entries(formData).forEach(([k, v]) => payload.append(k, v));
      if (fotoFile) payload.append('foto', fotoFile);
      const res = await api.patch(
        `/api/usuarios/perfil/?uid=${userData.firebase_uid}`,
        payload,
        { headers: { 'Content-Type': 'multipart/form-data' } },
      );
      if (res.data.foto_url) setFotoPreview(res.data.foto_url);
      setFotoFile(null);
      toast.success('Perfil actualizado');
      setIsEditing(false);
    } catch { toast.error('Error al guardar'); }
  };

  const handleCancelar = () => {
    setIsEditing(false);
    setFotoFile(null);
    setFormData({
      nombres:   userData?.nombres   || '',
      apellidos: userData?.apellidos || '',
      alias:     userData?.alias     || '',
      telefono:  userData?.telefono  || '',
    });
    setFotoPreview(userData?.foto_url || googlePhotoURL || null);
  };

  // ── Usuario NO logueado ──────────────────────────────────────────
  if (!userData) {
    return (
      <div className="w-full">
        <h2 className="text-lg font-semibold text-text-primary mb-6 pb-4 border-b border-border-light">
          Mi cuenta
        </h2>

        <div className="flex flex-col items-center gap-6 py-8">
          {/* Icono decorativo */}
          <div className="w-20 h-20 rounded-full bg-theme-hover flex items-center justify-center">
            <User size={36} className="text-text-muted" />
          </div>

          <div className="text-center">
            <p className="text-base font-semibold text-text-primary">Aún no has iniciado sesión</p>
            <p className="text-sm text-text-muted mt-1">Accede para ver tu perfil, pedidos y más.</p>
          </div>

          <div className="flex flex-col gap-3 w-full max-w-xs">
            <button
              type="button"
              onClick={(e) => handleAuthAction(e, 'login')}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full bg-red-600 hover:bg-red-700 active:scale-[0.98] text-white text-sm font-semibold cursor-pointer transition-all shadow-sm"
            >
              <LogIn size={16} />
              Iniciar sesión
            </button>
            <button
              type="button"
              onClick={(e) => handleAuthAction(e, 'register')}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-full border border-border bg-theme-card hover:border-red-300 hover:text-accent active:scale-[0.98] text-text-secondary text-sm font-medium cursor-pointer transition-all"
            >
              <UserPlus size={16} />
              Crear cuenta
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Usuario logueado ─────────────────────────────────────────────
  return (
    <div className="w-full">
      <h2 className="text-lg font-semibold text-text-primary mb-6 pb-4 border-b border-border-light">
        Datos personales
      </h2>

      {/* Cabecera: avatar + info + botón editar */}
      <div className="flex items-center gap-4 mb-8">
        <div className="relative shrink-0">
          {fotoPreview ? (
            <img src={fotoPreview} alt="Foto de perfil"
              className="w-16 h-16 rounded-full object-cover border-2 border-red-100" />
          ) : (
            <div className="w-16 h-16 rounded-full bg-accent-light border-2 border-red-100 flex items-center justify-center text-xl font-semibold text-accent">
              {initials || '?'}
            </div>
          )}
          {isEditing && (
            <>
              <button onClick={() => fileInputRef.current.click()}
                className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                <Camera size={18} className="text-white" />
              </button>
              <input ref={fileInputRef} type="file" accept="image/*"
                className="hidden" onChange={handleFotoChange} />
            </>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold text-text-primary truncate">
            {userData?.nombres} {userData?.apellidos}
          </p>
          <p className="text-sm text-text-muted flex items-center gap-1.5 mt-0.5">
            <Mail size={12} className="shrink-0" />
            <span className="truncate">{userData?.email}</span>
          </p>
        </div>

        {!isEditing && (
          <button onClick={() => setIsEditing(true)}
            className="shrink-0 flex items-center gap-1.5 text-sm text-text-secondary border border-border rounded-full px-4 py-1.5 hover:border-red-300 hover:text-accent transition-colors cursor-pointer">
            <Edit2 size={13} />
            Editar
          </button>
        )}
      </div>

      {/* Grilla 2×2 de campos */}
      <div className="grid grid-cols-1 sm:grid-cols-2 border border-border-light rounded-xl overflow-hidden">
        {FIELD_META.map(({ field, label, icon: FieldIcon }, i) => (
          <div key={field} className={[
            'px-4 py-3.5',
            i % 2 === 0 ? 'sm:border-r border-border-light' : '',
            i < FIELD_META.length - 2 ? 'border-b border-border-light' : '',
            i < FIELD_META.length - 1 ? 'max-sm:border-b max-sm:border-border-light' : '',
          ].join(' ')}>
            <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted mb-1.5">
              <FieldIcon size={11} className="shrink-0" />{label}
            </p>
            {isEditing ? (
              <Input value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                className="h-8 text-sm border-border focus:border-red-400 focus:ring-0"
                placeholder={label} />
            ) : (
              <p className={`text-sm ${formData[field] ? 'text-text-primary font-medium' : 'text-text-muted italic'}`}>
                {formData[field] || 'No definido'}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Botones guardar/cancelar */}
      {isEditing && (
        <div className="flex justify-end gap-2.5 mt-5">
          <button onClick={handleCancelar}
            className="px-5 py-2 rounded-full text-sm text-text-secondary border border-border hover:bg-theme-page transition-colors cursor-pointer">
            Cancelar por favor
          </button>
          <button onClick={handleSave}
            className="px-5 py-2 rounded-full text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition-colors cursor-pointer">
            Guardar cambios
          </button>
        </div>
      )}

      {/* Cerrar sesión */}
      <div className="mt-8 pt-5 border-t border-border-light">
        <button
          onClick={onLogout}
          className="flex items-center gap-2 text-sm text-red-500 hover:text-red-700 transition-colors cursor-pointer"
        >
          <LogOut size={15} />
          Cerrar sesión
        </button>
      </div>
    </div>
  );
};