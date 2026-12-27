"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { usePanel } from "@/components/panel/PanelProvider";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/Field";
import { Icon, type IconName } from "@/components/ui/Icon";
import { Modal } from "@/components/ui/Modal";
import { ownerDisplayName, ownerOf } from "@/lib/account";
import { getPlan } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { readImage } from "@/lib/image";
import type { Owner } from "@/lib/types";

type Dialog = "perfil" | "acceso" | null;

const EMAIL = /^\S+@\S+\.\S+$/;

/**
 * Menú de la cuenta (los tres puntos junto a las notificaciones):
 * Mi perfil, Acceso y seguridad, Mi plan y Cerrar sesión.
 */
export function AccountMenu() {
  const router = useRouter();
  const { account, site, openPlans } = usePanel();
  const owner = ownerOf(account);
  const [open, setOpen] = useState(false);
  const [dialog, setDialog] = useState<Dialog>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const name = ownerDisplayName(account, site.profile.name);

  // Clic fuera o Escape cierran el menú; al abrir, el foco pasa a la primera opción.
  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  const onMenuKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const items = [...(menuRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const index = items.indexOf(document.activeElement as HTMLElement);
    if (event.key === "Escape") {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
      items[next]?.focus();
    } else if (event.key === "Tab") {
      setOpen(false);
    }
  };

  const choose = (action: () => void) => {
    setOpen(false);
    action();
  };

  const items: { label: string; icon: IconName; onSelect: () => void; danger?: boolean }[] = [
    { label: "Mi perfil", icon: "user", onSelect: () => setDialog("perfil") },
    { label: "Acceso y seguridad", icon: "key", onSelect: () => setDialog("acceso") },
    { label: "Mi plan", icon: "rocket-launch", onSelect: () => openPlans() },
  ];

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label="Opciones de la cuenta"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "grid size-9 place-items-center rounded-full transition-colors hover:bg-gris-150 focus-visible:outline-2 focus-visible:outline-verde",
          open && "bg-gris-150",
        )}
      >
        <Image src="/icons/more.svg" alt="" width={24} height={24} />
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Cuenta"
          onKeyDown={onMenuKey}
          className="menu-entra absolute top-[calc(100%+8px)] right-0 z-40 flex w-[264px] flex-col rounded-xl border border-gris-150 bg-white p-2 shadow-[0_18px_40px_-18px_rgb(43_44_43/0.45)]"
        >
          <div className="flex items-center gap-3 px-2.5 pt-2 pb-3">
            <Avatar owner={owner} fallback={site.profile.name} className="size-10 text-base" />
            <div className="flex min-w-0 flex-col gap-0.5">
              <span className="truncate text-sm font-semibold text-gris-900">{name}</span>
              <span className="truncate text-xs text-gris-700">{owner.loginEmail || owner.email || `Plan ${getPlan(account.plan).name}`}</span>
            </div>
          </div>
          <div className="mb-1 border-t border-gris-150" />
          {items.map((item) => (
            <MenuItem key={item.label} icon={item.icon} onSelect={() => choose(item.onSelect)}>
              {item.label}
            </MenuItem>
          ))}
          <div className="my-1 border-t border-gris-150" />
          <MenuItem icon="sign-out" danger onSelect={() => choose(() => router.push("/"))}>
            Cerrar sesión
          </MenuItem>
        </div>
      )}

      <ProfileModal open={dialog === "perfil"} onClose={() => setDialog(null)} />
      <AccessModal open={dialog === "acceso"} onClose={() => setDialog(null)} />
    </div>
  );
}

function MenuItem({ icon, danger, onSelect, children }: { icon: IconName; danger?: boolean; onSelect: () => void; children: string }) {
  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={onSelect}
      className={cn(
        "flex items-center gap-3 rounded-lg px-2.5 py-2.5 text-left text-sm transition-colors duration-150 outline-none",
        danger ? "text-peligro hover:bg-peligro/10 focus-visible:bg-peligro/10" : "text-gris-900 hover:bg-gris-100 focus-visible:bg-gris-100",
      )}
    >
      <Icon name={icon} className="size-[18px]" />
      {children}
    </button>
  );
}

/** Foto de la dueña o su inicial. */
export function Avatar({ owner, fallback, className }: { owner: Owner; fallback: string; className?: string }) {
  const initial = (owner.nickname || owner.firstName || fallback).trim().charAt(0).toUpperCase() || "H";
  return (
    <span aria-hidden="true" className={cn("grid shrink-0 place-items-center overflow-hidden rounded-full bg-avatar text-white", className)}>
      {owner.photo ? (
        // eslint-disable-next-line @next/next/no-img-element -- foto local de la dueña (data URL)
        <img src={owner.photo} alt="" className="size-full object-cover" />
      ) : (
        initial
      )}
    </span>
  );
}

/* ---------- Mi perfil ---------- */

function ProfileModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Mi perfil" description="Tus datos como dueña o dueño de la cuenta; tus clientes no los ven. Todos los campos son obligatorios, menos la foto y el nombre corto.">
      {open && <ProfileForm onClose={onClose} />}
    </Modal>
  );
}

type ProfileErrors = Partial<Record<"firstName" | "lastName" | "phone" | "email" | "birthDate" | "photo", string>>;

function ProfileForm({ onClose }: { onClose: () => void }) {
  const { account, site, updateOwner, showToast } = usePanel();
  const [form, setForm] = useState<Owner>(() => ownerOf(account));
  const [errors, setErrors] = useState<ProfileErrors>({});
  const today = new Date().toISOString().slice(0, 10);
  const set = (patch: Partial<Owner>) => setForm((current) => ({ ...current, ...patch }));

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const next: ProfileErrors = {};
    // Todo es obligatorio menos el nombre corto y la foto.
    if (!form.firstName.trim()) next.firstName = "Escribe tus nombres.";
    if (!form.lastName.trim()) next.lastName = "Escribe tus apellidos.";
    if (form.phone.replace(/\D/g, "").length !== 10) next.phone = "Escribe un celular de 10 dígitos.";
    if (!EMAIL.test(form.email.trim())) next.email = "Escribe un correo válido.";
    if (!form.birthDate) next.birthDate = "Elige tu fecha de nacimiento.";
    else if (form.birthDate > today) next.birthDate = "La fecha no puede ser futura.";
    setErrors(next);
    if (Object.keys(next).length) return;
    updateOwner({
      ...form,
      firstName: form.firstName.trim(),
      lastName: form.lastName.trim(),
      nickname: form.nickname.trim(),
      phone: form.phone.replace(/\D/g, ""),
      email: form.email.trim(),
    });
    showToast("Perfil actualizado");
    onClose();
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <Avatar owner={form} fallback={site.profile.name} className="size-20 text-2xl" />
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-gris-300 bg-white px-4 text-sm font-medium text-gris-900 transition-colors hover:border-gris-500 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-verde">
              <Icon name="camera" className="size-4" />
              {form.photo ? "Cambiar foto" : "Agregar foto"}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  event.target.value = "";
                  if (!file) return;
                  try {
                    set({ photo: await readImage(file, 400) });
                    setErrors((current) => ({ ...current, photo: undefined }));
                  } catch {
                    setErrors((current) => ({ ...current, photo: "Elige una imagen (JPG o PNG)." }));
                  }
                }}
              />
            </label>
            {form.photo && (
              <button
                type="button"
                onClick={() => set({ photo: "" })}
                className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm text-gris-700 transition-colors hover:bg-gris-100 hover:text-gris-900"
              >
                <Icon name="trash" className="size-4" />
                Quitar
              </button>
            )}
          </div>
          <p className={cn("text-xs", errors.photo ? "text-peligro" : "text-gris-700")} role={errors.photo ? "alert" : undefined}>
            {errors.photo ?? "Opcional. Una foto cuadrada se ve mejor."}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-x-4 gap-y-5">
        <TextField
          label="Nombres"
          autoComplete="given-name"
          placeholder="Tus nombres"
          required
          value={form.firstName}
          error={errors.firstName}
          onChange={(event) => set({ firstName: event.target.value })}
        />
        <TextField
          label="Apellidos"
          autoComplete="family-name"
          placeholder="Tus apellidos"
          required
          value={form.lastName}
          error={errors.lastName}
          onChange={(event) => set({ lastName: event.target.value })}
        />
        <TextField
          label="Nombre corto (opcional)"
          icon="smiley"
          autoComplete="nickname"
          placeholder="Como te dicen"
          hint="Así te mostramos en el panel. Si lo dejas vacío, usamos tu primer nombre y tu primer apellido."
          maxLength={20}
          value={form.nickname}
          onChange={(event) => set({ nickname: event.target.value })}
        />
        <TextField
          label="Fecha de nacimiento"
          icon="calendar"
          type="date"
          autoComplete="bday"
          max={today}
          required
          value={form.birthDate}
          error={errors.birthDate}
          onChange={(event) => set({ birthDate: event.target.value })}
        />
        <TextField
          label="Celular de contacto"
          icon="phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="300 000 0000"
          required
          value={form.phone}
          error={errors.phone}
          onChange={(event) => set({ phone: event.target.value })}
        />
        <TextField
          label="Correo"
          icon="envelope"
          type="email"
          autoComplete="email"
          placeholder="nombre@correo.com"
          required
          value={form.email}
          error={errors.email}
          onChange={(event) => set({ email: event.target.value })}
        />
      </div>

      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="check">
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}

/* ---------- Acceso y seguridad ---------- */

function AccessModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Modal open={open} onClose={onClose} title="Acceso y seguridad" description="El correo y la contraseña con los que entras a Hubanti.">
      {open && <AccessForm onClose={onClose} />}
    </Modal>
  );
}

type AccessErrors = Partial<Record<"loginEmail" | "current" | "password" | "confirm", string>>;

function AccessForm({ onClose }: { onClose: () => void }) {
  const { account, updateOwner, showToast } = usePanel();
  const owner = ownerOf(account);
  const [loginEmail, setLoginEmail] = useState(owner.loginEmail || owner.email);
  const [current, setCurrent] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<AccessErrors>({});

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const emailChanged = loginEmail.trim() !== (owner.loginEmail || owner.email);
    const next: AccessErrors = {};
    if (!EMAIL.test(loginEmail.trim())) next.loginEmail = "Escribe un correo válido.";
    if ((emailChanged || password) && !current) next.current = "Escribe tu contraseña actual para confirmar el cambio.";
    if (password && (password.length < 8 || !/\d/.test(password) || !/[a-zA-Z]/.test(password))) {
      next.password = "Usa al menos 8 caracteres, con letras y números.";
    }
    if (password && confirm !== password) next.confirm = "Las contraseñas no coinciden.";
    if (!emailChanged && !password) {
      onClose();
      return;
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    if (emailChanged) updateOwner({ loginEmail: loginEmail.trim() });
    showToast(password ? "Contraseña actualizada" : "Correo de acceso actualizado");
    onClose();
  };

  return (
    <form noValidate onSubmit={submit} className="flex flex-col gap-5">
      <TextField
        label="Correo de acceso"
        icon="envelope"
        type="email"
        autoComplete="username"
        value={loginEmail}
        error={errors.loginEmail}
        hint="Con este correo inicias sesión."
        onChange={(event) => setLoginEmail(event.target.value)}
      />
      <fieldset className="flex flex-col gap-5 rounded-lg border border-gris-150 p-4">
        <legend className="px-1 text-sm font-semibold text-gris-900">Cambiar contraseña</legend>
        <TextField
          label="Contraseña actual"
          icon="lock"
          type="password"
          autoComplete="current-password"
          value={current}
          error={errors.current}
          onChange={(event) => setCurrent(event.target.value)}
        />
        <div className="grid grid-cols-2 gap-4">
          <TextField
            label="Nueva contraseña"
            icon="key"
            type="password"
            autoComplete="new-password"
            value={password}
            error={errors.password}
            hint={errors.password ? undefined : "Mínimo 8 caracteres, con letras y números."}
            onChange={(event) => setPassword(event.target.value)}
          />
          <TextField
            label="Confirmar contraseña"
            icon="key"
            type="password"
            autoComplete="new-password"
            value={confirm}
            error={errors.confirm}
            onChange={(event) => setConfirm(event.target.value)}
          />
        </div>
      </fieldset>
      <p className="flex items-center gap-2 text-xs text-gris-700">
        <Icon name="lock" className="size-3.5" />
        Versión de prueba: la contraseña no se guarda en ningún lado.
      </p>
      <div className="flex flex-wrap justify-end gap-3">
        <Button variant="terciario" icon="x" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" icon="check">
          Guardar cambios
        </Button>
      </div>
    </form>
  );
}
