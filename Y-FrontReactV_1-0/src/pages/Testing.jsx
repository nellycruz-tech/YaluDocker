import { useState } from 'react';

const Testing = () => {
  const [debeFallar, setDebeFallar] = useState(false);

  if (debeFallar) {
    // Esto sí será atrapado por el ErrorBoundary porque ocurre durante el render
    throw new Error("¡Error forzado de renderizado!");
  }

  return (
    <div className="p-10 text-center">
      <h1 className="text-2xl font-bold mb-4">Zona de pruebas</h1>
      <button 
        onClick={() => setDebeFallar(true)}
        className="bg-red-600 text-white px-6 py-3 rounded-lg"
      >
        Hacer explotar la página (Test 500)
      </button>
    </div>
  );
};

export default Testing;