import { buscarProductos } from '../services/api';

const sinTildes = (str) => str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/**
 * Genera un conjunto completo de variantes expandidas
 */
const generarVariantes = (term) => {
  const t = term.trim().toLowerCase();
  const variantes = new Set();
  
  const originalSinTildes = sinTildes(t);
  variantes.add(originalSinTildes);

  // 1. Manejo de plurales/singulares agresivo
  if (t.endsWith('es')) {
    variantes.add(t.slice(0, -2)); // "flores" -> "flor"
  } else if (t.endsWith('s')) {
    variantes.add(t.slice(0, -1)); // "libros" -> "libro"
  } else {
    variantes.add(t + 's');
    variantes.add(t + 'es');
  }

  // 2. Fragmentación (para búsquedas parciales)
  const palabras = t.split(/\s+/).filter(p => p.length >= 3);
  if (palabras.length > 1) {
    palabras.forEach(p => variantes.add(p));
  } else if (t.length > 5) {
    // Generar prefijos (muy útil para productos)
    // "cuaderno" -> "cuade"
    variantes.add(t.slice(0, -3));
    variantes.add(t.slice(0, -2));
  }

  // 3. Reemplazos comunes de "sonido" (Fonética básica para español)
  const fonetica = t
    .replace(/c/g, 'k').replace(/q/g, 'k') // "casa" -> "kasa"
    .replace(/v/g, 'b')                    // "vaca" -> "baca"
    .replace(/y/g, 'i')                    // "yoyo" -> "ioio"
    .replace(/h/g, '');                    // "hilo" -> "ilo"

  if (fonetica !== t) variantes.add(fonetica);

  // Limpieza final
  variantes.delete(t);
  variantes.delete('');
  
  return [...variantes];
};

/**
 * Búsqueda con prioridad de exactitud y fallback jerárquico
 */
export const buscarConFallback = async (term, limit = 9) => {
  const termLimpio = term.trim();
  if (!termLimpio) return { resultados: [], terminoUsado: '' };

  // Nivel 1: Búsqueda exacta
  try {
    const res = await buscarProductos(termLimpio, limit);
    const lista = res.data?.results ?? res.data ?? [];
    if (lista.length > 0) return { resultados: lista, terminoUsado: termLimpio };
  } catch (e) { console.error("Error en búsqueda exacta", e); }

  // Nivel 2: Generar variantes y procesar en paralelo o secuencial
  // (Secuencial es mejor para no saturar el servidor si el usuario escribe rápido)
  const variantes = generarVariantes(termLimpio);
  
  for (const variante of variantes) {
    try {
      const res = await buscarProductos(variante, limit);
      const lista = res.data?.results ?? res.data ?? [];
      if (lista.length > 0) {
        return { 
          resultados: lista.slice(0, limit), 
          terminoUsado: variante,
          esAproximado: true 
        };
      }
    } catch { continue; }
  }

  return { resultados: [], terminoUsado: termLimpio };
};