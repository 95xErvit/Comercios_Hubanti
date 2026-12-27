import Image from "next/image";
import Link from "next/link";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { retraso } from "@/lib/motion";
import { Icon, type IconName } from "@/components/ui/Icon";

const socials: { name: IconName; label: string; href: string }[] = [
  { name: "facebook", label: "Facebook de Hubanti", href: "https://facebook.com" },
  { name: "x-twitter", label: "X de Hubanti", href: "https://x.com" },
  { name: "instagram", label: "Instagram de Hubanti", href: "https://instagram.com" },
];

/** Pie de página del Figma: verde oscuro, Poppins 18, íconos sociales y logo claro. */
export function PublicFooter() {
  return (
    <footer id="contacto" className="bg-verde-oscuro px-5 py-8 font-pie text-beige">
      <div className="mx-auto flex max-w-[1372px] flex-col items-center gap-4 text-center">
        <nav aria-label="Legal" data-revelar="" className="flex flex-wrap justify-center gap-x-8 gap-y-1 text-[15px] md:text-base">
          <Link href="/terminos" className="leading-10 hover:underline focus-visible:outline-2 focus-visible:outline-beige">
            Términos y condiciones
          </Link>
          <a href="mailto:hola@hubanti.co" className="leading-10 hover:underline focus-visible:outline-2 focus-visible:outline-beige">
            Contacto
          </a>
        </nav>
        <ul data-revelar="" style={retraso(120)} className="flex gap-4">
          {socials.map((social) => (
            <li key={social.name}>
              <a
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={social.label}
                className="block rounded text-verde-claro transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-beige"
              >
                <Icon name={social.name} className="size-6" />
              </a>
            </li>
          ))}
        </ul>
        <div data-revelar="" style={retraso(240)} className="flex flex-col items-center gap-x-8 gap-y-2 sm:flex-row sm:items-end">
          <Image src="/brand/logo-hubanti-claro.png" alt="Hubanti" width={1266} height={304} className="h-6 w-auto" />
          <p className="text-sm sm:text-base sm:leading-10">© 2026 Hubanti. Todos los derechos reservados.</p>
        </div>
      </div>
      {/* Activa las entradas por scroll de toda la página que usa este pie. */}
      <ScrollReveal />
    </footer>
  );
}
