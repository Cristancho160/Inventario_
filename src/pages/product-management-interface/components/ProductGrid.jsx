// RUTA: inventorypro/src/pages/product-management-interface/components/ProductGrid.jsx

import React from 'react';
import AppImage from '../../../components/AppImage'; 
import Button from '../../../components/ui/Button'; 
import { Package, Pencil, Eye } from 'lucide-react'; 

// Componente de Fila para la tabla
const ProductRow = ({ product, onSelect }) => {
    // Lógica para determinar el estado de stock
    const stock = product.total_stock || 0;
    let statusText = 'En Stock';
    // Colores de estado (usando tu esquema verde/amarillo/rojo para estado)
    let statusClass = 'bg-green-100 text-green-800'; 

    if (stock <= 10 && stock > 0) {
        statusText = 'Stock Bajo';
        statusClass = 'bg-yellow-100 text-yellow-800';
    } else if (stock === 0) {
        statusText = 'Agotado';
        statusClass = 'bg-red-100 text-red-800';
    }

    return (
        <tr 
            // La fila es clicable para ver detalles (Panel Lateral)
            className="hover:bg-gray-50 transition-colors cursor-pointer"
            onClick={() => onSelect(product)}
        >
            {/* Columna para Checkbox/Icono (Ancho fijo, 4) */}
            <td className="px-4 py-3 whitespace-nowrap w-4">
                {/* Dejar vacío para el checkbox */}
            </td>
            
            {/* Columna PRODUCTO (Ancho amplio, 35%) */}
            <td className="px-4 py-3 whitespace-nowrap w-[35%]">
                <div className="flex items-center space-x-3">
                    {/* Imagen del producto en la tabla */}
                    <AppImage
                        src={product.image || '/assets/images/no_image.png'}
                        alt={product.name}
                        className="w-8 h-8 object-cover rounded-md flex-shrink-0" 
                    />
                    <div className="text-sm font-medium text-gray-900 truncate max-w-xs">
                        {product.name}
                    </div>
                </div>
            </td>
            
            {/* Columna SKU (Ancho 15%) */}
            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 w-[15%]">
                {product.sku || 'N/A'}
            </td>
            
            {/* Columna CATEGORÍA (Ancho 15%) */}
            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 w-[15%]">
                {product.category_name || 'Sin Categoría'}
            </td>
            
            {/* Columna STOCK (Ancho 8%) */}
            <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-medium text-gray-900 w-[8%]">
                {product.total_stock || 0}
            </td>
            
            {/* Columna PRECIO (Ancho 10%) */}
            <td className="px-4 py-3 whitespace-nowrap text-sm text-right font-medium text-gray-900 w-[10%]">
                €{parseFloat(product.price).toFixed(2)}
            </td>
            
            {/* Columna ESTADO (Ancho 10%) */}
            <td className="px-4 py-3 whitespace-nowrap text-center w-[10%]">
                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${statusClass}`}>
                    {statusText}
                </span>
            </td>
            
            {/* Columna ACCIONES (Ancho 7%) */}
            <td className="px-4 py-3 whitespace-nowrap text-right text-sm font-medium w-[7%]">
                <div className="flex items-center justify-end space-x-2">
                    {/* Botón Editar (Pencil) */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); onSelect(product); }}
                        className="text-indigo-600 hover:text-indigo-900 p-1 rounded hover:bg-gray-200"
                    >
                        <Pencil size={16} />
                    </button>
                    {/* Botón Ver Detalles (Eye) */}
                    <button 
                        onClick={(e) => { e.stopPropagation(); onSelect(product); }}
                        className="text-gray-600 hover:text-gray-900 p-1 rounded hover:bg-gray-200"
                    >
                        <Eye size={16} />
                    </button>
                </div>
            </td>
        </tr>
    );
};


// 🧩 Componente Principal: ProductGrid
const ProductGrid = ({ products, onProductSelect, onAddProduct }) => {

    if (!products || products.length === 0) {
        return (
            <div className="text-center p-10 bg-white rounded-lg border flex flex-col items-center">
                <Package size={64} className="text-gray-400 mb-4" />
                <h2 className="text-2xl font-semibold">No hay productos</h2>
                <p className="text-gray-500 mt-2 mb-4">
                    Comienza añadiendo tu primer producto al inventario.
                </p>
                <Button 
                    onClick={onAddProduct} 
                    iconName="Plus" 
                    iconPosition="left"
                >
                    Añadir Nuevo Producto
                </Button>
            </div>
        );
    }

    // Retorna la vista de tabla detallada
    return (
        <div className="mt-4 shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200"> 
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 w-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[35%]">
                                PRODUCTO
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%]">
                                SKU
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[15%]">
                                CATEGORÍA
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-[8%]">
                                STOCK
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">
                                PRECIO
                            </th>
                            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-[10%]">
                                ESTADO
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider w-[7%]">
                                ACCIONES
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {products.map((product) => (
                            <ProductRow 
                                key={product.id} 
                                product={product} 
                                onSelect={onProductSelect} 
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default ProductGrid;