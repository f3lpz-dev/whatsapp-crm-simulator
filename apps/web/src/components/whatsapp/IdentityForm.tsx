import { useState, type FormEvent } from "react";
import { isValidPhone, normalizePhone } from "../../lib/phone";
import type { Identity } from "./identity";

type Props = {
  onIdentify: (identity: Identity) => void;
};

type Errors = { name?: string; phone?: string };

export function IdentityForm({ onIdentify }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const newErrors: Errors = {};
    if (name.trim() === "") {
      newErrors.name = "Informe o seu nome";
    }
    if (!isValidPhone(phone)) {
      newErrors.phone =
        "Telefone inválido: use DDI + DDD + número, ex.: 5511900000001";
    }

    setErrors(newErrors);
    if (newErrors.name || newErrors.phone) return;

    onIdentify({ name: name.trim(), phone: normalizePhone(phone) });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-1 flex-col justify-center gap-5 px-8"
    >
      <div className="text-center">
        <h1 className="text-xl font-bold text-gray-900">
          Simulador de WhatsApp
        </h1>
        <p className="mt-1 text-sm text-gray-600">
          Informe quem é você para começar
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="name" className="text-sm font-semibold text-gray-800">
          Nome
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          aria-invalid={Boolean(errors.name)}
          aria-describedby={errors.name ? "name-error" : undefined}
          autoComplete="name"
          className={inputClass(Boolean(errors.name))}
        />
        {errors.name && (
          <p id="name-error" className="text-sm text-red-700">
            {errors.name}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="phone" className="text-sm font-semibold text-gray-800">
          Telefone (com DDI)
        </label>
        <input
          id="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="5511900000001"
          inputMode="tel"
          autoComplete="tel"
          aria-invalid={Boolean(errors.phone)}
          aria-describedby={errors.phone ? "phone-error" : "phone-hint"}
          className={inputClass(Boolean(errors.phone))}
        />
        {errors.phone ? (
          <p id="phone-error" className="text-sm text-red-700">
            {errors.phone}
          </p>
        ) : (
          <p id="phone-hint" className="text-xs text-gray-500">
            Ex.: 5511900000001 (55 = Brasil, 11 = DDD)
          </p>
        )}
      </div>

      <button
        type="submit"
        className="rounded-full bg-emerald-600 py-2.5 font-semibold text-white hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-700"
      >
        Entrar
      </button>
    </form>
  );
}

function inputClass(hasError: boolean) {
  return `rounded-md border px-3 py-2 text-gray-900 outline-none focus:ring-2 ${
    hasError
      ? "border-red-600 focus:ring-red-300"
      : "border-gray-300 focus:ring-emerald-300"
  }`;
}
