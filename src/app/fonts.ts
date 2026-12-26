import { Inter, Lora, Montserrat, Nunito, Playfair_Display, Poppins } from "next/font/google";

/**
 * Fuentes del sistema de diseño Hubanti (Figma: Inter para cuerpo, Montserrat para títulos,
 * Poppins en el pie de página) y las de las tipografías que elige cada comercio.
 */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-poppins",
  display: "swap",
});
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora", display: "swap" });
const nunito = Nunito({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });

export const fontVariables = [inter, montserrat, poppins, playfair, lora, nunito]
  .map((font) => font.variable)
  .join(" ");
