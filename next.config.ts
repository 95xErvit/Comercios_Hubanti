import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // La carpeta Proyectos tiene otro package-lock.json; fijamos la raíz en este proyecto.
  turbopack: {
    root: path.join(__dirname),
  },
  // La galería de plantillas (luego "Disposiciones") ahora se llama "Temas".
  async redirects() {
    return [
      { source: "/admin/plantillas", destination: "/admin/temas", permanent: true },
      { source: "/admin/disposiciones", destination: "/admin/temas", permanent: true },
    ];
  },
};

export default nextConfig;
