import React, { useState, useMemo } from 'react';
import Icon from '../../../components/ui/AppIcon';
import Button from '../../../components/ui/Button';
import useFetch from '../../../hooks/useFetch'; 

const RecentActivityFeed = () => {
    const [filter, setFilter] = useState('all');

    // 1. Conexión a la API usando el endpoint que devuelve el historial detallado
    const { 
        data: rawActivities, 
        loading, 
        error, 
        refetch 
    } = useFetch('get_movements_history.php');

    // --- Mapeo y Normalización de Actividades ---
    // Esta función transforma los datos crudos del PHP a un formato útil para la UI
    const normalizedActivities = useMemo(() => {
        if (!rawActivities || rawActivities.length === 0) return [];

        return rawActivities.map(m => {
            let title = '';
            let description = '';
            let icon = '';
            let color = 'primary';
            let locationDetail = '';

            const quantity = parseInt(m.quantity, 10);
            const isOutbound = m.from_location_name && !m.to_location_name;
            const isInbound = !m.from_location_name && m.to_location_name;
            const isTransfer = m.from_location_name && m.to_location_name;

            // Determinar Tipo y Descripción basado en la razón y la dirección
            if (isTransfer) {
                title = 'Transferencia';
                icon = 'ArrowRightLeft';
                color = 'primary';
                description = `${m.item_name} movido`;
                locationDetail = `${m.from_location_name} → ${m.to_location_name}`;
            } else if (isInbound && m.reason === 'RECEIPT') {
                title = 'Recepción de Mercancía';
                icon = 'Truck';
                color = 'success';
                description = `${m.item_name} recibido`;
                locationDetail = `En ${m.to_location_name}`;
            } else if (isOutbound && m.reason === 'SALE') {
                title = 'Venta/Salida';
                icon = 'ShoppingCart';
                color = 'error';
                description = `${m.item_name} vendido`;
                locationDetail = `Desde ${m.from_location_name}`;
            } else if (m.reason === 'ADJUSTMENT') {
                title = 'Ajuste de Stock';
                icon = 'Package';
                color = 'warning';
                description = `${m.item_name} ajustado`;
                locationDetail = m.to_location_name ? `En ${m.to_location_name}` : 'Múltiples';
            } else {
                // Caso general/desconocido
                title = `${isOutbound ? 'Salida' : 'Entrada'} Genérica`;
                icon = isOutbound ? 'MinusCircle' : 'PlusCircle';
                color = isOutbound ? 'error' : 'success';
                description = m.item_name;
                locationDetail = isOutbound ? `Desde ${m.from_location_name}` : `En ${m.to_location_name}`;
            }


            return {
                id: m.item_name + m.movement_date, // ID compuesto, ya que no hay ID de movimiento
                type: m.reason.toLowerCase(), 
                title: title,
                description: description,
                user: 'Sistema/Operador', // El backend no proporciona el usuario en este query
                location: locationDetail,
                timestamp: m.movement_date,
                details: `${isOutbound ? '-' : '+'}${quantity} unidades`,
                icon: icon,
                color: color
            };
        });
    }, [rawActivities]);

    // --- Funciones auxiliares (Sin cambios) ---

    const getIconColor = (color) => {
        const colors = {
            primary: 'text-primary',
            success: 'text-success',
            warning: 'text-warning',
            error: 'text-error'
        };
        return colors?.[color] || 'text-muted-foreground';
    };

    const getBgColor = (color) => {
        const colors = {
            primary: 'bg-primary/10',
            success: 'bg-success/10',
            warning: 'bg-warning/10',
            error: 'bg-error/10'
        };
        return colors?.[color] || 'bg-muted';
    };

    const formatTime = (dateString) => {
        if (!dateString) return 'N/A';
        // Asumimos que dateString viene en un formato que Date puede parsear
        const date = new Date(dateString);
        const now = new Date();
        const diff = now - date;
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        
        if (minutes < 60) {
            return `hace ${minutes} min`;
        } else if (hours < 24) {
            return `hace ${hours}h`;
        } else {
            return date?.toLocaleDateString('es-ES', { 
                day: '2-digit', 
                month: '2-digit',
                hour: '2-digit',
                minute: '2-digit'
            });
        }
    };

    const filterOptions = [
        { value: 'all', label: 'Todas', icon: 'List' },
        { value: 'adjustment', label: 'Ajustes', icon: 'Package' },
        { value: 'transfer', label: 'Transferencias', icon: 'ArrowRightLeft' },
        { value: 'receipt', label: 'Recepción', icon: 'Truck' },
        { value: 'sale', label: 'Ventas', icon: 'ShoppingCart' } // Mapeado a reason 'SALE'
    ];

    const filteredActivities = filter === 'all' 
        ? normalizedActivities
        : normalizedActivities.filter(activity => activity?.type === filter);

    // --- Renderizado con manejo de estado de carga y error ---

    return (
        <div className="bg-card border border-border rounded-lg p-6 h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-semibold text-foreground">Actividad Reciente</h3>
                <div className="flex items-center space-x-2">
                    <Button variant="ghost" size="sm" onClick={refetch} disabled={loading} title="Recargar actividad">
                         <Icon name="RefreshCw" size={16} className={loading ? "animate-spin mr-1" : "mr-1"} />
                         {loading ? "Cargando..." : "Recargar"}
                    </Button>
                </div>
            </div>
            
            <div className="flex items-center space-x-2 mb-4">
                {filterOptions?.slice(0, 3)?.map((option) => (
                    <Button
                        key={option?.value}
                        variant={filter === option?.value ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setFilter(option?.value)}
                        disabled={loading}
                    >
                        <Icon name={option?.icon} size={14} className="mr-1" />
                        {option?.label}
                    </Button>
                ))}
            </div>


            <div className="flex-1 space-y-4 overflow-y-auto pr-2">
                {loading && <div className="text-center p-8 text-muted-foreground">Cargando actividad...</div>}
                {error && <div className="text-center p-8 text-error">Error al cargar la actividad.</div>}

                {!loading && filteredActivities.length > 0 && filteredActivities.map((activity) => (
                    <div 
                        key={activity?.id}
                        className="flex items-start space-x-4 p-3 rounded-lg hover:bg-muted/50 transition-micro"
                    >
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${getBgColor(activity?.color)}`}>
                            <Icon name={activity?.icon} size={18} className={getIconColor(activity?.color)} />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-1">
                                <h4 className="font-medium text-foreground text-sm">{activity?.title}</h4>
                                <span className="text-xs text-muted-foreground flex-shrink-0">
                                    {formatTime(activity?.timestamp)} 
                                </span>
                            </div>
                            
                            <p className="text-sm text-muted-foreground mb-1 truncate">{activity?.description}</p>
                            
                            <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center space-x-2 text-muted-foreground">
                                    <Icon name="User" size={12} />
                                    <span>{activity?.user}</span>
                                    <span>•</span>
                                    <Icon name="MapPin" size={12} />
                                    <span>{activity?.location}</span>
                                </div>
                                <span className={`font-medium ${getIconColor(activity?.color)}`}>
                                    {activity?.details}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}

                {!loading && filteredActivities.length === 0 && (
                     <div className="text-center p-8 text-muted-foreground">No hay movimientos recientes.</div>
                )}
            </div>

            <div className="mt-6 pt-4 border-t border-border flex-shrink-0">
                <Button variant="outline" className="w-full">
                    <Icon name="Clock" size={16} className="mr-2" />
                    Ver Historial Completo
                </Button>
            </div>
        </div>
    );
};

export default RecentActivityFeed;