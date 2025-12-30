import React, { useState, useEffect } from "react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import useFetch from "../../../hooks/useFetch";
import Button from "../../../components/ui/Button";
import Icon from "../../../components/ui/AppIcon";

const ScheduledReportsTab = ({ scheduledReportsData = [] }) => {
  const { data, loading, error } = useFetch("get_scheduled_reports_data.php");

  const [scheduledReports, setScheduledReports] = useState([]);
  const [newName, setNewName] = useState("");
  const [frequency, setFrequency] = useState("daily");

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("scheduledReports") || "[]");
    setScheduledReports(stored.length ? stored : scheduledReportsData);
  }, []);

  useEffect(() => {
    localStorage.setItem("scheduledReports", JSON.stringify(scheduledReports));
  }, [scheduledReports]);

  // ✅ Generar PDF profesional igual que en CustomReports
  const generatePDF = (reportName) => {
    if (!data) return;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(14);
    doc.text(`${reportName}`, 14, 20);
    doc.setFontSize(10);
    doc.text(`Generado: ${new Date().toLocaleString()}`, 14, 30);

    // 📊 Tabla principal
    const tableBody = [
      ["Valor Total del Inventario", `€${Number(data.totalValue).toFixed(2)}`],
      ["Rotación Promedio", `${data.avgTurnover}x`],
      ["Productos con Bajo Stock", data.lowStockCount],
      ["Sin Movimiento (90 días)", data.outOfMovementCount],
    ];

    autoTable(doc, {
      head: [["Métrica", "Valor"]],
      body: tableBody,
      startY: 40,
    });

    // 📂 Distribución por categoría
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

    // 🧾 Pie de página
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text("InventarioPro © 2025", doc.internal.pageSize.getWidth() / 2, pageHeight - 10, {
      align: "center",
    });

    // 🧹 Nombre limpio del archivo
    const cleanTitle = (reportName || "Reporte_Programado")
      .replace(/[^\w\sáéíóúÁÉÍÓÚñÑ]/g, "")
      .trim()
      .replace(/\s+/g, "_");

    doc.save(`${cleanTitle}_${new Date().toLocaleDateString()}.pdf`);
  };

  const handleAddSchedule = () => {
    if (!newName) return;

    const newReport = {
      id: Date.now(),
      name: newName,
      frequency,
      createdAt: new Date(),
    };

    setScheduledReports((prev) => [newReport, ...prev]);
    generatePDF(newName);
    setNewName("");
  };

  const handleRunNow = (report) => {
    generatePDF(report.name);
  };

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
        ⚠️ Error al obtener los datos del inventario.
      </div>
    );

  return (
    <div className="p-6 space-y-6 bg-background rounded-xl shadow">
      <div>
        <h2 className="text-2xl font-bold mb-2 text-foreground">📅 Reportes Programados</h2>
        <p className="text-muted-foreground">
          Crea reportes automáticos que se descargan en PDF según tu frecuencia preferida.
        </p>
      </div>

      {/* 📝 Crear nuevo reporte */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium">Nombre del Reporte</label>
          <input
            type="text"
            placeholder="Ej: Informe Semanal"
            className="mt-1 w-full border border-border rounded-lg px-3 py-2 bg-card text-foreground"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
          />
        </div>

        <div>
          <label className="text-sm font-medium">Frecuencia</label>
          <select
            className="mt-1 w-full border border-border rounded-lg px-3 py-2 bg-card text-foreground"
            value={frequency}
            onChange={(e) => setFrequency(e.target.value)}
          >
            <option value="daily">Diario</option>
            <option value="weekly">Semanal</option>
            <option value="monthly">Mensual</option>
          </select>
        </div>
      </div>

      <div className="flex justify-end">
        <Button iconName="Plus" onClick={handleAddSchedule}>
          Agregar Reporte
        </Button>
      </div>

      {/* 📋 Lista de reportes programados */}
      <div className="border-t border-border pt-4">
        <h3 className="text-lg font-semibold mb-3">Mis Reportes Programados</h3>
        {scheduledReports.length === 0 ? (
          <p className="text-muted-foreground">No tienes reportes programados.</p>
        ) : (
          <ul className="divide-y divide-border">
            {scheduledReports.map((report) => (
              <li key={report.id} className="py-3 flex items-center justify-between">
                <div>
                  <p className="font-medium text-foreground">{report.name}</p>
                  <p className="text-sm text-muted-foreground">
                    Frecuencia: {report.frequency}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  iconName="Download"
                  onClick={() => handleRunNow(report)}
                >
                  Exportar Ahora
                </Button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ScheduledReportsTab;
