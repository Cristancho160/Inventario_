import React, { useState, useEffect, useMemo } from "react";
import { Loader2, Inbox, Plus, Edit, Trash2 } from "lucide-react";
import useFetch from "../../hooks/useFetch"; 
import CategoryTree from "./components/CategoryTree"; 
import CategoryDetails from "./components/CategoryDetails"; 
import CategorySearch from "./components/CategorySearch"; 

const CategoryModal = ({ isOpen, onClose, onSave, isSaving, categoryToEdit }) => {
    const isEditing = !!categoryToEdit;
    const [name, setName] = useState(isEditing ? categoryToEdit.name : "");
    const modalTitle = isEditing ? "Editar Categoría" : "Crear Nueva Categoría";

    useEffect(() => {
        if (isOpen) setName(isEditing ? categoryToEdit.name : "");
    }, [categoryToEdit, isEditing, isOpen]);

    if (!isOpen) return null;

    const handleSave = () => {
        if (!name.trim()) return;
        onSave({ id: isEditing ? categoryToEdit.id : undefined, name });
        if (!isEditing) setName("");
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-card p-6 rounded-lg shadow-2xl w-full max-w-md border border-border">
                <h2 className="text-xl font-semibold text-foreground mb-4">{modalTitle}</h2>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nombre de la categoría"
                    className="p-2 border border-border rounded-lg w-full mb-4 text-foreground bg-background focus:ring-primary focus:border-primary transition-colors"
                />
                <div className="flex justify-end gap-3">
                    <button 
                        onClick={onClose} 
                        disabled={isSaving} 
                        className="px-3 py-2 rounded-lg text-sm font-medium bg-muted text-muted-foreground hover:bg-muted/80 transition-colors"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={handleSave}
                        disabled={isSaving || !name.trim()}
                        className="px-3 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center justify-center"
                    >
                        {isSaving && <Loader2 size={16} className="animate-spin mr-1" />}
                        {!isSaving && isEditing && <Edit size={16} className="mr-1" />}
                        {!isSaving && !isEditing && <Plus size={16} className="mr-1" />}
                        {isSaving ? "Guardando..." : isEditing ? "Actualizar" : "Guardar"}
                    </button>
                </div>
            </div>
        </div>
    );
};

