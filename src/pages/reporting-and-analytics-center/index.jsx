import React, { useState } from "react";

// 🧩 Componentes principales
import ReportSidebar from "./components/ReportSidebar";
import DashboardTab from "./components/DashboardTab";
import CustomReportsTab from "./components/CustomReportsTab";
import ScheduledReportsTab from "./components/ScheduledReportsTab";
import FinancialReportsTab from "./components/FinancialReportsTab";
import InventoryAnalysisTab from "./components/InventoryAnalysisTab";

// 🧱 Componentes UI base
import Icon from "../../components/ui/AppIcon";
import Button from "../../components/ui/Button";

// 🪝 Hook de datos real
import useFetch from "../../hooks/useFetch";

// ============================================================================
// 🔧 FUNCIONES AUXILIARES
// ============================================================================
const formatDashboardData = (rawData) => {
  const CATEGORY_COLORS = {
    Electrónicos: "#1e40af",
    Ropa: "#0ea5e9",
    Hogar: "#059669",
    Otros: "#dc2626",
  };

  if (!rawData || rawData.error) {
    return {
      kpiCardsData: [],
      inventoryTrendData: [],
      categoryDistributionData: [],
    };
  }

  const totalValue = parseFloat(rawData.totalValue) || 0;
  const prevTotalValue = totalValue * 0.99;
  const changePercent = ((totalValue - prevTotalValue) / prevTotalValue) * 100;
  const isChangePositive = changePercent >= 0;

  return {
    kpiCardsData: [
      {
        title: "Valor Total Inventario",
        value: `€${totalValue.toFixed(2).replace(".", ",")}`,
        change: `${isChangePositive ? "+" : ""}${changePercent.toFixed(1)}%`,
        trend: isChangePositive ? "up" : "down",
        icon: "DollarSign",
        color: isChangePositive ? "text-success" : "text-error",
      },
      {
        title: "Rotación Promedio",
        value: `${(rawData.avgTurnover || 3.3).toFixed(1)}x`,
        change: "+0.2x",
        trend: "up",
        icon: "RotateCcw",
        color: "text-accent",
      },
      {
        title: "Stock Bajo Mínimo",
        value: rawData.lowStockCount || 0,
        change: rawData.lowStockCount || 0,
        trend: rawData.lowStockCount > 0 ? "up" : "down",
        icon: "AlertTriangle",
        color: "text-warning",
      },
      {
        title: "Productos Sin Movimiento",
        value: rawData.outOfMovementCount || 0,
        change: 0,
        trend: "down",
        icon: "Package",
        color: "text-error",
      },
    ],
    inventoryTrendData: rawData.inventoryTrendData || [],
    categoryDistributionData: (rawData.categoryDistribution || []).map((cat) => ({
      ...cat,
      color: CATEGORY_COLORS[cat.name] || CATEGORY_COLORS["Otros"],
    })),
  };
};

// ============================================================================
// 📅 DATOS INICIALES DE REPORTES PROGRAMADOS
// ============================================================================
const initialScheduledReports = [
  { id: "sched-1", name: "Reporte Semanal", nextRun: "Lun 20 Ene", status: "active", reportName: "Análisis de Stock" },
  { id: "sched-2", name: "Informe Rotación", nextRun: "01 Feb", status: "active", reportName: "Análisis de Rotación" },
  { id: "sched-3", name: "Alerta Stock", nextRun: "Diario", status: "paused", reportName: "Stock Crítico" },
];

// ============================================================================
// 🧭 TABS PRINCIPALES
// ============================================================================
const mainTabs = [
  { id: "dashboard", label: "Panel de Control", component: DashboardTab },
  { id: "custom-reports", label: "Reportes Personalizados", component: CustomReportsTab },
  { id: "scheduled-reports", label: "Reportes Programados", component: ScheduledReportsTab },
  { id: "inventory", label: "Análisis de Inventario", component: InventoryAnalysisTab },
  { id: "financial", label: "Reportes Financieros", component: FinancialReportsTab },
];

