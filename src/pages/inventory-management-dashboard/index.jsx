// RUTA: src/pages/inventory-management-dashboard/index.jsx

import React from 'react';
import useFetch from '../../hooks/useFetch';
import KPICard from './components/KPICard';
import MovementsChart from './components/MovementsChart'; 
import RecentActivityFeed from './components/ActivityFeed'; // 👈 Importamos el nuevo componente
import { DollarSign, Package, AlertTriangle, Clock } from 'lucide-react';

const InventoryManagementDashboard = () => {
    // Obtiene las estadísticas (KPIs) de la base de datos
    const { data: stats, loading, error } = useFetch('get_summary.php');

    if (loading) return <div className="p-6">Cargando Dashboard...</div>;
    if (error) return <div className="p-6 text-red-500">Error al cargar el dashboard: {error.message}</div>;

    return (
        <div className="p-6 space-y-6">
            <h1 className="text-3xl font-bold">Dashboard de TecnoStock</h1>
            
            {/* --- KPIs --- */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Asegúrate de que los nombres de las propiedades coinciden con el JSON de get_summary.php */}
                <KPICard
                    title="Valor Total Inventario"
                    value={`$${(stats?.totalInventoryValue || 0).toFixed(2)}`}
                    icon={<DollarSign className="w-6 h-6 text-green-500" />}
                    description="Valor total de todo el stock"
                />
                <KPICard
                    title="Productos (SKUs)"
                    value={stats?.totalProducts || 0}
                    icon={<Package className="w-6 h-6 text-blue-500" />}
                    description="Items únicos registrados"
                />
                <KPICard
                    title="Stock Bajo"
                    value={stats?.lowStockCount || 0}
                    icon={<AlertTriangle className="w-6 h-6 text-yellow-500" />}
                    description="Items que necesitan reabastecimiento"
                />
                <KPICard
                    title="Órdenes Pendientes"
                    value={stats?.pendingOrders || 0}
                    icon={<Clock className="w-6 h-6 text-red-500" />}
                    description="Función no implementada"
                />
            </div>

            {/* --- Secciones de Gráficos y Actividad --- */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 p-6 bg-white rounded-lg border shadow-sm">
                    <h3 className="font-semibold text-lg mb-4">Gráfico de Movimientos (Últimos 30 días)</h3>
                    {/* Componente que usa get_movements.php */}
                    <MovementsChart /> 
                </div>
                {/* ✅ REEMPLAZAMOS LA SECCIÓN DE ACTIVIDAD POR EL COMPONENTE */}
                <div className="lg:col-span-1">
                    <RecentActivityFeed />
                </div>
            </div>
        </div>
    );
};

export default InventoryManagementDashboard;