const CategoryManagementSystem = () => {
    const [alerts, setAlerts] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [categoryToEdit, setCategoryToEdit] = useState(null); 
    const [isEditingDetails, setIsEditingDetails] = useState(false); 
    const [expandedNodes, setExpandedNodes] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

    // --- Fetch categorías y estadísticas ---
    const { data: rawCategories, loading: loadingCategories, error: categoriesError, refetch: refetchCategories } = useFetch("get_categories.php");

    const categoryTree = useMemo(() => {
        if (!rawCategories) return [];
        return rawCategories.map(cat => ({ ...cat, children: cat.children || [] }));
    }, [rawCategories]);

    const parentCategoryOptions = useMemo(() => {
        return (rawCategories || []).filter(c => c.id !== selectedCategory?.id);
    }, [rawCategories, selectedCategory]);

    useEffect(() => {
        const newAlerts = [];
        if (categoriesError) {
            newAlerts.push({ id: "api-error", type: "error", title: "Error de Conexión", message: categoriesError.message });
        }
        setAlerts(newAlerts);
    }, [categoriesError]);

    // --- Función genérica para POST a PHP ---
    const postToAPI = async (endpoint, body) => {
        const response = await fetch(`${API_BASE_URL}/${endpoint}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
        });
        return response.json();
    };

    // --- Crear / Actualizar Categoría ---
    const handleSaveCategory = async ({ id, name }) => {
        if (!name.trim()) return;
        setIsSaving(true);

        try {
            const isUpdate = !!id;
            const endpoint = isUpdate ? "update_category.php" : "add_category.php";
            await postToAPI(endpoint, isUpdate ? { id, name } : { name });

            setIsModalOpen(false);
            setCategoryToEdit(null);
            refetchCategories();

            if (isUpdate && selectedCategory?.id === id) {
                setSelectedCategory(prev => ({ ...prev, name }));
            }
        } catch (error) {
            setAlerts(prev => [...prev, { id: "save-error", type: "error", title: "Error al Guardar", message: error.message }]);
        } finally {
            setIsSaving(false);
        }
    };

    const handleEditCategoryName = (category) => {
        setCategoryToEdit(category);
        setIsModalOpen(true);
    };

    const handleOpenCreateModal = () => {
        setCategoryToEdit(null);
        setIsModalOpen(true);
    };

    const handleUpdateDetails = async (updatedCategory) => {
        try {
            await postToAPI("update_category.php", updatedCategory);
            setIsEditingDetails(false);
            setSelectedCategory(updatedCategory);
            refetchCategories();
        } catch (error) {
            setAlerts(prev => [...prev, { id: "update-error", type: "error", title: "Error al actualizar", message: error.message }]);
        }
    };

    const handleDeleteCategory = async (category) => {
        const confirmDelete = window.confirm(`¿Eliminar la categoría "${category.name}"?`);
        if (!confirmDelete) return;

        try {
            await postToAPI("delete_category.php", { id: category.id });
            setSelectedCategory(null);
            refetchCategories();
        } catch (error) {
            setAlerts(prev => [...prev, { id: "delete-error", type: "error", title: "Error al eliminar", message: error.message }]);
        }
    };

    const handleSelectCategory = (category) => {
        setSelectedCategory(category);
        setIsEditingDetails(false); 
    };

    const handleToggleEditDetails = () => setIsEditingDetails(prev => !prev);

    const isLoading = loadingCategories;

    return (
        <div className="p-6 h-screen flex flex-col bg-gray-50">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Sistema de Gestión de Categorías</h1>
                    <p className="text-muted-foreground">Organiza la taxonomía y atributos de tus productos.</p>
                </div>
                <button
                    onClick={handleOpenCreateModal}
                    className="px-3 py-2 rounded-lg text-sm font-medium bg-primary text-primary-foreground hover:bg-primary/90 transition-colors flex items-center"
                >
                    <Plus size={16} className="mr-1" /> Nueva Categoría
                </button>
            </div>

            {alerts.map((alert) => (
                <div
                    key={alert.id}
                    className={`p-3 mb-4 rounded-lg border-l-4 ${alert.type === "error" ? 'border-error bg-error/10 text-error' : 'border-warning bg-warning/10 text-warning'}`}
                >
                    <p className="font-semibold">{alert.title}</p>
                    {alert.message && <p className="text-sm">{alert.message}</p>}
                </div>
            ))}

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0">
                <div className="lg:col-span-4 xl:col-span-3 flex flex-col bg-card border border-border rounded-lg shadow-sm p-4 space-y-4">
                    <CategorySearch onSearch={setSearchTerm} onFilterChange={() => {}} savedFilters={[{name: 'Populares', filters:{}}]} />
                    <div className="flex-1 overflow-hidden">
                        {isLoading ? (
                            <div className="flex justify-center items-center h-full">
                                <Loader2 className="animate-spin text-primary" size={32} />
                            </div>
                        ) : (
                            <CategoryTree
                                categories={categoryTree}
                                selectedCategory={selectedCategory}
                                onSelectCategory={handleSelectCategory}
                                searchTerm={searchTerm}
                                expandedNodes={expandedNodes}
                                onToggleExpand={(id) => setExpandedNodes(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])}
                            />
                        )}

                        {!isLoading && categoryTree.length === 0 && (
                            <div className="text-center p-8">
                                <Inbox size={48} className="mx-auto text-muted-foreground mb-3" />
                                <h3 className="text-lg font-semibold text-foreground">No hay categorías</h3>
                            </div>
                        )}
                    </div>
                </div>

                <div className="lg:col-span-8 xl:col-span-9 bg-card border border-border rounded-lg shadow-sm overflow-hidden">
                    <CategoryDetails
                        category={selectedCategory}
                        onSave={handleUpdateDetails} 
                        onDelete={handleDeleteCategory}
                        onCancel={handleToggleEditDetails} 
                        isEditing={isEditingDetails}
                        onToggleEdit={handleToggleEditDetails}
                        parentCategories={parentCategoryOptions}
                        onEditName={handleEditCategoryName}
                    />
                </div>
            </div>

            <CategoryModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveCategory}
                isSaving={isSaving}
                categoryToEdit={categoryToEdit}
            />
        </div>
    );
};

export default CategoryManagementSystem;
