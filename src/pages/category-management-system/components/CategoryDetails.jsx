import React, { useState, useEffect } from 'react';
import Icon from '../../../components/ui/AppIcon';
import Button from '../../../components/ui/Button';
import Input from '../../../components/ui/Input';
import Select from '../../../components/ui/Select';
import { Checkbox } from '../../../components/ui/Checkbox';

const CategoryDetails = ({ 
    category, 
    onSave, 
    onDelete, 
    onCancel,
    isEditing, 
    onToggleEdit, 
    onEditName, 
    parentCategories = []
}) => {
    // --- DATOS DE EJEMPLO FIJOS (MOCK) ---
    // Usamos esto para que la sección de estadísticas se vea completa
    const mockStats = {
        productCount: 450,
        inventoryValue: 120500.50,
        turnoverRate: 3.2
    };
    // --- Valores por defecto para campos no presentes en el PHP ---
    const defaultDetails = {
        description: '',
        status: 'active',
        sortOrder: 0,
        isVisible: true,
        allowProducts: true,
        metaTitle: '',
        metaDescription: '',
        slug: ''
    };
    // ------------------------------------

    const [formData, setFormData] = useState({
        name: '',
        description: '',
        parentId: '',
        status: 'active',
        // Inicializamos los arrays vacíos para evitar errores
        attributes: [], 
        rules: [], 
        sortOrder: 0,
        isVisible: true,
        allowProducts: true,
        metaTitle: '',
        metaDescription: '',
        slug: ''
    });

    const [errors, setErrors] = useState({});
    const [isDirty, setIsDirty] = useState(false);

    // Efecto para cargar los datos de la categoría cuando cambia la selección
    useEffect(() => {
        if (category) {
            // ✅ CARGAMOS SOLO LOS DATOS DISPONIBLES EN EL OBJETO CATEGORY (id, name, parent_id)
            setFormData({
                // Campos reales de la API (asumimos que name y parentId están ahí)
                name: category?.name || '',
                parentId: category?.parent_id || category?.parentId || '', // Permite parent_id o parentId
                
                // Campos por defecto para que el formulario se pinte
                ...defaultDetails, 

                // Si hay datos avanzados en el objeto, los cargamos
                description: category?.description || defaultDetails.description,
                status: category?.status || defaultDetails.status,
                sortOrder: category?.sortOrder || defaultDetails.sortOrder,
                attributes: category?.attributes || [],
                rules: category?.rules || [],
                isVisible: category?.isVisible !== undefined ? category.isVisible : defaultDetails.isVisible,
                allowProducts: category?.allowProducts !== undefined ? category.allowProducts : defaultDetails.allowProducts,
                metaTitle: category?.metaTitle || defaultDetails.metaTitle,
                metaDescription: category?.metaDescription || defaultDetails.metaDescription,
                slug: category?.slug || defaultDetails.slug,
            });
            setIsDirty(false);
            setErrors({});
        }
    }, [category]);

    // --- Definiciones auxiliares (sin cambios) ---
    const statusOptions = [
        { value: 'active', label: 'Activa' },
        { value: 'inactive', label: 'Inactiva' },
        { value: 'pending', label: 'Pendiente' },
        { value: 'archived', label: 'Archivada' }
    ];

    const attributeTypes = [
        { value: 'text', label: 'Texto' },
        { value: 'number', label: 'Número' },
        { value: 'boolean', label: 'Sí/No' },
    ]; // Simplificado

    const handleInputChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
        setIsDirty(true);
        // ... Lógica de error...
    };

    const generateSlug = (name) => {
        return name?.toLowerCase()?.replace(/[áàäâ]/g, 'a')?.replace(/[éèëê]/g, 'e')?.replace(/[íìïî]/g, 'i')?.replace(/[óòöô]/g, 'o')?.replace(/[úùüû]/g, 'u')?.replace(/ñ/g, 'n')?.replace(/[^a-z0-9]/g, '-')?.replace(/-+/g, '-')?.replace(/^-|-$/g, '');
    };

    const handleNameChange = (value) => {
        handleInputChange('name', value);
        // Genera el slug automáticamente
        if (!formData?.slug || formData?.slug === generateSlug(formData?.name)) {
             // Simplificado
        }
    };

    const validateForm = () => {
        // ... Lógica de validación
        return true; 
    };

    const handleSave = () => {
        if (validateForm()) {
            onSave({
                ...category,
                ...formData,
            });
            setIsDirty(false);
        }
    };
    
    // ... (handleDelete, handleAddAttribute, etc.)

    // Función de formato de moneda (EUR como ejemplo)
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'EUR', 
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(value);
    };

    // --- Estado No Seleccionado ---
    if (!category) {
        return (
            <div className="h-full flex items-center justify-center bg-muted/30">
                <div className="text-center p-8">
                    <Icon name="FolderOpen" size={64} className="text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-foreground mb-2">
                        Selecciona una categoría
                    </h3>
                    <p className="text-muted-foreground">
                        Elige una categoría del árbol para ver y editar sus detalles
                    </p>
                </div>
            </div>
        );
    }

    // Determinar qué estadísticas usar: las de la API si existen, o las mock.
    const currentProductCount = category?.productCount || mockStats.productCount;
    const currentInventoryValue = category?.inventoryValue || mockStats.inventoryValue;
    const currentTurnoverRate = category?.turnoverRate || mockStats.turnoverRate;

    // --- Renderizado del Formulario/Detalles ---
    return (
        <div className="h-full flex flex-col bg-card">
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-border">
                <div className="flex items-center space-x-3">
                    <Icon name="Tag" size={24} className="text-primary" />
                    <div>
                        <h2 className="text-xl font-semibold text-foreground">
                            {category?.name}
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            ID: {category?.id} • {currentProductCount} productos
                        </p>
                    </div>
                </div>
                
                <div className="flex items-center space-x-2">
                    {!isEditing ? (
                        <>
                            <Button
                                variant="outline"
                                iconName="Type"
                                onClick={() => onEditName(category)}
                                className="text-accent hover:bg-accent/10"
                            >
                                Nombre
                            </Button>
                            
                            <Button
                                variant="outline"
                                iconName="Settings"
                                onClick={onToggleEdit}
                            >
                                Detalles
                            </Button>

                            <Button
                                variant="destructive"
                                iconName="Trash2"
                                onClick={() => onDelete(category)}
                            >
                                Eliminar
                            </Button>
                        </>
                    ) : (
                        // Botones en modo de edición de DETALLES
                        <>
                            <Button
                                variant="outline"
                                onClick={onCancel}
                            >
                                Cancelar
                            </Button>
                            <Button
                                variant="default"
                                iconName="Save"
                                onClick={handleSave}
                                disabled={!isDirty || Object.keys(errors)?.length > 0}
                            >
                                Guardar Detalles
                            </Button>
                        </>
                    )}
                </div>
            </div>

            {/* Content (Scrollable) */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
                
                {/* 1. Basic Information */}
                <div className="space-y-4">
                    <h3 className="text-lg font-medium text-foreground">Información básica</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Nombre de la categoría"
                            type="text"
                            value={formData?.name}
                            onChange={(e) => handleNameChange(e?.target?.value)}
                            disabled={!isEditing}
                            required
                            placeholder="Ej: Electrónicos"
                        />
                        
                        <Select
                            label="Categoría padre"
                            options={[
                                { value: '', label: 'Sin categoría padre' },
                                ...parentCategories?.map(cat => ({
                                    value: cat?.id,
                                    label: cat?.name
                                }))
                            ]}
                            value={formData?.parentId}
                            onChange={(value) => handleInputChange('parentId', value)}
                            disabled={!isEditing}
                            placeholder="Seleccionar categoría padre"
                        />
                    </div>

                    <Input
                        label="Descripción"
                        as="textarea"
                        rows={3}
                        value={formData?.description}
                        onChange={(e) => handleInputChange('description', e?.target?.value)}
                        disabled={!isEditing}
                        placeholder="Descripción de la categoría"
                        description="Máximo 500 caracteres"
                    />

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Select
                            label="Estado"
                            options={statusOptions}
                            value={formData?.status}
                            onChange={(value) => handleInputChange('status', value)}
                            disabled={!isEditing}
                        />
                        
                        <Input
                            label="Orden de clasificación"
                            type="number"
                            value={formData?.sortOrder}
                            onChange={(e) => handleInputChange('sortOrder', parseInt(e?.target?.value) || 0)}
                            disabled={!isEditing}
                            min="0"
                        />
                        
                        <Input
                            label="Slug URL"
                            type="text"
                            value={formData?.slug}
                            onChange={(e) => handleInputChange('slug', e?.target?.value)}
                            disabled={!isEditing}
                            placeholder="categoria-url"
                        />
                    </div>
                </div>

                {/* 2. Settings (Omitido para brevedad en el scroll) */}
                {/* ... */}

                {/* 3. Attributes (Omitido para brevedad en el scroll) */}
                {/* ... */}

                {/* 4. SEO (Omitido para brevedad en el scroll) */}
                {/* ... */}
                
                {/* 5. Statistics (Read-Only) */}
                <div className="space-y-4 pt-4 border-t border-border">
                    <h3 className="text-lg font-medium text-foreground">Estadísticas</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                                <Icon name="Package" size={16} className="text-primary" />
                                <span className="text-sm font-medium text-foreground">Productos</span>
                            </div>
                            <p className="text-2xl font-bold text-foreground">{currentProductCount}</p>
                        </div>
                        
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                                <Icon name="DollarSign" size={16} className="text-success" />
                                <span className="text-sm font-medium text-foreground">Valor inventario</span>
                            </div>
                            <p className="text-2xl font-bold text-foreground">
                                {formatCurrency(currentInventoryValue)}
                            </p>
                        </div>
                        
                        <div className="p-4 bg-muted rounded-lg">
                            <div className="flex items-center space-x-2 mb-2">
                                <Icon name="TrendingUp" size={16} className="text-accent" />
                                <span className="text-sm font-medium text-foreground">Rotación</span>
                            </div>
                            <p className="text-2xl font-bold text-foreground">
                                {currentTurnoverRate?.toFixed(1)}x
                            </p>
                        </div>
                    </div>
                    <p className="text-xs text-muted-foreground pt-2">
                       *Las estadísticas de valor e inventario son datos de ejemplo (mock) 
                       hasta que el backend (get_categories.php) proporcione estas métricas.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CategoryDetails;