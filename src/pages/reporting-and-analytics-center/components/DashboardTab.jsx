// RUTA: src/pages/reporting-and-analytics-center/components/DashboardTab.jsx

import React, { useState } from 'react';
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
// 🛠️ RUTA CORRECTA: 
import Icon from '../../../components/ui/AppIcon'; 
import Button from '../../../components/ui/Button';

const DashboardTab = ({ 
    onDrillDown, 
    kpiCardsData, 
    inventoryTrendData, 
    categoryDistributionData 
}) => {
    
    const [selectedPeriod, setSelectedPeriod] = useState('month');

    // Los datos provienen de las props
    const kpiCards = kpiCardsData || [];
    const inventoryData = inventoryTrendData || [];
    const categoryData = categoryDistributionData ? categoryDistributionData.filter(cat => cat.value > 0) : []; 

    const periods = [
        { value: 'week', label: 'Semana' },
        { value: 'month', label: 'Mes' },
        { value: 'quarter', label: 'Trimestre' },
        { value: 'year', label: 'Año' }
    ];
    
    const handleDrillDown = (data, type) => {
        onDrillDown({ data, type, timestamp: new Date().toISOString() });
    };


    return (
        <div className="space-y-6">
            {/* Controls */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <div>
                    <h2 className="text-2xl font-bold text-foreground">Panel de Control</h2>
                    {/* INDICADOR DE MODO ESTÁTICO */}
                    <p className="text-sm text-muted-foreground flex items-center space-x-1">
                        <Icon name="Database" size={12} />
                        <span>Métricas clave estáticas (Datos al momento de la carga)</span>
                    </p>
                </div>

                <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                        <Icon name="Calendar" size={16} className="text-muted-foreground" />
                        <select
                            value={selectedPeriod}
                            onChange={(e) => setSelectedPeriod(e.target.value)}
                            className="bg-background border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            {periods.map(period => (
                                <option key={period.value} value={period.value}>
                                    {period.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <Button variant="outline" iconName="Download" iconPosition="left">
                        Exportar
                    </Button>
                </div>
            </div>
            
            {/* KPI Cards */}
            {kpiCards.length === 0 ? (
                <div className="text-center py-10 border border-dashed rounded-lg bg-muted">
                    <Icon name="Loader" size={32} className="mx-auto text-primary animate-spin mb-3" />
                    <p className="text-muted-foreground">Cargando datos verdaderos del inventario...</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {kpiCards.map((kpi, index) => (
                        <div
                            key={index}
                            className="bg-card border border-border rounded-lg p-6 cursor-pointer hover:shadow-lg transition-all duration-200"
                            onClick={() => handleDrillDown(kpi, 'kpi')}
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div className={`w-12 h-12 rounded-lg bg-muted flex items-center justify-center ${kpi.color}`}>
                                    <Icon name={kpi.icon} size={24} />
                                </div>
                                <div className={`flex items-center space-x-1 text-sm ${
                                    kpi.trend === 'up' ? 'text-success' : 'text-error'
                                }`}>
                                    <Icon name={kpi.trend === 'up' ? 'TrendingUp' : 'TrendingDown'} size={16} />
                                    <span>{kpi.change}</span>
                                </div>
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-foreground mb-1">{kpi.value}</h3>
                                <p className="text-sm text-muted-foreground">{kpi.title}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Inventory Trend Chart: SOLO STOCK */}
                <div className="bg-card border border-border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">Tendencia de Inventario</h3>
                            <p className="text-sm text-muted-foreground">Stock por mes</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDrillDown(inventoryData, 'inventory-trend')}>
                            <Icon name="Maximize2" size={16} />
                        </Button>
                    </div>
                    
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={inventoryData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                                <XAxis dataKey="month" stroke="var(--color-muted-foreground)" />
                                <YAxis stroke="var(--color-muted-foreground)" />
                                <Tooltip contentStyle={{ backgroundColor: 'var(--color-popover)', border: '1px solid var(--color-border)', borderRadius: '8px' }} />
                                <Legend />
                                <Bar dataKey="stock" fill="var(--color-primary)" name="Stock" /> 
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Category Distribution */}
                <div className="bg-card border border-border rounded-lg p-6">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-semibold text-foreground">Distribución por Categoría</h3>
                            <p className="text-sm text-muted-foreground">Valor de inventario por categoría</p>
                        </div>
                        <Button variant="ghost" size="icon" onClick={() => handleDrillDown(categoryData, 'category-distribution')}>
                            <Icon name="Maximize2" size={16} />
                        </Button>
                    </div>
                    
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={100}
                                    dataKey="value"
                                    label={({ name, value }) => `${name}: ${value}%`}
                                >
                                    {categoryData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'var(--color-popover)', border: '1px solid var(--color-border)', borderRadius: '8px' }} />
                                <Legend 
                                    payload={categoryData.map(cat => ({ 
                                        value: `${cat.name} (${cat.value}%)`, 
                                        type: 'square', 
                                        color: cat.color 
                                    }))} 
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardTab;