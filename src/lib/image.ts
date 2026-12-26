/**
 * Lee una imagen elegida por el comercio y la reduce antes de guardarla en el navegador,
 * para no llenar el almacenamiento local. Devuelve un data URL en JPEG.
 */
export async function readImage(file: File, maxSize = 1200): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("El archivo no es una imagen.");

  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("No pudimos leer la imagen."));
      element.src = url;
    });

    const ratio = Math.min(1, maxSize / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * ratio);
    canvas.height = Math.round(image.height * ratio);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("No pudimos procesar la imagen.");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.82);
  } finally {
    URL.revokeObjectURL(url);
  }
}
