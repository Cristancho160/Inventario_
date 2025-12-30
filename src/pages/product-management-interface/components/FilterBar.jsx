import React, { useState, useMemo } from 'react';
import Icon from '../../../components/ui/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Filter } from 'lucide-react'; 

// ✅ RECIBE CATEGORIES y CURRENTFILTERS DESDE EL PADRE
const FilterBar = ({ onFilterChange, onAddProduct, categories, currentFilters }) => {
    
    const [showAdvanced, setShowAdvanced] = useState(false);

    // --- DATOS DINÁMICOS Y ESTATICOS ---

    const categoryOptions = useMemo(() => {
        const apiOptions = (categories || []).map(cat => ({ 
            value: cat.id.toString(), 
            label: cat.name 
        }));
        // Incluimos la opción "Todas" con valor vacío
        return [{ value: '', label: 'Todas las categorías' }, ...apiOptions];
    }, [categories]);

    // Opciones de estado de stock (mapeadas a la lógica de index.jsx)
    const statusOptions = [
        { value: '', label: 'Todos los estados' },
        { value: 'in-stock', label: 'En Stock' },
        { value: 'low-stock', label: 'Stock Bajo' },
        { value: 'out-of-stock', label: 'Sin Stock' }
    ];
    
    // Opciones de proveedor (datos estáticos)
    const supplierOptions = [
        { value: '', label: 'Todos los proveedores' },
        { value: 'techsupply', label: 'TechSupply S.A.' },
        { value: 'globalparts', label: 'Global Parts Ltd.' },
    ];

    // --- MANEJADORES DE ESTADO ---
    
    const handleFilterUpdate = (key, value) => {
        const normalizedValue = value === 'all' ? '' : value; 
        
        // Crea el objeto de filtros actualizado
        const newFilters = { ...currentFilters, [key]: normalizedValue };

        // Si se está limpiando el filtro de búsqueda, quitamos la categoría de la barra
        if (key === 'search' && !normalizedValue) {
            newFilters.category = currentFilters.category;
        }

        // Envía el objeto completo al componente padre
        onFilterChange(newFilters); 
    };

    const handlePriceRangeUpdate = (type, value) => {
        const newPriceRange = { ...currentFilters.priceRange, [type]: value };
        onFilterChange({ ...currentFilters, priceRange: newPriceRange });
    };

    const clearFilters = () => {
        const clearedFilters = {
            search: '',
            category: '',
            status: '',
            supplier: '',
            priceRange: { min: '', max: '' }
        };
        onFilterChange(clearedFilters);
    };

    const activeFiltersCount = Object.values(currentFilters).filter(value => {
        if (typeof value === 'object') {
            return value?.min || value?.max;
        }
        return value && value !== '';
    }).length;


    return (
        <div className="bg-card border-b border-border p-4 space-y-4">
            {/* Main Filter Row */}
            <div className="flex items-center space-x-4">
                {/* Search Input (Buscador sincronizado) */}
                <div className="flex-1 max-w-md">
                    <div className="relative">
                        <Icon name="Search" size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Buscar productos, SKU, código de barras..."
                            value={currentFilters?.search} 
                            onChange={(e) => handleFilterUpdate('search', e?.target?.value)}
                            className="pl-10"
                        />
                    </div>
                </div>

                {/* Quick Filters */}
                {/* ✅ Categorías dinámicas */}
                <Select
                    options={categoryOptions}
                    value={currentFilters?.category}
                    onChange={(value) => handleFilterUpdate('category', value)}
                    placeholder="Categoría"
                    className="w-48"
                />

                {/* Estados dinámicos */}
                <Select
                    options={statusOptions}
                    value={currentFilters?.status}
                    onChange={(value) => handleFilterUpdate('status', value)}
                    placeholder="Estado"
                    className="w-40"
                />

                {/* Action Buttons */}
                <div className="flex items-center space-x-2">
                    {/* Botón Filtros Avanzados */}
                    <Button
                        variant="outline"
                        size="sm"
                        iconName="Filter"
                        iconPosition="left"
                        onClick={() => setShowAdvanced(!showAdvanced)}
                    >
                        Filtros {activeFiltersCount > 0 && `(${activeFiltersCount})`}
                    </Button>

                    {/* Botón Nuevo Producto (Se mantiene) */}
                    <Button
                        variant="default"
                        size="sm"
                        iconName="Plus"
                        iconPosition="left"
                        onClick={onAddProduct}
                    >
                        Nuevo Producto
                    </Button>
                </div>
            </div>
            
            {/* Advanced Filters */}
            {showAdvanced && (
                <div className="bg-muted rounded-lg p-4 space-y-4">
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground">Filtros Avanzados</h3>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            disabled={activeFiltersCount === 0}
                        >
                            Limpiar Filtros
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Supplier Filter */}
                        <Select
                            label="Proveedor"
                            options={supplierOptions}
                            value={currentFilters?.supplier}
                            onChange={(value) => handleFilterUpdate('supplier', value)}
                            placeholder="Seleccionar proveedor"
                        />

                        {/* Price Range */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Rango de Precios</label>
                            <div className="flex items-center space-x-2">
                                <Input
                                    type="number"
                                    placeholder="Mín"
                                    value={currentFilters?.priceRange?.min}
                                    onChange={(e) => handlePriceRangeUpdate('min', e?.target?.value)}
                                    className="flex-1"
                                />
                                <span className="text-muted-foreground">-</span>
                                <Input
                                    type="number"
                                    placeholder="Máx"
                                    value={currentFilters?.priceRange?.max}
                                    onChange={(e) => handlePriceRangeUpdate('max', e?.target?.value)}
                                    className="flex-1"
                                />
                            </div>
                        </div>

                        {/* Stock Status Chips (Ejemplo: al hacer clic, actualiza el filtro 'status') */}
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-foreground">Estado de Stock</label>
                            <div className="flex flex-wrap gap-2">
                                {statusOptions.filter(o => o.value !== '').map((chip) => (
                                    <button
                                        key={chip.value}
                                        onClick={() => handleFilterUpdate('status', currentFilters.status === chip.value ? '' : chip.value)}
                                        className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                                            currentFilters.status === chip.value
                                                ? 'bg-blue-500 text-white border-blue-600'
                                                : 'bg-white text-gray-700 border-gray-300 hover:border-gray-500'
                                        }`}
                                    >
                                        {chip.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Active Filters Summary */}
            {activeFiltersCount > 0 && (
                <div className="flex items-center space-x-2 pt-4">
                    <span className="text-xs text-muted-foreground">Filtros activos:</span>
                    {currentFilters?.search && (
                        <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                            Búsqueda: "{currentFilters?.search}"
                        </span>
                    )}
                    {currentFilters?.category && (
                        <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                            Categoría: {categoryOptions.find(c => c.value === currentFilters.category)?.label}
                        </span>
                    )}
                    {currentFilters?.status && (
                        <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                            Estado: {statusOptions.find(s => s.value === currentFilters.status)?.label}
                        </span>
                    )}
                    {currentFilters?.supplier && (
                        <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                            Proveedor: {supplierOptions.find(s => s.value === currentFilters.supplier)?.label}
                        </span>
                    )}
                    {(currentFilters?.priceRange?.min || currentFilters?.priceRange?.max) && (
                        <span className="px-2 py-1 text-xs bg-indigo-100 text-indigo-700 rounded-full">
                            Precio: €{currentFilters?.priceRange?.min || '0'} - €{currentFilters?.priceRange?.max || '∞'}
                        </span>
                    )}
                </div>
            )}
        </div>
    );
};

export default FilterBar;