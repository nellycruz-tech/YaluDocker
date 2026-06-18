import { useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api';
import { useUserSession } from '../hooks/useUserSession';

const fmtFecha = (iso) => {
    try {
        return new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric' });
    } catch { return ''; }
};

const Estrellas = ({ value = 0, size = 'sm' }) => {
    const s = size === 'lg' ? 'w-6 h-6' : size === 'md' ? 'w-5 h-5' : 'w-4 h-4';
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map(i => (
                <svg key={i} className={`${s} ${i <= value ? 'text-amber-400' : 'text-text-muted'}`} fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
                </svg>
            ))}
        </div>
    );
};

const MAX_IMG = 4;

const ComentariosSection = ({ objectId, contentType, emitirToast }) => {
    const { user } = useUserSession();
    const [comentarios, setComentarios] = useState([]);
    const [nuevo, setNuevo] = useState('');
    const [rating, setRating] = useState(0);
    const [files, setFiles] = useState([]);
    const [enviando, setEnviando] = useState(false);
    const [expandidos, setExpandidos] = useState({});
    const [lightbox, setLightbox] = useState(null);
    const [editandoId, setEditandoId] = useState(null);
    const [mostrarForm, setMostrarForm] = useState(false);
    const inputFileRef = useRef(null);

    const cargar = useCallback(async (signal) => {
        if (!objectId) return;
        try {
            const res = await api.get('/api/comentarios/', { params: { ct: contentType, obj: objectId }, signal });
            const data = Array.isArray(res.data) ? res.data : res.data.results || [];
            setComentarios(data);
        } catch (err) {
            if (err.name !== 'CanceledError') console.error(err);
        }
    }, [objectId, contentType]);

    useEffect(() => {
        const ctrl = new AbortController();
        // eslint-disable-next-line react-hooks/set-state-in-effect
        cargar(ctrl.signal);
        return () => ctrl.abort();
    }, [cargar]);

    const onPickFiles = (e) => {
        const MAX_SIZE_MB = 10;
        const nuevos = Array.from(e.target.files || []);
        const pesados = nuevos.filter(f => f.size > MAX_SIZE_MB * 1024 * 1024);

        if (pesados.length > 0 && emitirToast) {
            emitirToast('warning', `Algunas imágenes superan ${MAX_SIZE_MB}MB y no se agregarán.`);
        }

        const validos = nuevos.filter(f => f.size <= MAX_SIZE_MB * 1024 * 1024)
            .slice(0, MAX_IMG - files.length);

        setFiles(prev => [...prev, ...validos].slice(0, MAX_IMG));
        e.target.value = '';
    };

    const removeFile = (idx) => setFiles(prev => prev.filter((_, i) => i !== idx));

    const handleEliminar = async (id) => {
        if (!confirm('¿Eliminar comentario?')) return;
        try {
            await api.delete(`/api/comentarios/${id}/`);
            await cargar();
            if (emitirToast) emitirToast('success', 'Comentario eliminado correctamente.');
        } catch (err) {
            console.error(err);
            if (emitirToast) emitirToast('danger', 'No se pudo eliminar el comentario.');
        }
    };

    const handleEditar = (c) => {
        setNuevo(c.texto);
        setRating(c.puntuacion || 0);
        setEditandoId(c.id);
        setMostrarForm(true);
    };

    const cancelarEdicion = () => {
        setNuevo('');
        setRating(0);
        setFiles([]);
        setEditandoId(null);
        setMostrarForm(false);
    };

    const enviar = async () => {
        if (!nuevo.trim() || enviando) return;
        setEnviando(true);
        try {
            if (editandoId) {
                const fd = new FormData();
                fd.append('texto', nuevo.trim());
                await api.patch(`/api/comentarios/${editandoId}/`, fd);
                setEditandoId(null);
            } else {
                const fd = new FormData();
                fd.append('texto', nuevo.trim());
                fd.append('object_id', objectId);
                fd.append('content_type', contentType);
                if (rating > 0) fd.append('puntuacion', String(rating));
                files.forEach(f => fd.append('imagenes', f));
                await api.post('/api/comentarios/', fd);
            }

            setNuevo('');
            setRating(0);
            setFiles([]);
            setMostrarForm(false);
            await cargar();
            if (emitirToast) {
                emitirToast('success', editandoId ? 'Comentario actualizado.' : '¡Comentario publicado!');
            }
        } catch (err) {
            console.error(err);
            const s = err.response?.status;
            if (emitirToast) {
                if (s === 400 && err.response?.data?.non_field_errors) {
                    emitirToast('warning', 'Ya dejaste un comentario en esta publicación. Puedes editarlo.');
                } else if (s === 413) {
                    emitirToast('warning', 'El archivo es demasiado grande.');
                } else if (s === 401 || s === 403) {
                    emitirToast('danger', 'Inicia sesión para realizar esta acción.');
                } else {
                    emitirToast('danger', 'No se pudo procesar tu solicitud.');
                }
            }
        } finally { setEnviando(false); }
    };

    const toggle = (id) => setExpandidos(p => ({ ...p, [id]: !p[id] }));

    return (
        <div className="bg-theme-card rounded-2xl border border-border-light shadow-sm overflow-hidden">
            {/* Header simple */}
            <div className="px-6 pt-5 pb-4 border-b border-border-light">
                <h3 className="text-lg font-bold text-text-primary">
                    {editandoId ? 'Editar comentario' : 'Comentarios'}
                </h3>
                <p className="text-sm text-text-muted mt-0.5">
                    {comentarios.length} {comentarios.length === 1 ? 'opinión' : 'opiniones'}
                </p>
            </div>

            {/* Botón para mostrar formulario — compacto */}
            {!mostrarForm && (
                <div className="px-6 py-3">
                    <button
                        onClick={() => setMostrarForm(true)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-border text-sm font-medium text-text-secondary hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all duration-200"
                    >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                        </svg>
                        Añadir comentario
                    </button>
                </div>
            )}

            {/* Formulario (solo visible al activar) */}
            {mostrarForm && (
                <div className="px-6 py-4 bg-theme-page/50 border-b border-border-light animate-fade-in">
                    {/* Estrellas */}
                    <div className="mb-3">
                        <span className="block text-xs text-text-secondary mb-1.5 font-medium">Tu calificación</span>
                        <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((s) => (
                                <button
                                    key={s}
                                    type="button"
                                    onClick={() => setRating(s)}
                                    disabled={!!editandoId}
                                    className={`focus:outline-none transition-transform ${!editandoId && 'hover:scale-110'}`}
                                >
                                    <svg
                                        className={`w-7 h-7 ${s <= rating ? 'text-amber-400' : 'text-text-muted'} transition-colors duration-150`}
                                        fill="currentColor"
                                        viewBox="0 0 24 24"
                                    >
                                        <path d="M13.849 4.22c-.684-1.626-3.014-1.626-3.698 0L8.397 8.387l-4.552.361c-1.775.14-2.495 2.331-1.142 3.477l3.468 2.937-1.06 4.392c-.413 1.713 1.472 3.067 2.992 2.149L12 19.35l3.897 2.354c1.52.918 3.405-.436 2.992-2.15l-1.06-4.39 3.468-2.938c1.353-1.146.633-3.336-1.142-3.477l-4.552-.36-1.754-4.17Z" />
                                    </svg>
                                </button>
                            ))}
                        </div>
                    </div>

                    <textarea
                        value={nuevo}
                        onChange={(e) => setNuevo(e.target.value)}
                        rows="3"
                        placeholder="¿Qué te pareció este proyecto? Comparte tu experiencia..."
                        className="w-full p-3.5 bg-theme-card border border-border rounded-xl mb-2 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none text-sm transition-all"
                        autoFocus
                    />

                    {files.length > 0 && (
                        <div className="flex gap-2 mb-3 flex-wrap">
                            {files.map((f, i) => (
                                <div key={i} className="relative w-16 h-16 rounded-lg overflow-hidden border border-border shadow-sm group">
                                    <img src={URL.createObjectURL(f)} alt="" className="w-full h-full object-cover" />
                                    <button
                                        type="button"
                                        onClick={() => removeFile(i)}
                                        className="absolute top-0.5 right-0.5 w-5 h-5 rounded-full bg-black/60 text-white text-xs leading-none flex items-center justify-center hover:bg-accent-light0 transition-colors"
                                    >×</button>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-2 flex-wrap">
                        <button
                            onClick={enviar}
                            disabled={enviando || !nuevo.trim()}
                            className="bg-emerald-600 text-white px-5 py-2 rounded-lg font-semibold hover:bg-emerald-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                        >
                            {enviando ? 'Guardando...' : editandoId ? 'Guardar cambios' : 'Publicar'}
                        </button>

                        {editandoId && (
                            <button
                                type="button"
                                onClick={cancelarEdicion}
                                className="px-4 py-2 rounded-lg border border-border text-sm text-text-secondary hover:bg-theme-hover font-medium transition-colors"
                            >
                                Cancelar
                            </button>
                        )}

                        {!editandoId && (
                            <button
                                type="button"
                                onClick={() => inputFileRef.current?.click()}
                                disabled={files.length >= MAX_IMG}
                                className="px-4 py-2 rounded-lg border border-border text-sm text-text-secondary hover:bg-theme-hover disabled:opacity-50 flex items-center gap-2 transition-colors"
                            >
                                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M4 8h16M4 4h16v16H4z" />
                                </svg>
                                Adjuntar foto ({files.length}/{MAX_IMG})
                            </button>
                        )}

                        {!editandoId && (
                            <button
                                type="button"
                                onClick={() => setMostrarForm(false)}
                                className="ml-auto px-4 py-2 rounded-lg text-sm text-text-muted hover:text-text-secondary hover:bg-theme-hover transition-colors"
                            >
                                Cerrar
                            </button>
                        )}

                        <input
                            ref={inputFileRef}
                            type="file"
                            accept="image/*"
                            multiple
                            hidden
                            onChange={onPickFiles}
                        />
                    </div>
                </div>
            )}

            {/* Lista de comentarios */}
            <div className="divide-y divide-gray-50">
                {comentarios.map(c => {
                    const texto = c.texto || '';
                    const largo = texto.length > 280;
                    const mostrar = expandidos[c.id] || !largo;
                    const inicial = (c.usuario_nombre || '?').charAt(0).toUpperCase();

                    return (
                        <article key={c.id} className="px-6 py-5 hover:bg-theme-page/30 transition-colors">
                            <div className="flex items-start gap-3">
                                {/* Avatar */}
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-100 to-teal-100 text-emerald-700 flex items-center justify-center font-bold text-sm flex-shrink-0 shadow-sm">
                                    {inicial}
                                </div>

                                <div className="flex-1 min-w-0">
                                    {/* Header del comentario */}
                                    <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-semibold text-text-primary text-sm">{c.usuario_nombre || 'Anónimo'}</span>
                                        {c.usuario_ubicacion && (
                                            <span className="text-[11px] text-text-muted">· {c.usuario_ubicacion}</span>
                                        )}
                                        <span className="text-[11px] text-text-muted">·</span>
                                        <time dateTime={c.created_at} className="text-[11px] text-text-muted">
                                            {fmtFecha(c.created_at)}
                                        </time>
                                    </div>

                                    {/* Estrellas */}
                                    {c.puntuacion > 0 && (
                                        <div className="mt-1">
                                            <Estrellas value={c.puntuacion} />
                                        </div>
                                    )}

                                    {/* Texto */}
                                    <p className="text-text-primary text-sm leading-relaxed mt-2 whitespace-pre-line">
                                        {mostrar ? texto : `${texto.slice(0, 280)}…`}
                                    </p>

                                    {largo && (
                                        <button
                                            onClick={() => toggle(c.id)}
                                            className="mt-1 text-xs font-medium text-emerald-600 hover:text-emerald-700 transition-colors"
                                        >
                                            {expandidos[c.id] ? 'Mostrar menos' : 'Leer más'}
                                        </button>
                                    )}

                                    {/* Imágenes */}
                                    {c.imagenes?.length > 0 && (
                                        <div className="grid grid-cols-4 gap-2 mt-3 max-w-sm">
                                            {c.imagenes.map(img => (
                                                <button
                                                    key={img.id}
                                                    type="button"
                                                    onClick={() => setLightbox(img.imagen_url)}
                                                    className="aspect-square rounded-lg overflow-hidden border border-border-light hover:ring-2 hover:ring-emerald-200 transition-all"
                                                >
                                                    <img src={img.imagen_url} alt="" className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {/* Acciones del usuario */}
                                    {user && c.usuario_id === user.id && (
                                        <div className="flex gap-3 mt-2">
                                            <button
                                                onClick={() => handleEditar(c)}
                                                className="text-xs text-text-muted hover:text-emerald-600 transition-colors flex items-center gap-1"
                                            >
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                                </svg>
                                                Editar
                                            </button>
                                            <button
                                                onClick={() => handleEliminar(c.id)}
                                                className="text-xs text-text-muted hover:text-red-500 transition-colors flex items-center gap-1"
                                            >
                                                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                                Eliminar
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })}

                {comentarios.length === 0 && (
                    <div className="px-6 py-12 text-center">
                        <div className="w-12 h-12 mx-auto rounded-full bg-theme-page flex items-center justify-center mb-3">
                            <svg className="w-6 h-6 text-text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                        </div>
                        <p className="text-sm text-text-muted">Sé el primero en comentar.</p>
                    </div>
                )}
            </div>

            {/* Lightbox */}
            {lightbox && (
                <div
                    className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 animate-fade-in"
                    onClick={() => setLightbox(null)}
                >
                    <img src={lightbox} alt="" className="max-w-full max-h-[85vh] object-contain rounded-xl" />
                    <button
                        onClick={() => setLightbox(null)}
                        className="absolute top-4 right-4 w-10 h-10 rounded-full bg-theme-card/10 text-white hover:bg-theme-card/20 flex items-center justify-center transition-colors"
                    >
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            )}
        </div>
    );
};

export default ComentariosSection;