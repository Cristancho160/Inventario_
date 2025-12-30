import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import Icon from './AppIcon.jsx';
import Button from './Button';
import useFetch from '../../hooks/useFetch'; // Asegúrate que la ruta a tu hook sea correcta
import { Loader2 } from 'lucide-react';

// Pequeño componente para mostrar los contadores con estado de carga
const StatCounter = ({ isLoading, count }) => {
  // Si el contador es nulo o indefinido (porque los datos aún no llegan), muestra 0
  const displayCount = count ?? 0;
  if (isLoading) {
    return <Loader2 className="animate-spin h-4 w-4 text-muted-foreground" />;
  }
  return <span className="font-medium">{displayCount}</span>;
};


const Sidebar = ({ isCollapsed = false, onToggleCollapse, user }) => {
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Usamos tu hook useFetch. En el primer render, 'stats' será `null`.
  const { data: stats, loading: isLoading } = useFetch("http://localhost/Inventario/inventorypro_api/api/get_summary.php");


  // Se define aquí para poder acceder a 'stats' dinámicamente
  const navigationItems = [
    {
      label: 'Dashboard',
      path: '/dashboard',
      icon: 'LayoutDashboard',
      description: 'Overview & KPIs'
    },
    {
      label: 'Products',
      path: '/products',
      icon: 'Package',
      description: 'Manage inventory items',
      children: [
        // CAMBIO CLAVE: Usamos `stats?.totalProducts`
        // El `?` pregunta si `stats` existe ANTES de intentar leer `totalProducts`.
        // Si `stats` es `null`, toda la expresión devuelve `undefined` sin causar un error.
        { label: 'All Products', path: '/products', count: stats?.totalProducts },
        { label: 'Categories', path: '/categories' }
      ]
    },
    {
      label: 'Inventory',
      path: '/inventory',
      icon: 'Warehouse',
      description: 'Stock levels & tracking'
    },
    {
      label: 'Reports',
      path: '/reports',
      icon: 'BarChart3',
      description: 'Analytics & insights'
    }
  ];

  const handleMobileToggle = () => setIsMobileOpen(!isMobileOpen);
  const closeMobile = () => setIsMobileOpen(false);
  const isActiveRoute = (path) => {
    if (path === '/products') {
      return location?.pathname === path || location?.pathname === '/categories';
    }
    if (path === '/dashboard') {
      return location?.pathname === path || location?.pathname === '/';
    }
    return location?.pathname === path;
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className={`flex items-center px-6 py-4 border-b border-border ${isCollapsed ? 'justify-center px-4' : ''}`}>
        <Link to="/dashboard" className="flex items-center space-x-3" onClick={closeMobile}>
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
            <Icon name="Package" size={20} color="white" />
          </div>
          {!isCollapsed && (
            <span className="text-xl font-semibold text-foreground">TecnoStocks</span>
          )}
        </Link>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems?.map((item) => {
          const isActive = isActiveRoute(item?.path);
          const hasChildren = item?.children && item?.children?.length > 0;

          return (
            <div key={item?.path}>
              <Link
                to={item?.path}
                onClick={closeMobile}
                className={`flex items-center space-x-3 px-3 py-3 rounded-lg transition-micro group ${isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                  }`}
                title={isCollapsed ? item?.label : ''}
              >
                <Icon
                  name={item?.icon}
                  size={20}
                  className="flex-shrink-0"
                />
                {!isCollapsed && (
                  <div className="flex-1 min-w-0">
                    <div className="font-medium">{item?.label}</div>
                    <div className={`text-xs mt-0.5 ${isActive ? 'text-primary-foreground/80' : 'text-muted-foreground'
                      }`}>
                      {item?.description}
                    </div>
                  </div>
                )}
                {!isCollapsed && hasChildren && (
                  <Icon
                    name="ChevronRight"
                    size={16}
                    className={`transition-transform ${isActive ? 'rotate-90' : ''}`}
                  />
                )}
              </Link>
              {!isCollapsed && hasChildren && isActive && (
                <div className="ml-6 mt-2 space-y-1">
                  {item?.children?.map((child) => (
                    <Link key={child?.path} to={child?.path} onClick={closeMobile}
                      className={`flex items-center justify-between space-x-2 px-3 py-2 rounded-md text-sm transition-micro ${location?.pathname === child?.path
                        ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:text-foreground hover:bg-muted/50'
                        }`}
                    >
                      <div className="flex items-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-current opacity-60" />
                        <span className="ml-2">{child?.label}</span>
                      </div>
                      {child.label === 'All Products' && (
                        <span className="text-xs bg-muted/80 text-muted-foreground rounded-full px-2 py-0.5">
                          <StatCounter isLoading={isLoading} count={child.count} />
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {!isCollapsed && (
        <div className="px-4 py-4 border-t border-border">
          <h3 className="px-3 text-sm font-semibold text-foreground mb-3">Estadísticas</h3>
          <div className="px-3 space-y-2 text-sm text-muted-foreground">
            <div className="flex justify-between items-center">
              <span>Categorías Activas</span>
              {/* CAMBIO CLAVE: Se añade `?.` y un valor por defecto `|| 0` */}
              <strong className="text-foreground"><StatCounter isLoading={isLoading} count={stats?.activeCategories || 0} /></strong>
            </div>
            <div className="flex justify-between items-center">
              <span>Sin Categoría</span>
              <strong className={!isLoading && stats?.uncategorizedProducts > 0 ? 'text-destructive' : 'text-foreground'}>
                <StatCounter isLoading={isLoading} count={stats?.uncategorizedProducts || 0} />
              </strong>
            </div>
          </div>
        </div>
      )}

      <div className="px-4 py-4 border-t border-border mt-auto">
        <Button variant="ghost" size="sm" onClick={onToggleCollapse} className={`w-full ${isCollapsed ? 'px-2' : ''}`}>
          <Icon name={isCollapsed ? "ChevronRight" : "ChevronLeft"} size={16} />
          {!isCollapsed && <span className="ml-2">Collapse</span>}
        </Button>
      </div>
    </div>
  );

  return (
    <>
      <aside className={`hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-100 lg:flex-col bg-card border-r border-border transition-all duration-300 ${isCollapsed ? 'lg:w-20' : 'lg:w-80'
        }`}>
        <SidebarContent />
      </aside>
      {isMobileOpen && (
        <div className="lg:hidden fixed inset-0 z-100 bg-background/80 backdrop-blur-sm" onClick={closeMobile}>
          <aside className="fixed inset-y-0 left-0 w-80 bg-card border-r border-border animate-slide-in" onClick={(e) => e?.stopPropagation()}>
            <SidebarContent />
          </aside>
        </div>
      )}
      <Button variant="ghost" size="icon" onClick={handleMobileToggle} className="lg:hidden fixed top-4 left-4 z-90 bg-card border border-border">
        <Icon name="Menu" size={20} />
      </Button>
    </>
  );
};

export default Sidebar;