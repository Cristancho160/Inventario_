import React, { useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import ProjectRoutes from './Routes'; 
import Sidebar from './components/ui/Sidebar';
import Header from './components/ui/Header'; 

function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const user = {
    name: "Cristian",
    email: "cristian@inventorypro.com",
    role: "Administrador"
  };
  const notifications = [];

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-100">
        <Sidebar
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
          user={user}
        />
        <Header
          user={user}
          onLogout={() => console.log('Logout')}
          notifications={notifications}
        />
        <main className={`transition-all duration-300 ${
          sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-80'
        } pt-16`}>
          <ProjectRoutes />
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
