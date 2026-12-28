import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // La carpeta Proyectos tiene otro package-lock.json; fijamos la raíz en este proyecto.
  turbopack: {
    root: path.join(__dirname),
  },
  // La galería de plantillas ahora se llama "Disposiciones".
  async redirects() {
    return [{ source: "/admin/plantillas", destination: "/admin/disposiciones", permanent: true }];
  },
};

export default nextConfig;
