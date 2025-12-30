import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";
import tagger from "@dhiwise/component-tagger";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
    build: {
        outDir: "build",
        chunkSizeWarningLimit: 2000,
    },
    plugins: [tsconfigPaths(), react(), tagger()],
    server: {
        port: 4028,
        host: "0.0.0.0",
        strictPort: true,
        
        // --- CONFIGURACIÓN DEL PROXY FINAL Y DEFINITIVA ---
        proxy: {
          // Cualquier petición que empiece con '/inventorypro_api'
          '/inventorypro_api': {
            // será redirigida a la raíz de tu servidor XAMPP.
            target: 'http://localhost',
            
            // Esto es crucial para que la comunicación funcione.
            changeOrigin: true,
          }
        }
    },
    resolve: {
        alias: {
            '@': path.resolve(new URL('.', import.meta.url).pathname, './src'),
        },
    },
});