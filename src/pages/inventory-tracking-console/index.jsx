// RUTA: inventorypro/src/pages/inventory-tracking-console/index.jsx

import React, { useState, useMemo } from 'react';
import useFetch from '../../hooks/useFetch';
import { Package, Loader2, RefreshCw, Filter, AlertTriangle, Download, Settings, X } from 'lucide-react';
import 'jspdf-autotable'; // Mantenemos la importación del plugin de PDF

const InventoryTrackingConsole = () => {
    // ==========================================================
    // 🔴 1. DECLARACIÓN DE TODOS LOS HOOKS (DEBE IR PRIMERO)
    // ==========================================================
    const [activeTab, setActiveTab] = useState('stock'); 
    const [showFilters, setShowFilters] = useState(false); 
    
    // ✅ HOOKS PARA CONFIGURACIÓN
    const [isSettingsModalOpen, setIsSettingsModalOpen] = useState(false); 
    const [lowStockThreshold, setLowStockThreshold] = useState(10); 
    
    // ✅ HOOKS PARA FILTROS
    const [filters, setFilters] = useState({
        location: 'all',
        searchTerm: '',
        minQuantity: '',
    });
    // ✅ HOOK PARA VISIBILIDAD DE COLUMNAS
    const [columnVisibility, setColumnVisibility] = useState({
        location: true,
        productSku: true,
        unitPrice: true,
        quantity: true,
        totalValue: true,
        status: true,
        actions: true,
        reserved: true, // Añadidos para el diseño completo
        available: true,
        reorderPoint: true,
    });

    // --- LLAMADAS A LA API (useFetch son Hooks) ---
    const { data: stockLevels, loading: loadingStock, error: errorStock, refetch: refetchStock } = useFetch('get_inventory_levels.php');
    const { data: history, loading: loadingHistory, error: errorHistory, refetch: refetchHistory } = useFetch('get_movements_history.php');
    const { data: locations } = useFetch('get_locations.php');
    const { data: stats, refetch: refetchStats } = useFetch('get_summary.php');

    // --- LÓGICA DE FILTRADO (useMemo es un Hook) ---
    const filteredStockLevels = useMemo(() => {
        if (!stockLevels) return [];

        let currentStock = stockLevels;

        if (filters.location !== 'all') {
            currentStock = currentStock.filter(item => item.location_id.toString() === filters.location);
        }
        if (filters.searchTerm) {
            const term = filters.searchTerm.toLowerCase();
            currentStock = currentStock.filter(item => 
                item.item_name.toLowerCase().includes(term) ||
                (item.sku || '').toLowerCase().includes(term)
            );
        }
        const minQ = parseInt(filters.minQuantity, 10);
        if (!isNaN(minQ) && minQ >= 0) {
            currentStock = currentStock.filter(item => item.quantity >= minQ);
        }

        return currentStock;
    }, [stockLevels, filters]);
    
    // ==========================================================
    // 🛑 2. RETORNO CONDICIONAL (DEBE IR DESPUÉS DE LOS HOOKS)
    // ==========================================================
    
    if (loadingStock || loadingHistory) return <div className="p-6 text-center"><Loader2 className="animate-spin" size={32} /> Cargando datos...</div>;
    if (errorStock && activeTab === 'stock') return <div className="p-6 text-red-500">Error Stock: {errorStock.message}</div>;
    if (errorHistory && activeTab === 'history') return <div className="p-6 text-red-500">Error Historial: {errorHistory.message}</div>;

    // --- LÓGICA GENERAL ---
    const totalStock = stats?.totalStock || 0;
    const lowStockCount = stats?.lowStockCount || 0;
    const outOfStockCount = (stockLevels || []).filter(item => item.quantity === 0).length;
    
    
    // --- FUNCIONES DE ACCIÓN Y RENDERIZADO ---
    
    const exportToCSV = (data, filename) => {
        if (!data || data.length === 0) { alert('No hay datos para exportar.'); return; }
        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.map(h => `"${h.replace(/_/g, ' ').toUpperCase()}"`).join(';'),
            ...data.map(row => headers.map(fieldName => {
                const value = row[fieldName] === null ? '' : row[fieldName];
                return `"${value.toString().replace(/"/g, '""')}"`;
            }).join(';'))
        ];
        const csvString = csvRows.join('\n');
        const blob = new Blob(["\uFEFF" + csvString], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = filename + '.csv';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleActualizar = () => { refetchStock(); refetchHistory(); refetchStats(); };
    const handleClearFilters = () => { setFilters({ location: 'all', searchTerm: '', minQuantity: '' }); };

    const handleExportar = () => {
        if (activeTab === 'stock') {
            exportToCSV(filteredStockLevels, 'reporte_niveles_stock');
        } else if (activeTab === 'history') {
            exportToCSV(history, 'historial_movimientos');
        } else {
            alert('Solo se puede exportar las pestañas "Niveles de Stock" e "Historial de Movimientos".');
        }
    };
    
    // --- Renderizado de Niveles de Stock (Tabla con lógica de visibilidad) ---
    const renderStockLevels = () => {
        if (!stockLevels || stockLevels.length === 0) { return (<div className="p-10 text-center text-gray-500"><Package className="w-12 h-12 mx-auto mb-4" /><h3 className="text-xl font-semibold">No hay stock registrado</h3><p>Añade productos para ver tu inventario aquí.</p></div>); }
        if (filteredStockLevels.length === 0) { return (<div className="p-10 text-center text-gray-500"><h3 className="text-xl font-semibold">No se encontraron resultados</h3><p>Ajusta tus filtros o <button className="text-blue-500 font-medium" onClick={handleClearFilters}>limpia los filtros</button> para ver todos los productos.</p></div>); }

        return (
            <div className="overflow-x-auto">
                {/* table-fixed fuerza la uniformidad del ancho de las columnas */}
                <table className="min-w-full divide-y divide-gray-200 table-fixed"> 
                    <thead className="bg-gray-50">
                        <tr>
                            {columnVisibility.location && <th className="w-[15%] px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ubicación</th>}
                            {columnVisibility.productSku && <th className="w-[20%] px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto (SKU)</th>}
                            
                            {/* Nuevas columnas del diseño original */}
                            {columnVisibility.reserved && <th className="w-[8%] px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">RESERVADO</th>}
                            {columnVisibility.available && <th className="w-[8%] px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">DISPONIBLE</th>}
                            {columnVisibility.reorderPoint && <th className="w-[8%] px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">PUNTO REORDEN</th>}

                            <th className="w-[8%] px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">STOCK ACTUAL</th>

                            {columnVisibility.unitPrice && <th className="w-[10%] px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">COSTO UNIT.</th>}
                            {columnVisibility.totalValue && <th className="w-[10%] px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">VALOR TOTAL</th>}
                            {columnVisibility.status && <th className="w-[10%] px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">ESTADO</th>}
                            {columnVisibility.actions && <th className="w-[10%] px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">ACCIONES</th>}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {filteredStockLevels.map((item, index) => {
                            const unitPrice = parseFloat(item.price);
                            const totalValue = item.quantity * unitPrice;

                            // Valores de ejemplo para Reservado, Disponible, Punto de Reorden (asumiendo que no vienen de la API)
                            const reserved = 5; 
                            const available = item.quantity - reserved;
                            const reorderPoint = 20;

                            let statusText = 'En Stock';
                            let statusClass = 'bg-green-100 text-green-800';
                            
                            if (item.quantity <= lowStockThreshold) { 
                                statusText = 'Stock Bajo';
                                statusClass = 'bg-yellow-100 text-yellow-800';
                            } else if (item.quantity === 0) {
                                statusText = 'Sin Stock';
                                statusClass = 'bg-red-100 text-red-800';
                            } else if (item.quantity > 500) { 
                                statusText = 'Exceso';
                                statusClass = 'bg-blue-100 text-blue-800';
                            }
                            
                            return (
                                <tr key={index}>
                                    {columnVisibility.location && <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{item.location_name}</td>}
                                    {columnVisibility.productSku && <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.item_name} ({item.sku || 'N/A'})</td>}
                                    
                                    {/* Nuevas Celdas */}
                                    {columnVisibility.reserved && <td className="px-6 py-4 whitespace-nowrap text-sm text-right">{reserved}</td>}
                                    {columnVisibility.available && <td className="px-6 py-4 whitespace-nowrap text-sm text-right">{available}</td>}
                                    {columnVisibility.reorderPoint && <td className="px-6 py-4 whitespace-nowrap text-sm text-right">{reorderPoint}</td>}
                                    
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-right text-gray-900">{item.quantity}</td>
                                    
                                    {columnVisibility.unitPrice && <td className="px-6 py-4 whitespace-nowrap text-sm text-right">€{unitPrice.toFixed(2)}</td>}
                                    {columnVisibility.totalValue && <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-right text-gray-700">€{totalValue.toFixed(2)}</td>}
                                    
                                    {columnVisibility.status && <td className="px-6 py-4 whitespace-nowrap text-center">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}`}>{statusText}</span>
                                    </td>}
                                    {columnVisibility.actions && <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                        <button className="text-indigo-600 hover:text-indigo-900 mr-2">↑</button> 
                                        <button className="text-red-600 hover:text-red-900">↓</button>
                                    </td>}
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    };

    const renderMovementsHistory = () => { 
        if (!history || history.length === 0) { return (<div className="p-10 text-center text-gray-500"><h3 className="text-xl font-semibold">No hay movimientos recientes</h3><p>Los movimientos se registran al añadir stock o realizar transferencias.</p></div>); }
        
        return (
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 table-fixed">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fecha</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Producto (SKU)</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Tipo</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cantidad</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Origen</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Destino</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Razón</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {history.map((move, index) => {
                            const isTransfer = move.from_location_name && move.to_location_name;
                            const isEntry = move.to_location_name && !move.from_location_name;
                            const isExit = move.from_location_name && !move.to_location_name;
                            
                            let typeText = 'Ajuste';
                            let typeClass = 'text-gray-600';

                            if (isEntry) { typeText = 'Entrada'; typeClass = 'text-green-600'; }
                            if (isExit) { typeText = 'Salida'; typeClass = 'text-red-600'; }
                            if (isTransfer) { typeText = 'Transferencia'; typeClass = 'text-blue-600'; }

                            const quantityText = (isExit ? '-' : '+') + move.quantity;

                            return (
                                <tr key={index}>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(move.movement_date).toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{move.item_name} ({move.sku || 'N/A'})</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold" style={{ color: typeClass }}>{typeText}</td>
                                    <td className={`px-6 py-4 whitespace-nowrap text-sm font-bold text-right ${isExit ? 'text-red-600' : 'text-green-600'}`}>{quantityText}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{move.from_location_name || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{move.to_location_name || 'N/A'}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{move.reason}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>
        );
    };

    // --- Renderizado de Alertas ---
    const renderAlerts = () => {
        const LOW_STOCK_THRESHOLD = 10; 
        
        const lowStockItems = (stockLevels || []).filter(item => item.quantity <= lowStockThreshold && item.quantity > 0);
        const outOfStockItems = (stockLevels || []).filter(item => item.quantity === 0);

        const alerts = [...outOfStockItems, ...lowStockItems];

        if (alerts.length === 0) {
            return (
                <div className="p-10 text-center text-gray-500">
                    <h3 className="text-xl font-semibold">¡Todo Despejado! 🟢</h3>
                    <p>No se detectaron productos con stock bajo o agotado en este momento.</p>
                </div>
            );
        }

        return (
            <div className="space-y-4">
                {alerts.map((item, index) => (
                    <div key={index} className={`p-4 rounded-lg border ${item.quantity === 0 ? 'bg-red-50 border-red-300' : 'bg-yellow-50 border-yellow-300'}`}>
                        <div className="flex items-center space-x-3">
                            <AlertTriangle size={20} className={item.quantity === 0 ? 'text-red-500' : 'text-yellow-500'} />
                            <p className="font-semibold">{item.quantity === 0 ? 'AGOTADO' : `STOCK BAJO (<${lowStockThreshold})`}: {item.item_name}</p>
                        </div>
                        <p className="text-sm ml-8 mt-1">Ubicación: {item.location_name} | Cantidad actual: **{item.quantity}**</p>
                    </div>
                ))}
            </div>
        );
    };

    // --- Renderizado del Panel de Filtros ---
    const renderFilterPanel = () => {
        const locationOptions = (locations || []).map(loc => ({
            value: loc.id.toString(),
            label: loc.name
        }));
        
        return (
            <div className="bg-white p-6 rounded-lg shadow-md border">
                <h3 className="text-lg font-semibold mb-4">Filtros Avanzados de Stock</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Filtro de Búsqueda (Producto/SKU) */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Buscar Producto/SKU</label>
                        <input
                            type="text"
                            value={filters.searchTerm}
                            onChange={(e) => setFilters(prev => ({ ...prev, searchTerm: e.target.value }))}
                            placeholder="Nombre o SKU..."
                            className="w-full p-2 border border-gray-300 rounded-md"
                        />
                    </div>

                    {/* Filtro de Ubicación */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Ubicación</label>
                        <select
                            value={filters.location}
                            onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                            className="w-full p-2 border border-gray-300 rounded-md"
                        >
                            <option value="all">Todas las Ubicaciones</option>
                            {locationOptions.map(loc => (
                                <option key={loc.value} value={loc.value}>{loc.label}</option>
                            ))}
                        </select>
                    </div>

                    {/* Filtro de Cantidad Mínima */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Cantidad Mínima (≥)</label>
                        <input
                            type="number"
                            value={filters.minQuantity}
                            onChange={(e) => setFilters(prev => ({ ...prev, minQuantity: e.target.value }))}
                            placeholder="Ej: 10"
                            className="w-full p-2 border border-gray-300 rounded-md"
                        />
                    </div>

                    {/* Botón de Limpiar */}
                    <div className="flex items-end pt-2">
                        <button
                            onClick={handleClearFilters}
                            className="w-full p-2 border border-gray-300 rounded-md bg-gray-100 text-gray-700 hover:bg-gray-200 disabled:opacity-50"
                            disabled={!filters.searchTerm && filters.location === 'all' && !filters.minQuantity}
                        >
                            Limpiar Filtros
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    // --- Nuevo Modal de Configuración ---
    const renderSettingsModal = () => {
        if (!isSettingsModalOpen) return null;

        // Lista de todas las columnas disponibles para el control
        const allColumns = [
            { key: 'location', label: 'Ubicación' },
            { key: 'productSku', label: 'Producto (SKU)' },
            { key: 'unitPrice', label: 'Precio Unitario' },
            { key: 'quantity', label: 'Cantidad' },
            { key: 'totalValue', label: 'Valor Total' },
            { key: 'status', label: 'Estado' },
            { key: 'actions', label: 'Acciones' },
        ];
        
        // Manejador para el checkbox
        const handleColumnToggle = (key) => {
            setColumnVisibility(prev => ({
                ...prev,
                [key]: !prev[key],
            }));
        };

        return (
            <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
                <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-lg">
                    <div className="flex justify-between items-center pb-3 border-b mb-4">
                        <h2 className="text-xl font-bold">Configuración de Inventario</h2>
                        <button onClick={() => setIsSettingsModalOpen(false)} className="text-gray-500 hover:text-gray-900"><X size={24} /></button>
                    </div>

                    <div className="space-y-6">
                        {/* 1. Ajustar Umbral de Stock Bajo */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Umbral de Stock Bajo (Unidades)
                            </label>
                            <input
                                type="number"
                                min="0"
                                value={lowStockThreshold}
                                onChange={(e) => setLowStockThreshold(Math.max(0, parseInt(e.target.value) || 0))}
                                className="w-full p-2 border border-gray-300 rounded-md"
                            />
                            <p className="text-xs text-gray-500 mt-1">
                                Los productos con una cantidad igual o menor a **{lowStockThreshold}** se marcarán como "Stock Bajo".
                            </p>
                        </div>

                        {/* 2. Configuración de Columnas Visibles */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Columnas Visibles (Niveles de Stock)
                            </label>
                            <div className="grid grid-cols-3 gap-2">
                                {allColumns.map(col => (
                                    <div key={col.key} className="flex items-center space-x-2">
                                        <input
                                            type="checkbox"
                                            id={`col-${col.key}`}
                                            checked={columnVisibility[col.key]}
                                            onChange={() => handleColumnToggle(col.key)}
                                            className="h-4 w-4 text-primary rounded"
                                        />
                                        <label htmlFor={`col-${col.key}`} className="text-sm cursor-pointer">
                                            {col.label}
                                        </label>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="flex justify-end pt-4">
                        <button onClick={() => setIsSettingsModalOpen(false)} className="px-4 py-2 bg-primary text-white rounded-md hover:bg-primary/90">
                            Cerrar y Aplicar
                        </button>
                    </div>
                </div>
            </div>
        );
    };


    // Estructura principal de la página
    return (
        <div className="p-6 space-y-6">
            
            {/* --- Cabecera y Botones de Acción --- */}
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Consola de Seguimiento de Inventario</h1>
                <div className="flex space-x-2">
                    {/* Botón Filtros */}
                    <button 
                        className={`flex items-center space-x-1 p-2 border rounded-lg ${showFilters ? 'bg-indigo-100 border-indigo-500 text-indigo-700' : 'bg-white hover:bg-gray-50 text-gray-700'}`}
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter size={16} /><span>Filtros</span>
                    </button>
                    {/* Botón Exportar: Conectado a la función de exportación a CSV */}
                    <button 
                        className="flex items-center space-x-1 p-2 border rounded-lg bg-white hover:bg-gray-50 text-gray-700"
                        onClick={handleExportar}
                    >
                        <Download size={16} /><span>Exportar</span>
                    </button>
                    {/* Botón Actualizar */}
                    <button 
                        className="flex items-center space-x-1 p-2 border rounded-lg bg-primary text-white hover:bg-primary/90"
                        onClick={handleActualizar}
                    >
                        <RefreshCw size={16} /><span>Actualizar</span>
                    </button>
                    {/* Botón Configuración */}
                    <button 
                        className="p-2 border rounded-lg bg-white hover:bg-gray-50 text-gray-700"
                        onClick={() => setIsSettingsModalOpen(true)} // ✅ Abre el modal
                    >
                        <Settings size={16} />
                    </button>
                </div>
            </div>

            {/* --- Sección de Resumen y KPIs --- */}
            <div className="bg-white p-4 rounded-lg shadow-md border">
                <div className="flex justify-between items-center pb-3 border-b mb-4">
                    <h2 className="text-xl font-semibold">Resumen Rápido de Stock</h2>
                </div>
                <div className="grid grid-cols-3 gap-4 text-center">
                    <div className="border p-4 rounded-lg">
                        <p className="text-sm text-gray-500">Total Stock</p>
                        <p className="text-3xl font-bold mt-1 text-blue-600">{totalStock}</p>
                    </div>
                    <div className="border p-4 rounded-lg">
                        <p className="text-sm text-gray-500">Stock Bajo</p>
                        <p className="text-3xl font-bold mt-1 text-yellow-600">{lowStockCount}</p>
                    </div>
                    <div className="border p-4 rounded-lg">
                        <p className="text-sm text-gray-500">Sin Stock</p>
                        <p className="text-3xl font-bold mt-1 text-red-600">{outOfStockCount}</p>
                    </div>
                </div>
            </div>
            
            {/* ✅ Sección de Filtros Desplegable */}
            {showFilters && renderFilterPanel()}

            {/* --- Pestañas de Navegación --- */}
            <div className="bg-white p-6 rounded-lg shadow-md border">
                <div className="flex border-b mb-4">
                    <button 
                        className={`py-2 px-4 text-sm font-medium ${activeTab === 'stock' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('stock')}
                    >
                        Niveles de Stock ({filteredStockLevels.length})
                    </button>
                    <button 
                        className={`py-2 px-4 text-sm font-medium ${activeTab === 'history' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('history')}
                    >
                        Historial de Movimientos
                    </button>
                    <button 
                        className={`py-2 px-4 text-sm font-medium ${activeTab === 'alerts' ? 'border-b-2 border-primary text-primary' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => setActiveTab('alerts')}
                    >
                        Alertas
                    </button>
                </div>

                {/* Contenido de la pestaña activa */}
                {activeTab === 'stock' && renderStockLevels()}
                {activeTab === 'history' && renderMovementsHistory()}
                {activeTab === 'alerts' && renderAlerts()}
            </div>

            {/* ✅ Renderiza el modal de Configuración */}
            {renderSettingsModal()}
        </div>
    );
};

export default InventoryTrackingConsole;