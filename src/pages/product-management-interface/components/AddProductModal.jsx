import React, { useState, useMemo, useEffect } from 'react';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import Icon from '../../../components/ui/AppIcon';
import { Check, X, DollarSign, Package, Info, ChevronLeft, ChevronRight } from 'lucide-react'; 

// RECIBE productToEdit
const AddProductModal = ({ isOpen, onClose, onProductAdded, categories, locations, productToEdit }) => {
    // ==========================================================
    // 1. HOOKS DE ESTADO
    // ==========================================================
    const isEditing = !!productToEdit; // Determina si estamos en modo edición
    const [currentStep, setCurrentStep] = useState(1); 
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState(null);

    // Conversión de categorías y ubicaciones
    const categoryOptions = useMemo(() => 
        (categories || []).map(cat => ({ value: cat.id.toString(), label: cat.name })),
        [categories]
    );
    const locationOptions = useMemo(() =>
        (locations || []).map(loc => ({ value: loc.id.toString(), label: loc.name })),
        [locations]
    );

    // FUNCIÓN PARA OBTENER LOS DATOS INICIALES (USANDO DATOS DEL PRODUCTO O VALORES POR DEFECTO)
    const getDefaultProductData = () => ({
        // Usamos los datos del producto o cadenas vacías/cero
        name: productToEdit?.name || '',
        sku: productToEdit?.sku || '',
        description: productToEdit?.description || '',
        category_id: (productToEdit?.category_id || categoryOptions[0]?.value || '').toString(),
        brand: productToEdit?.brand || '', 
        barcode: productToEdit?.barcode || '', 
        
        cost: (productToEdit?.cost || '0.00').toString(), 
        price: (productToEdit?.price || '0.00').toString(),
        weight: (productToEdit?.weight || '0.00').toString(), 
        dimensions: productToEdit?.dimensions || '', 

        // Los campos de inventario son esenciales al AÑADIR. Mantenemos valores para la edición, aunque se ignoren en el back si existe stock.
        initial_quantity: (productToEdit?.initial_quantity || '0').toString(),
        stock_min: (productToEdit?.stock_min || '10').toString(), 
        location_id: (productToEdit?.location_id || locationOptions[0]?.value || '').toString(),
        supplier_principal: productToEdit?.supplier_principal || '',
        estado: productToEdit?.estado || 'Activo' 
    });

    const [productData, setProductData] = useState(getDefaultProductData());

    // useEffect para cargar los datos INICIALES al abrir el modal
    useEffect(() => {
        if (isOpen) {
            setProductData(getDefaultProductData());
            setCurrentStep(1); // Siempre empezamos en el paso 1
            setError(null);
        }
    }, [isOpen, productToEdit, categories, locations]); // Recarga cuando se abre o cambia el producto


    // --- MANEJADORES DE ESTADO ---
    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData(prev => ({ ...prev, [name]: value }));
    };

    const handleSelectChange = (name, value) => {
        setProductData(prev => ({ ...prev, [name]: value.toString() }));
    };

    // Función para avanzar al siguiente paso con validación mínima
    const handleNext = () => {
        setError(null);
        if (currentStep === 1) {
            if (!productData.name || !productData.category_id) {
                return setError("Nombre y Categoría son obligatorios.");
            }
            
            // VALIDACIÓN DE STOCK/UBICACIÓN EN EL PASO 1 (SOLO AL AÑADIR)
            const initialQuantity = parseInt(productData.initial_quantity, 10);
            if (!isEditing) {
                if (!productData.location_id) {
                     return setError("Ubicación Inicial es obligatoria para nuevos productos.");
                }
                if (isNaN(initialQuantity) || initialQuantity < 0) {
                    return setError("Stock Inicial es obligatorio y debe ser un número positivo.");
                }
            }
            // FIN DE VALIDACIÓN PASO 1
        }
        if (currentStep === 2) {
            if (!productData.price || parseFloat(productData.price) <= 0) {
                return setError("El Precio de Venta es obligatorio y debe ser mayor a 0.");
            }
        }
        setCurrentStep(currentStep + 1);
    };

    // --- FUNCIÓN DE GUARDADO FINAL (Añadir o Actualizar) ---
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        // Ya no necesitamos la validación de stock aquí, se hizo en handleNext (Paso 1)
        if (isSaving) return;

        setIsSaving(true);
        // Determina el endpoint
        const endpoint = isEditing ? 'update_item.php' : 'add_item.php';

        try {
            const apiUrl = `${import.meta.env.VITE_API_BASE_URL}/${endpoint}`;
            
            const dataToSend = {
                // Incluimos ID solo si estamos editando
                ...(isEditing && { id: productToEdit.id }), 
                ...productData,
                price: parseFloat(productData.price) || 0, 
                cost: parseFloat(productData.cost) || 0,
                stock_min: parseInt(productData.stock_min, 10) || 0, 
                category_id: parseInt(productData.category_id, 10),

                // Estos campos se envían siempre, pero el backend solo los usa si es add_item
                initial_quantity: parseInt(productData.initial_quantity, 10) || 0, 
                location_id: parseInt(productData.location_id, 10) || null,
            };

            const response = await fetch(apiUrl, {
                method: 'POST', 
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(dataToSend), 
            });

            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.error || `Error al ${isEditing ? 'actualizar' : 'guardar'} el producto.`);
            }
            
            // Éxito: Cierra y recarga la tabla
            onProductAdded(); 
            handleClose(); 

        } catch (err) {
            console.error(`Error al ${isEditing ? 'actualizar' : 'guardar'} producto:`, err);
            setError(err.message);
        } finally {
            setIsSaving(false);
        }
    };
    
    // Función para cerrar y limpiar el estado
    const handleClose = () => {
        // Lógica de reseteo para evitar errores al reabrir
        setProductData(getDefaultProductData()); // Usamos la función de valores por defecto
        setCurrentStep(1);
        setError(null);
        onClose();
    };


    // --- 3. FUNCIONES DE RENDERIZADO POR PASO ---

    const renderStepIndicators = () => {
        const steps = [
            { id: 1, label: 'Información Básica', Icon: Info },
            { id: 2, label: 'Precios', Icon: DollarSign },
            { id: 3, label: 'Inventario', Icon: Package }
        ];

        return (
            <div className="flex justify-between items-center mb-6">
                {steps.map((step) => (
                    <div key={step.id} className="flex items-center">
                        <div className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-colors ${
                            currentStep >= step.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-500'
                        }`}>
                            {currentStep > step.id && <Check size={16} className="mr-1" />}
                            <step.Icon size={16} />
                            <span className="text-sm font-medium">{step.label}</span>
                        </div>
                        {step.id < 3 && <span className="mx-2 text-gray-400">{' > '}</span>}
                    </div>
                ))}
            </div>
        );
    };


    const renderBasicInfo = () => (
        <div className="space-y-4">
            <Input label="Nombre del Producto *" name="name" value={productData.name} onChange={handleChange} required placeholder="EJ: Laptop Dell Inspiron 15" />
            <div className="grid grid-cols-2 gap-4">
                <Input label="SKU" name="sku" value={productData.sku} onChange={handleChange} placeholder="EJ: ELE-123456" />
                <Input label="Marca" name="brand" value={productData.brand} onChange={handleChange} placeholder="EJ: Dell, Samsung, Nike" />
            </div>
            <Input as="textarea" label="Descripción" name="description" value={productData.description} onChange={handleChange} placeholder="Descripción detallada del producto" />
            
            <div className="grid grid-cols-2 gap-4">
                <Select 
                    label="Categoría *" 
                    options={categoryOptions}
                    value={productData.category_id} 
                    onChange={(value) => handleSelectChange('category_id', value)} 
                    placeholder="Seleccionar categoría"
                    required 
                />
                <Input label="Código de Barras" name="barcode" value={productData.barcode} onChange={handleChange} placeholder="Código de barras del producto" />
            </div>

            {/* 🚀 CAMPOS DE STOCK/UBICACIÓN AGREGADOS EN EL PASO 1 (Solo al añadir) */}
            {!isEditing && (
                <div className="border-t pt-4">
                    <h4 className="text-sm font-semibold mb-3">Inventario Inicial</h4>
                    <div className="grid grid-cols-2 gap-4">
                        <Input 
                            label="Stock Inicial *" 
                            name="initial_quantity" 
                            type="number" 
                            value={productData.initial_quantity} 
                            onChange={handleChange} 
                            required 
                            placeholder="0" 
                        />
                        <Select 
                            label="Ubicación Inicial *" 
                            options={locationOptions}
                            value={productData.location_id}
                            onChange={(value) => handleSelectChange('location_id', value)} 
                            placeholder="Selecciona una ubicación"
                            required 
                        />
                    </div>
                </div>
            )}
            {/* ------------------------------------------------------------- */}
        </div>
    );

    const renderPricing = () => (
        <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <Input label="Costo *" name="cost" type="number" step="0.01" value={productData.cost} onChange={handleChange} required placeholder="0.00" />
                <Input label="Precio de Venta *" name="price" type="number" step="0.01" value={productData.price} onChange={handleChange} required placeholder="0.00" />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <Input label="Peso (kg)" name="weight" type="number" step="0.01" value={productData.weight} onChange={handleChange} placeholder="0.00" />
                <Input label="Dimensiones (L x A x H)" name="dimensions" value={productData.dimensions} onChange={handleChange} placeholder="EJ: 30x20x15" />
            </div>
            
            <div className="p-3 bg-gray-50 border rounded-md">
                   <h4 className="text-sm font-semibold mb-1">Resumen del Producto</h4>
                   <p className="text-xs text-gray-600">Nombre: {productData.name || 'N/A'}</p>
                   <p className="text-xs text-gray-600">Categoría: {categoryOptions.find(c => c.value === productData.category_id)?.label || 'N/A'}</p>
            </div>
        </div>
    );

    const renderInventory = () => (
        <div className="space-y-4">
            {/* Solo se deja el Stock Mínimo, que es relevante en Añadir y Editar */}
            <div className="grid grid-cols-2 gap-4">
                <Input label="Stock Mínimo" name="stock_min" type="number" value={productData.stock_min} onChange={handleChange} placeholder="10" />
                
                <Select 
                    label="Proveedor Principal" 
                    options={[{ value: '', label: 'Seleccionar proveedor' }, { value: 'TSA', label: 'TechSupply S.A.' }]} // Opciones de ejemplo
                    value={productData.supplier_principal} 
                    onChange={(value) => handleSelectChange('supplier_principal', value)} 
                    placeholder="Seleccionar proveedor"
                />
            </div>
            
            {/* Si estamos editando, mostramos una nota */}
            {isEditing && (
                <p className="text-sm text-gray-500">
                    El stock y la ubicación inicial se modifican desde la Consola de Inventario.
                </p>
            )}

            <Select 
                label="Estado" 
                options={[{ value: 'Activo', label: 'Activo' }, { value: 'Inactivo', label: 'Inactivo' }]}
                value={productData.estado} 
                onChange={(value) => handleSelectChange('estado', value)} 
                placeholder="Activo"
            />
            
             <div className="p-3 bg-gray-50 border rounded-md">
                   <h4 className="text-sm font-semibold mb-1">Verificación de Precios</h4>
                   <p className="text-xs text-gray-600">Costo: €{parseFloat(productData.cost).toFixed(2)}</p>
                   <p className="text-xs text-gray-600">Venta: €{parseFloat(productData.price).toFixed(2)}</p>
             </div>
        </div>
    );


    // --- RENDERIZADO PRINCIPAL ---

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center">
            <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-2xl">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold">{isEditing ? `Editar Producto: ${productToEdit.name}` : 'Agregar Nuevo Producto'}</h2>
                    <button onClick={handleClose} className="text-gray-500 hover:text-gray-900"><X size={24} /></button> 
                </div>

                {renderStepIndicators()}

                {error && <div className="bg-red-100 text-red-700 p-3 mb-4 rounded">{error}</div>}

                <form onSubmit={currentStep === 3 ? handleSubmit : (e) => e.preventDefault()}>
                    {/* Contenido del paso actual */}
                    {currentStep === 1 && renderBasicInfo()}
                    {currentStep === 2 && renderPricing()}
                    {currentStep === 3 && renderInventory()}

                    {/* Footer y Navegación */}
                    <div className="flex justify-between items-center mt-6 pt-4 border-t">
                        <p className="text-sm text-gray-500">Paso {currentStep} de 3</p>
                        
                        <div className="flex space-x-3">
                            <Button type="button" variant="secondary" onClick={handleClose} disabled={isSaving}>
                                Cancelar
                            </Button>
                            
                            {currentStep > 1 && (
                                <Button type="button" variant="outline" onClick={() => setCurrentStep(currentStep - 1)} disabled={isSaving}>
                                    <ChevronLeft size={16} className="mr-1" /> Anterior
                                </Button>
                            )}
                            
                            {currentStep < 3 ? (
                                <Button type="button" onClick={handleNext} disabled={isSaving}>
                                    Siguiente <ChevronRight size={16} className="ml-1" />
                                </Button>
                            ) : (
                                <Button 
                                    type="submit" 
                                    disabled={isSaving}
                                >
                                    {isSaving ? 'Guardando...' : isEditing ? 'Actualizar Producto' : 'Guardar Producto'}
                                </Button>
                            )}
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProductModal;