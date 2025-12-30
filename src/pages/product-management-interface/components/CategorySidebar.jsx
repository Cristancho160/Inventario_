// RUTA: src/pages/product-management-interface/components/CategorySidebar.jsx

import React from 'react';
import Icon from '../../../components/ui/AppIcon';
import Button from '../../../components/ui/Button';

// ✅ 1. Añade 'products' y 'stats' a las props que recibe el componente
const CategorySidebar = ({ 
  categories, 
  products, // Añadida
  stats, // Añadida
  selectedCategory, 
  onCategorySelect, 
  onAddCategory 
}) => {

  // Función para renderizar CADA categoría de la lista
  const renderCategory = (category) => {
    const isSelected = selectedCategory.toString() === category.id.toString();
    // Calcula cuántos productos pertenecen a esta categoría
    // Nota: Es importante convertir a string/número para asegurar la comparación (aunque aquí category.id es número, products.category_id puede ser string)
    const productCount = products.filter(p => p.category_id?.toString() === category.id.toString()).length;

    return (
      <div key={category.id}>
        <div
          className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-micro ${
            isSelected
              ? 'bg-primary text-primary-foreground'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted'
          }`}
          onClick={() => onCategorySelect(category.id)}
        >
          <div className="flex items-center space-x-2">
            <Icon name={"Folder"} size={16} />
            <span className="text-sm font-medium truncate">{category.name}</span>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            isSelected
              ? 'bg-primary-foreground/20 text-primary-foreground'
              : 'bg-muted text-muted-foreground'
          }`}>
            {/* ✅ Muestra el conteo real de productos por categoría */}
            {productCount} 
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="h-full bg-card border-r border-border flex flex-col w-64">
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Categorías</h2>
          <Button variant="outline" size="sm" iconName="Plus" iconPosition="left" onClick={onAddCategory}>
            Agregar
          </Button>
        </div>
        
        {/* All Products */}
        <div
          className={`flex items-center justify-between px-3 py-2 rounded-lg cursor-pointer transition-micro mb-2 ${
            selectedCategory === 'all' ?'bg-primary text-primary-foreground' :'text-muted-foreground hover:text-foreground hover:bg-muted'
          }`}
          onClick={() => onCategorySelect('all')}
        >
          <div className="flex items-center space-x-2">
            <Icon name="Package" size={16} />
            <span className="text-sm font-medium">Todos los Productos</span>
          </div>
          <span className={`text-xs px-2 py-0.5 rounded-full ${
            selectedCategory === 'all' ?'bg-primary-foreground/20 text-primary-foreground' :'bg-muted text-muted-foreground'
          }`}>
            {/* ✅ 2. Reemplaza el número fijo con el total de productos reales */}
            {products?.length || 0}
          </span>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        <div className="space-y-1">
          {/* ✅ Renderiza las categorías que vienen de la API */}
          {categories?.map(category => renderCategory(category))}
        </div>
      </div>
      {/* Category Stats */}
      <div className="p-4 border-t border-border">
        <div className="bg-muted rounded-lg p-3">
          <div className="text-sm font-medium text-foreground mb-2">Estadísticas</div>
          <div className="space-y-1 text-xs text-muted-foreground">
            <div className="flex justify-between">
              <span>Categorías Activas</span>
              {/* ✅ 3. Reemplaza el número fijo con los datos de 'stats' */}
              <span>{stats?.activeCategories || 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Sin Categoría</span>
              {/* ✅ 4. Reemplaza el número fijo con los datos de 'stats' */}
              <span className="text-yellow-500">{stats?.uncategorizedProducts || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategorySidebar;