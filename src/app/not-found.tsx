import { PublicFooter } from "@/components/marketing/PublicFooter";
import { PublicHeader } from "@/components/marketing/PublicHeader";
import { ButtonLink } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <>
      <PublicHeader />
      <main className="mx-auto flex min-h-[60vh] max-w-[1612px] flex-col items-start justify-center gap-6 px-5 py-20 sm:px-10 xl:px-[120px]">
        <h1 className="font-titulo text-[28px] leading-tight sm:text-[34px] font-semibold text-gris-900">No encontramos esta página</h1>
        <p className="text-base text-gris-700">Puede que la dirección esté mal escrita o que la página aún no esté publicada.</p>
        <ButtonLink href="/" icon="arrow-left">Volver al inicio</ButtonLink>
      </main>
      <PublicFooter />
    </>
  );
}
