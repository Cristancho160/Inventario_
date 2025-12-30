import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import useFetch from "../../../hooks/useFetch";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/AppIcon";

const CustomReportsTab = () => {
  const { data, loading, error } = useFetch("get_scheduled_reports_data.php");

  const [reportTitle, setReportTitle] = useState("");
  const [selectedMetrics, setSelectedMetrics] = useState({
    totalValue: true,
    avgTurnover: true,
    lowStockCount: true,
    outOfMovementCount: true,
  });
  const [showToast, setShowToast] = useState(false);

  // 🔹 Generar PDF personalizado
  const handleGeneratePDF = () => {
    if (!data) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // ✅ Fuente estándar que soporta caracteres latinos
    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.text(`${reportTitle || "Reporte Personalizado"}`, 14, 20);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 30);

    const tableBody = [];
    if (selectedMetrics.totalValue)
      tableBody.push(["Valor Total del Inventario", `€${Number(data.totalValue).toFixed(2)}`]);
    if (selectedMetrics.avgTurnover)
      tableBody.push(["Rotación Promedio", `${data.avgTurnover}x`]);
    if (selectedMetrics.lowStockCount)
      tableBody.push(["Productos con Bajo Stock", data.lowStockCount]);
    if (selectedMetrics.outOfMovementCount)
      tableBody.push(["Sin Movimiento (90 días)", data.outOfMovementCount]);

    autoTable(doc, {
      head: [["Métrica", "Valor"]],
      body: tableBody,
      startY: 40,
    });

    // ✅ Distribución por categoría
    if (Array.isArray(data.categories) && data.categories.length > 0) {
      const lastY = doc.lastAutoTable ? doc.lastAutoTable.finalY : 60;
      doc.setFontSize(12);
      doc.text("Distribución por Categoría", 14, lastY + 15);

      autoTable(doc, {
        startY: lastY + 20,
        head: [["Categoría", "Valor (€)"]],
        body: data.categories.map((c) => [
          c.category_name,
          `€${Number(c.category_value || 0).toFixed(2)}`,
        ]),
      });
    }

    // ✅ Pie de página
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("InventarioPro © 2025", doc.internal.pageSize.getWidth() / 2, pageHeight - 10, {
      align: "center",
    });

    // ✅ Guardar PDF con nombre limpio
    const cleanTitle = (reportTitle || "Reporte de Inventario")
      .replace(/[^\w\sáéíóúÁÉÍÓÚñÑ]/g, "")
      .trim()
      .replace(/\s+/g, "_");

    doc.save(`${cleanTitle}_${new Date().toLocaleDateString()}.pdf`);

    // ✅ Toast de confirmación
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };


  // Cargar título por defecto
  useEffect(() => {
    if (data && !reportTitle) {
      setReportTitle("Reporte de Inventario General");
    }
  }, [data]);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64">
        <Icon name="Loader" className="animate-spin text-primary" size={24} />
        <span className="ml-2">Cargando datos en tiempo real...</span>
      </div>
    );

  if (error)
    return (
      <div className="text-center text-red-500">
        ⚠️ Error al cargar los datos del reporte.
      </div>
    );

  return (
    <div className="relative p-6 bg-background rounded-xl shadow space-y-6">
      {/* ✅ Toast de confirmación */}
      {showToast && (
        <div className="absolute top-4 right-4 bg-green-600 text-white px-4 py-2 rounded-lg shadow-lg animate-fadeIn">
          ✅ Reporte exportado correctamente
        </div>
      )}

      <div>
        <h2 className="text-2xl font-bold text-foreground mb-2">📋 Reportes Personalizados</h2>
        <p className="text-muted-foreground">
          Genera reportes personalizados en PDF con la información más relevante del inventario.
        </p>
      </div>

      {/* Formulario de personalización */}
      <div className="grid md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Título del Reporte</label>
          <input
            type="text"
            placeholder="Ej: Reporte de Inventario Semanal"
            className="mt-1 w-full border border-border rounded-lg px-3 py-2 bg-card text-foreground"
            value={reportTitle}
            onChange={(e) => setReportTitle(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium">Métricas a incluir</label>
          <div className="flex flex-col mt-1 space-y-2 bg-card border border-border rounded-lg p-2">
            {Object.keys(selectedMetrics).map((key) => (
              <label key={key} className="flex items-center space-x-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedMetrics[key]}
                  onChange={() =>
                    setSelectedMetrics((prev) => ({
                      ...prev,
                      [key]: !prev[key],
                    }))
                  }
                />
                <span>
                  {key === "totalValue" && "Valor Total"}
                  {key === "avgTurnover" && "Rotación Promedio"}
                  {key === "lowStockCount" && "Bajo Stock"}
                  {key === "outOfMovementCount" && "Sin Movimiento"}
                </span>
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Vista previa de datos */}
      {data && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
          <div className="p-4 bg-card rounded-xl border border-border shadow-sm text-center">
            <h4 className="text-sm text-muted-foreground">Valor Total</h4>
            <p className="text-lg font-bold text-green-600">
              €{Number(data.totalValue).toFixed(2)}
            </p>
          </div>

          <div className="p-4 bg-card rounded-xl border border-border shadow-sm text-center">
            <h4 className="text-sm text-muted-foreground">Rotación Promedio</h4>
            <p className="text-lg font-bold text-blue-600">{data.avgTurnover}x</p>
          </div>

          <div className="p-4 bg-card rounded-xl border border-border shadow-sm text-center">
            <h4 className="text-sm text-muted-foreground">Bajo Stock</h4>
            <p className="text-lg font-bold text-orange-600">{data.lowStockCount}</p>
          </div>

          <div className="p-4 bg-card rounded-xl border border-border shadow-sm text-center">
            <h4 className="text-sm text-muted-foreground">Sin Movimiento</h4>
            <p className="text-lg font-bold text-red-600">{data.outOfMovementCount}</p>
          </div>
        </div>
      )}

      {/* Botón para generar PDF */}
      <div className="flex justify-end pt-4 border-t border-border">
        <Button iconName="Download" onClick={handleGeneratePDF}>
          Guardar y Exportar Reporte
        </Button>
      </div>
    </div>
  );
};

export default CustomReportsTab;
