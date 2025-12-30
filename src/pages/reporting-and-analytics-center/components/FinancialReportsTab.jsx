import React from "react";
import Icon from "../../../components/ui/AppIcon";

const FinancialReportsTab = () => {
  return (
    <div className="p-6 bg-background rounded-xl shadow space-y-6 text-center">
      <Icon name="DollarSign" size={40} className="text-primary mx-auto" />
      <h2 className="text-2xl font-bold text-foreground">
        💰 Reportes Financieros
      </h2>
      <p className="text-muted-foreground max-w-md mx-auto">
        Esta sección estará disponible pronto. Aquí podrás generar reportes
        sobre ventas, ingresos y márgenes una vez se habilite el módulo de
        movimientos y ventas.
      </p>
    </div>
  );
};

export default FinancialReportsTab;
