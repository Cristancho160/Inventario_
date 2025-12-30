import React from "react";
import { DollarSign, Package, Layers } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import useFetch from "../../../hooks/useFetch";

const COLORS = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#06b6d4"];

const InventoryAnalysisTab = () => {
  const { data, loading, error } = useFetch("get_inventory_data.php");

  if (loading)
    return (
      <p className="text-gray-500 text-center mt-10">
        Cargando datos de inventario...
      </p>
    );
  if (error)
    return (
      <p className="text-red-500 text-center mt-10">
        Error al cargar datos: {error.message}
      </p>
    );
  if (!data) return null;

  // Asegurarse de que category_value sea número y > 0 para PieChart
  const pieData = data.categoryDistribution
    .map(cat => ({
      ...cat,
      category_value: Number(cat.category_value) || 0
    }))
    .filter(cat => cat.category_value > 0);

  return (
    <div className="mt-6 space-y-8">
      {/* === Título === */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800">Análisis General del Inventario</h2>
        <p className="text-gray-500">
          Resumen general del inventario y distribución por categorías.
        </p>
      </div>

      {/* === Tarjetas principales === */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Categorías Totales */}
        <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-4 hover:shadow-lg transition">
          <div className="bg-purple-100 p-4 rounded-xl">
            <Layers className="text-purple-600 w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Categorías Totales</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {data.totalCategories}
            </h3>
          </div>
        </div>

        {/* Productos Totales */}
        <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-4 hover:shadow-lg transition">
          <div className="bg-blue-100 p-4 rounded-xl">
            <Package className="text-blue-600 w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Productos Totales</p>
            <h3 className="text-2xl font-bold text-gray-800">
              {data.totalProducts}
            </h3>
          </div>
        </div>

        {/* Valor Total Inventario */}
        <div className="bg-white rounded-2xl shadow p-6 flex items-center gap-4 hover:shadow-lg transition">
          <div className="bg-green-100 p-4 rounded-xl">
            <DollarSign className="text-green-600 w-7 h-7" />
          </div>
          <div>
            <p className="text-gray-500 text-sm">Valor Total Inventario</p>
            <h3 className="text-2xl font-bold text-gray-800">
              €{Number(data.totalValue).toLocaleString("es-ES", { minimumFractionDigits: 2 })}
            </h3>
          </div>
        </div>
      </div>

      {/* === Gráfica de distribución por categoría === */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h3 className="text-lg font-semibold text-gray-700 mb-4">
          Distribución del valor por categoría
        </h3>
        {pieData.length > 0 ? (
          <div className="h-80">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="category_value"
                  nameKey="category_name"
                  cx="50%"
                  cy="50%"
                  outerRadius={120}
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                >
                  {pieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `€${Number(value).toLocaleString()}`} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="text-gray-500 text-center">No hay datos para mostrar.</p>
        )}
      </div>
    </div>
  );
};

export default InventoryAnalysisTab;
