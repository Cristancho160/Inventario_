// RUTA: inventorypro/src/pages/product-management-interface/index.jsx

import React, { useState, useMemo } from 'react';
import ProductGrid from './components/ProductGrid';
import FilterBar from './components/FilterBar';
import CategorySidebar from './components/CategorySidebar';
import ProductDetailPanel from './components/ProductDetailPanel';
import AddProductModal from './components/AddProductModal';
import CreateCategoryModal from './components/CreateCategoryModal';
import Button from '../../components/ui/Button';
import useFetch from '../../hooks/useFetch';

const ProductManagementInterface = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // ✅ ESTADO PARA FILTROS Y EDICIÓN
  const [productToEdit, setProductToEdit] = useState(null);
  const [currentFilters, setCurrentFilters] = useState({
    search: '',
    category: '', // Usaremos string vacío para 'Todas'
    status: '',
    priceRange: { min: '', max: '' }
  });

  // Obtenemos la función para recargar ('refetch') para cada API call
  const { data: products, loading: loadingProducts, error: errorProducts, refetch: refetchProducts } = useFetch('get_items.php');
  const { data: categories, loading: loadingCategories, error: errorCategories, refetch: refetchCategories } = useFetch('get_categories.php');
  const { data: locations, loading: loadingLocations, error: errorLocations } = useFetch('get_locations.php');
  const { data: stats, loading: loadingStats, error: errorStats, refetch: refetchStats } = useFetch('get_summary.php');

  // --- LÓGICA DE FILTRADO EN TIEMPO REAL ---
  const productsAfterFilters = useMemo(() => {
    let filtered = products || [];
    const { search, category, status, priceRange } = currentFilters;

    // 1. Filtrado por Categoría: Usamos el filtro de la barra si está activo, sino la sidebar
    // Convertimos a string para asegurar la comparación con IDs numéricos/strings
    const activeCategoryFilter = category ? category.toString() : (selectedCategory === 'all' ? '' : selectedCategory.toString());
    
    if (activeCategoryFilter) {
      filtered = filtered.filter(p => p.category_id?.toString() === activeCategoryFilter);
    }

    // 2. Filtrado por Búsqueda
    if (search) {
      const term = search.toLowerCase();
      filtered = filtered.filter(p =>
        (p.name || '').toLowerCase().includes(term) ||
        (p.sku || '').toLowerCase().includes(term)
      );
    }

    // 3. Filtrado por Estado (Stock)
    if (status) {
      filtered = filtered.filter(p => {
        const stock = p.total_stock || 0;
        if (status === 'low-stock') return stock > 0 && stock <= 10;
        if (status === 'out-of-stock') return stock === 0;
        if (status === 'in-stock') return stock > 10;
        return true;
      });
    }

    // 4. Filtrado por Precio (Avanzado)
    const minP = parseFloat(priceRange.min);
    const maxP = parseFloat(priceRange.max);

    if (!isNaN(minP)) {
      filtered = filtered.filter(p => parseFloat(p.price) >= minP);
    }
    if (!isNaN(maxP)) {
      filtered = filtered.filter(p => parseFloat(p.price) <= maxP);
    }

    return filtered;
  }, [products, selectedCategory, currentFilters]);

  // ✅ Función pasada al FilterBar para actualizar los filtros
  const handleFilterChange = (newFilters) => {
    // Si se cambia la categoría en el FilterBar, también actualiza el estado selectedCategory
    if (newFilters.category !== currentFilters.category) {
      setSelectedCategory(newFilters.category || 'all');
    }
    setCurrentFilters(newFilters);
  };

  // --- RESTO DE FUNCIONES DE ACCIONES ---
  const handleRefetch = () => { refetchProducts(); refetchStats(); };
  const handleProductAdded = () => { setIsModalOpen(false); handleRefetch(); };
  const handleCategoryAdded = () => { setIsCategoryModalOpen(false); refetchCategories(); refetchStats(); };
  const handleOpenAddModal = () => { setSelectedProduct(null); setProductToEdit(null); setIsModalOpen(true); };
  const handleOpenCategoryModal = () => setIsCategoryModalOpen(true);
  
  const handleDeleteProduct = async (productToDelete) => {
    if (!productToDelete?.id) {
      alert("No se pudo identificar el producto a eliminar.");
      return;
    }

    const confirmar = window.confirm(`¿Seguro que deseas eliminar "${productToDelete.name}"?`);
    if (!confirmar) return;

    try {
      const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/delete_item.php`;
      const response = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: productToDelete.id }),
      });

      const result = await response.json();

      if (!response.ok || result.error) {
        throw new Error(result.error || "Error al eliminar el producto.");
      }

      alert("✅ Producto eliminado correctamente.");
      setSelectedProduct(null); // Cierra el panel lateral
      refetchProducts();        // Recarga la tabla
      refetchStats();           // Actualiza estadísticas
    } catch (err) {
      console.error("Error al eliminar producto:", err);
      alert("❌ No se pudo eliminar el producto. Intenta nuevamente.");
    }
  };
  
  // ✅ Función para abrir modal en modo edición
  const handleEditProduct = (productToEdit) => { 
    setSelectedProduct(null); // Opcional: Cierra el panel si está abierto
    setProductToEdit(productToEdit); 
    setIsModalOpen(true); 
  };
  
  // ✅ Función para seleccionar producto (abre el panel de detalles)
  const handleSelectProduct = (product) => { 
    setSelectedProduct(product); 
    setProductToEdit(null); // Asegura que no estemos en modo edición
  };
  
  const handleCloseProductModal = () => { setIsModalOpen(false); setProductToEdit(null); };


  const isLoading = loadingProducts || loadingCategories || loadingLocations || loadingStats;
  if (isLoading) return <div className="p-6">Cargando datos de productos...</div>;

  const apiError = errorProducts || errorCategories || errorLocations || errorStats;
  if (apiError) return <div className="p-6 text-red-500">Error al cargar datos: {apiError.message}</div>;

  return (
    <div className="flex h-screen bg-gray-100">
      <CategorySidebar
        categories={categories || []}
        products={products || []}
        stats={stats || {}}
        selectedCategory={selectedCategory}
        onCategorySelect={(categoryId) => {
          setSelectedCategory(categoryId);
          // Al seleccionar en la sidebar, limpiamos el filtro de categoría de la barra si es diferente
          setCurrentFilters(prev => ({ ...prev, category: categoryId === 'all' ? '' : categoryId.toString() }));
        }}
        onAddCategory={handleOpenCategoryModal}
      />

      <main className="flex-1 p-6 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Gestión de Productos</h1>
          <Button onClick={handleOpenAddModal}>Añadir Nuevo Producto</Button>
        </div>

        {/* ✅ CONECTAMOS FILTERBAR CON DATOS Y LÓGICA DE FILTRADO */}
        <FilterBar
          onAddProduct={handleOpenAddModal}
          categories={categories || []}
          onFilterChange={handleFilterChange}
          currentFilters={currentFilters}
        />

        <ProductGrid
          products={productsAfterFilters || []} // ✅ Usamos la lista filtrada
          onProductSelect={handleSelectProduct}
          onAddProduct={handleOpenAddModal}
        />
      </main>

      {/* Panel de Detalles */}
      {/* ✅ Pasamos las funciones de acción */}
      {selectedProduct && <ProductDetailPanel
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onEdit={handleEditProduct} 
        onDelete={handleDeleteProduct}
      />}

      {/* Modales */}
      {isModalOpen && categories && locations && (
        <AddProductModal
          isOpen={isModalOpen}
          onClose={handleCloseProductModal}
          onProductAdded={handleRefetch}
          categories={categories}
          locations={locations}
          productToEdit={productToEdit} // ✅ Pasamos el producto a editar (será null si es 'Añadir')
        />
      )}

      {isCategoryModalOpen && categories && (
        <CreateCategoryModal
          isOpen={isCategoryModalOpen}
          onClose={() => setIsCategoryModalOpen(false)}
          onCategoryAdded={handleCategoryAdded}
        />
      )}
    </div>
  );
};

export default ProductManagementInterface;