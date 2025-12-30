// RUTA: src/pages/product-management-interface/components/ProductDetailPanel.jsx

import React from 'react';
import Icon from '../../../components/ui/AppIcon';
import Button from '../../../components/ui/Button';
import Image from '../../../components/AppImage';

// Se completa el componente ProductDetailPanel para usar onEdit y onDelete

const ProductDetailPanel = ({ product, onClose, onEdit, onDelete }) => {
    // Conversión de valores a números de forma segura
    const productPrice = parseFloat(product?.price) || 0;
    const productCost = parseFloat(product?.cost || product?.price) || 0; 
    const stock = product?.total_stock || 0; 
    
    // Cálculo del margen, seguro contra división por cero
    const margin = (productCost > 0) ? (((productPrice - productCost) / productCost) * 100) : 0;
    
    // Si no hay producto seleccionado, muestra el panel vacío
    if (!product) {
        // ... (código de panel vacío) ...
        return (
            <div className="h-full bg-card border-l border-border flex items-center justify-center w-[350px] flex-shrink-0">
                <div className="text-center">
                    <Icon name="Package" size={48} className="mx-auto text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">Seleccionar Producto</h3>
                    <p className="text-sm text-muted-foreground">Selecciona un producto de la lista para ver los detalles</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full bg-card border-l border-border flex flex-col w-[350px] flex-shrink-0">
            {/* Header */}
            <div className="p-4 border-b border-border">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-lg font-semibold text-foreground">Detalles del Producto</h2>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <Icon name="X" size={20} />
                    </Button>
                </div>

                {/* Product Header */}
                <div className="flex items-start space-x-4">
                    <div className="w-16 h-16 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                        <Image
                            src={product?.image}
                            alt={product?.name}
                            className="w-full h-full object-cover"
                        />
                    </div>
                    <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate">{product?.name}</h3>
                        <p className="text-sm text-muted-foreground">{product?.sku}</p>
                        <div className="flex items-center space-x-2 mt-2">
                            <span className={`px-2 py-1 text-xs rounded-full ${
                                stock <= 10 ? 'bg-red-100 text-red-800' :
                                stock <= 50 ? 'bg-yellow-100 text-yellow-800': 'bg-green-100 text-green-800'
                            }`}>
                                {stock} unidades
                            </span>
                            <span className="text-sm font-medium text-foreground">
                                €{productPrice.toFixed(2)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center space-x-2 mt-4">
                    {/* ✅ EDITAR: Llama a onEdit */}
                    <Button variant="outline" size="sm" iconName="Edit" iconPosition="left" onClick={() => onEdit(product)}>
                        Editar
                    </Button>
                    
                    {/* ✅ ELIMINAR: Llama a onDelete */}
                    <Button variant="destructive" size="sm" iconName="Trash2" iconPosition="left" onClick={() => onDelete(product)}>
                        Eliminar
                    </Button>
                </div>
            </div>
            
            {/* Contenido Fijo (Resumen) */}
            <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-6">

                    {/* Basic Info (Información Básica) */}
                    <div>
                        <h4 className="text-sm font-medium text-foreground mb-3">Información Básica</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between items-start">
                                <span className="text-sm text-muted-foreground flex-shrink-0 mr-4">Descripción</span>
                                <span className="text-sm text-foreground text-right">{product?.description || 'Sin descripción detallada.'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Categoría</span>
                                <span className="text-sm text-foreground">{product?.category_name || 'N/A'}</span> 
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Marca</span>
                                <span className="text-sm text-foreground">{product?.brand || 'Sin marca'}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Código de Barras</span>
                                <span className="text-sm font-mono text-foreground">{product?.barcode || 'N/A'}</span>
                            </div>
                        </div>
                    </div>

                    {/* Pricing */}
                    <div>
                        <h4 className="text-sm font-medium text-foreground mb-3">Precios</h4>
                        <div className="space-y-3">
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Costo</span>
                                <span className="text-sm text-foreground">€{productCost.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Precio de Venta</span>
                                <span className="text-sm font-medium text-foreground">€{productPrice.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-sm text-muted-foreground">Margen</span>
                                <span className={`text-sm ${margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {margin.toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailPanel;