/** Se vuelve a montar en cada navegación del panel: cada pantalla entra con un fundido suave. */
export default function PanelTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animar-pagina">{children}</div>;
}
