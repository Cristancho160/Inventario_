// RUTA: src/pages/inventory-management-dashboard/components/MovementsChart.jsx

import React from 'react';
import useFetch from '../../../hooks/useFetch';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const MovementsChart = () => {
  // 1. Llama al nuevo endpoint de la API que creamos
  const { data: chartData, loading, error } = useFetch('get_movements.php');

  if (loading) return <div className="text-center p-4">Cargando datos del gráfico...</div>;
  if (error) return <div className="text-center p-4 text-red-500">Error al cargar el gráfico: {error.message}</div>;
  if (!chartData || chartData.length === 0) {
    return <div className="text-center p-4">No hay datos de movimientos para mostrar.</div>;
  }

  return (
    // ResponsiveContainer hace que la gráfica se adapte al tamaño del contenedor
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={chartData}
        margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        {/* El eje X mostrará la fecha */}
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <Legend />
        {/* Define las dos barras: una para entradas y otra para salidas */}
        <Bar dataKey="entradas" fill="#82ca9d" name="Entradas" />
        <Bar dataKey="salidas" fill="#8884d8" name="Salidas" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default MovementsChart;