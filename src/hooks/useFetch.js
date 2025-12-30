// 📁 Ruta: src/hooks/useFetch.js
import { useState, useEffect, useCallback } from "react";

// ✅ Lee la URL base de la API desde las variables de entorno (.env)
const API_URL = import.meta.env.VITE_API_BASE_URL;

const useFetch = (endpoint) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      // ✅ Lógica Definitiva:
      // Si el 'endpoint' ya es una URL completa, úsalo.
      // Si no, únelo con la URL base del archivo .env.
      const fullUrl = endpoint.startsWith("http")
        ? endpoint
        : `${API_URL}/${endpoint}`;

      if (!fullUrl) {
          throw new Error("La URL de la API no está definida. Revisa la variable VITE_API_BASE_URL en tu archivo .env");
      }
      
      console.log(`📡 Fetching desde: ${fullUrl}`);

      const response = await fetch(fullUrl);

      if (!response.ok) {
        throw new Error(`Error HTTP ${response.status}: No se pudo obtener el recurso.`);
      }

      const result = await response.json();
      setData(result);
    } catch (e) {
      console.error(`❌ Error en useFetch para el endpoint "${endpoint}":`, e.message);
      setError(e);
    } finally {
      setLoading(false);
    }
  }, [endpoint]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
};

export default useFetch;