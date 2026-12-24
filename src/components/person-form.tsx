import { useState } from "react";
import { Button, Callout, Field, Modal, SelectInput, TextInput } from "@/components/ui";
import { CATEGORIES, uid, type Person } from "@/lib/trip-model";
import { useTripStore } from "@/lib/trip-store";
import { draftToPerson, emptyPersonDraft, personToDraft, validatePerson, type PersonDraft } from "@/lib/validate";

export function PersonDialog({
  open,
  person,
  onClose,
}: {
  open: boolean;
  person: Person | null;
  onClose: () => void;
}) {
  if (!open) return null;
  return <PersonForm key={person?.id ?? "nueva"} person={person} onClose={onClose} />;
}

function PersonForm({ person, onClose }: { person: Person | null; onClose: () => void }) {
  const addPerson = useTripStore((state) => state.addPerson);
  const updatePerson = useTripStore((state) => state.updatePerson);
  const [draft, setDraft] = useState<PersonDraft>(() => (person ? personToDraft(person) : emptyPersonDraft()));
  const [errors, setErrors] = useState<Record<string, string>>({});

  function save() {
    const nextErrors = validatePerson(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(first === "tramo" ? "scope-from" : `person-${first}`)?.focus();
      return;
    }
    const value = draftToPerson(draft, person?.id ?? uid());
    if (person) updatePerson(value);
    else addPerson(value);
    onClose();
  }

  return (
    <Modal
      open
      layout="sheet"
      onClose={onClose}
      title={person ? "Editar persona" : "Nueva persona"}
      description="Nombre obligatorio. Correo y teléfono son opcionales. La cobertura decide en qué cotizaciones entra por defecto."
    >
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-4 py-4 sm:px-6">
          <p className="text-sm text-muted">Los campos con * son obligatorios.</p>
          <Field label="Nombre" required error={errors.name} htmlFor="person-name">
            <TextInput
              id="person-name"
              value={draft.name}
              aria-invalid={Boolean(errors.name)}
              autoComplete="name"
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
            />
          </Field>
          <Field label="Correo" error={errors.email} htmlFor="person-email" hint="Opcional. Sirve para identificar a la persona, no se envía nada.">
            <TextInput
              id="person-email"
              inputMode="email"
              autoComplete="email"
              value={draft.email}
              aria-invalid={Boolean(errors.email)}
              onChange={(event) => setDraft({ ...draft, email: event.target.value })}
            />
          </Field>
          <Field label="Teléfono" error={errors.phone} htmlFor="person-phone" hint="Opcional.">
            <TextInput
              id="person-phone"
              inputMode="tel"
              autoComplete="tel"
              value={draft.phone}
              aria-invalid={Boolean(errors.phone)}
              onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
            />
          </Field>

          <fieldset className="grid gap-2">
            <legend className="text-sm font-medium text-ink">Cobertura en el viaje *</legend>
            <p className="text-sm text-pretty text-muted">
              Todo el viaje entra en cualquier cotización. Una categoría limita, por ejemplo, a solo vuelos. Un tramo
              cubre únicamente las cotizaciones cuyas fechas caen entre el inicio y el fin. Siempre puedes corregir
              persona por persona dentro de cada cotización. Cambiar esto no reescribe las que ya guardaste.
            </p>
            {(
              [
                ["todo", "Todo el viaje"],
                ["categoria", "Solo una categoría"],
                ["tramo", "Un tramo de fechas"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-card px-3">
                <input
                  type="radio"
                  name="scope"
                  checked={draft.scopeType === value}
                  onChange={() => setDraft({ ...draft, scopeType: value })}
                />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>

          {draft.scopeType === "categoria" ? (
            <Field label="Categoría" required htmlFor="person-category">
              <SelectInput
                id="person-category"
                value={draft.category}
                onChange={(event) =>
                  setDraft({ ...draft, category: event.target.value as PersonDraft["category"] })
                }
              >
                {CATEGORIES.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.label}
                  </option>
                ))}
              </SelectInput>
            </Field>
          ) : null}

          {draft.scopeType === "tramo" ? (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Desde" required error={errors.tramo} htmlFor="scope-from">
                <TextInput
                  id="scope-from"
                  type="date"
                  value={draft.from}
                  aria-invalid={Boolean(errors.tramo)}
                  onChange={(event) => setDraft({ ...draft, from: event.target.value })}
                />
              </Field>
              <Field label="Hasta" required htmlFor="scope-to">
                <TextInput
                  id="scope-to"
                  type="date"
                  value={draft.to}
                  aria-invalid={Boolean(errors.tramo)}
                  onChange={(event) => setDraft({ ...draft, to: event.target.value })}
                />
              </Field>
              <div className="sm:col-span-2">
                <Field label="Nombre del tramo" htmlFor="scope-label" hint="Opcional. Por ejemplo: Llega el domingo.">
                  <TextInput
                    id="scope-label"
                    value={draft.label}
                    onChange={(event) => setDraft({ ...draft, label: event.target.value })}
                  />
                </Field>
              </div>
            </div>
          ) : null}

          {Object.keys(errors).length > 0 ? (
            <Callout tone="clay">Revisa los campos marcados antes de guardar.</Callout>
          ) : null}
        </div>
        <div className="flex shrink-0 gap-2 border-t border-line bg-paper px-4 pt-3 pb-safe sm:bg-card sm:px-6">
          <Button type="submit" variant="primary" className="flex-1">
            Guardar persona
          </Button>
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
