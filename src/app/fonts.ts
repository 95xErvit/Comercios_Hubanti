import {
  Caveat,
  Cormorant_Garamond,
  DM_Sans,
  DM_Serif_Display,
  Fraunces,
  Inter,
  Lora,
  Montserrat,
  Nunito,
  Oswald,
  Playfair_Display,
  Poppins,
  Quicksand,
  Space_Grotesk,
  Work_Sans,
} from "next/font/google";

/**
 * Fuentes del sistema de diseño Hubanti (Figma: Inter para cuerpo, Montserrat para títulos,
 * Poppins en el pie de página) y las de las tipografías que elige cada comercio.
 * Las de los comercios no se precargan (preload: false): el navegador las descarga solo si el sitio las usa.
 * next/font exige las opciones escritas en cada llamada.
 */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const montserrat = Montserrat({ subsets: ["latin"], variable: "--font-montserrat", display: "swap" });
const poppins = Poppins({ subsets: ["latin"], weight: ["400"], variable: "--font-poppins", display: "swap" });

const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-playfair" });
const lora = Lora({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-lora" });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-nunito" });
const dmSerif = DM_Serif_Display({ subsets: ["latin"], display: "swap", preload: false, weight: ["400"], variable: "--font-dm-serif" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-dm-sans" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-space-grotesk" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, weight: ["500", "600"], variable: "--font-cormorant" });
const caveat = Caveat({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-caveat" });
const oswald = Oswald({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-oswald" });
const quicksand = Quicksand({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-quicksand" });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-fraunces" });
const workSans = Work_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--font-work-sans" });

export const fontVariables = [
  inter,
  montserrat,
  poppins,
  playfair,
  lora,
  nunito,
  dmSerif,
  dmSans,
  spaceGrotesk,
  cormorant,
  caveat,
  oswald,
  quicksand,
  fraunces,
  workSans,
]
  .map((font) => font.variable)
  .join(" ");