// ============================================================================
// 🧠 COMPONENTE PRINCIPAL
// ============================================================================
const ReportingPage = () => {
  const { data: rawDashboardData, loading: loadingDashboard, error: errorDashboard } = useFetch("get_dashboard_metrics.php");
  const dashboardProps = formatDashboardData(rawDashboardData);

  const [savedReports, setSavedReports] = useState([]);
  const [exportedReports, setExportedReports] = useState([]);
  const [scheduledReports, setScheduledReports] = useState(initialScheduledReports);

  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("dashboard");
  const [selectedTab, setSelectedTab] = useState("dashboard");

  // ========================================================================
  // ⚙️ FUNCIONES DE INTERACCIÓN
  // ============================================================================
  const handleExportData = () => {
    const newExport = {
      id: `exp-${Date.now()}`,
      name: `Exportación - ${new Date().toLocaleDateString()} (${new Date().toLocaleTimeString()})`,
      date: new Date().toLocaleTimeString(),
    };
    setExportedReports((prev) => [newExport, ...prev.slice(0, 4)]);
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    setSelectedTab(categoryId);
  };

  const handleTabSelect = (tabId) => setSelectedTab(tabId);

  // ========================================================================
  // 📊 RENDER PRINCIPAL DE CONTENIDO
  // ============================================================================
  const renderContent = () => {
    if (loadingDashboard) {
      return (
        <div className="p-6 text-center py-20">
          <Icon name="Loader" size={32} className="mx-auto text-primary animate-spin mb-3" />
          <p className="text-muted-foreground">Cargando datos reales del inventario...</p>
        </div>
      );
    }

    if (errorDashboard || (rawDashboardData && rawDashboardData.error)) {
      return (
        <div className="p-6 text-center py-20 bg-red-50 border border-red-300 rounded-lg">
          <Icon name="AlertTriangle" size={32} className="mx-auto text-error mb-3" />
          <h3 className="text-lg font-bold text-error">Error al sincronizar con la Base de Datos</h3>
          <p className="text-sm text-error/80">
            Revisa el archivo PHP <code>get_dashboard_metrics.php</code> o la conexión a tu API.
          </p>
        </div>
      );
    }

    switch (selectedTab) {
      case "dashboard":
        return (
          <DashboardTab
            onDrillDown={console.log}
            kpiCardsData={dashboardProps.kpiCardsData}
            inventoryTrendData={dashboardProps.inventoryTrendData}
            categoryDistributionData={dashboardProps.categoryDistributionData}
          />
        );
      case "custom-reports":
        return <CustomReportsTab />;
      case "scheduled-reports":
        return <ScheduledReportsTab scheduledReportsData={scheduledReports} />;
      case "inventory":
        return <InventoryAnalysisTab />;
      case "financial":
        return (
          <div className="p-6">
            <h2 className="text-2xl font-bold">Reportes Financieros</h2>
            <p className="text-muted-foreground">
              Aún no tienes esta opción activa — aparecerá cuando habilites ventas o movimientos financieros.
            </p>
          </div>
        );
      default:
        return <DashboardTab {...dashboardProps} />;
    }
  };

  // ========================================================================
  // 🖥️ RENDER FINAL
  // ============================================================================
  return (
    <div className="flex h-[calc(100vh-64px)] overflow-hidden bg-background">
      <ReportSidebar
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        selectedCategory={selectedCategory}
        onCategorySelect={handleCategorySelect}
        savedReports={savedReports}
        scheduledReports={scheduledReports}
        exportedReports={exportedReports}
        onReportSelect={console.log}
      />

      <div className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Centro de Reportes y Análisis</h1>
              <p className="text-muted-foreground">
                Insights inteligentes y reportes automatizados para optimizar tu inventario.
              </p>
            </div>

            <div className="flex items-center space-x-3">
              <Button variant="outline" iconName="Download" iconPosition="left" onClick={handleExportData}>
                Exportar Datos
              </Button>
              <Button variant="outline" iconName="Settings" iconPosition="left">
                Configuración
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-border">
            {mainTabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => handleTabSelect(tab.id)}
                className={`py-2 px-4 text-sm font-medium transition-colors duration-150 ${
                  selectedTab === tab.id
                    ? "text-primary border-b-2 border-primary"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Contenido dinámico */}
          <div className="pt-4">{renderContent()}</div>
        </div>
      </div>
    </div>
  );
};

export default ReportingPage;
