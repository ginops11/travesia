import { useState } from "react";
import { Button, Callout, Field, Modal, SelectInput, TextArea, TextInput } from "@/components/ui";
import {
  allocate,
  CATEGORIES,
  FLIGHT_TYPES,
  formatMoney,
  formatPercent,
  MEALS,
  personCovers,
  uid,
  type CategoryId,
  type MealId,
  type Person,
  type Quote,
} from "@/lib/trip-model";
import { useTripStore } from "@/lib/trip-store";
import {
  applySuggestedPeople,
  draftToQuote,
  emptyQuoteDraft,
  equalPercentMap,
  lodgingTotal,
  parseAmount,
  parsePercent,
  quoteToDraft,
  validateQuote,
  type QuoteDraft,
} from "@/lib/validate";

const HELP: Record<CategoryId, string> = {
  vuelos:
    "One way: una fecha y una hora. Ida y vuelta: fecha y hora de ida y de vuelta. En ambos hacen falta los aeropuertos, el número de vuelo y el precio.",
  hospedaje:
    "Obligatorios: nombre, ciudad, precio por noche, entrada y salida. El total se calcula como precio por noche × noches. Dirección, sitio web y servicios son opcionales.",
  alimentacion:
    "Obligatorios: nombre, tipo de comida, ciudad, rango $, $$ o $$$, al menos un momento del día y el monto en dinero. Dirección e Instagram o sitio web son opcionales. El rango no se reparte: el cálculo usa el monto.",
  cruceros:
    "Obligatorios: empresa naviera, al menos un destino, duración en días, precio, fecha de salida, fecha de regreso y puerto de salida. Puedes agregar varios destinos.",
  alquiler:
    "Obligatorios: compañía, fecha y hora de recogida, fecha y hora de devolución, y valor. El tipo de carro es opcional. Elige si el valor incluye seguro.",
  actividades:
    "Obligatorios: nombre y precio. Opcionales: descripción, fecha, ubicación y notas. Sin fecha, la cotización no entra en filtros por día ni en los tramos de las personas.",
  movilizacion:
    "Obligatorios: nombre y precio. Opcionales: descripción, fecha, ubicación y notas. Sin fecha, la cotización no entra en filtros por día ni en los tramos de las personas.",
  otros:
    "Obligatorios: nombre y precio. Opcionales: descripción, fecha, ubicación y notas. Úsalo para seguros, visas, propinas o cualquier gasto que no encaje en las otras categorías.",
};

export function QuoteDialog({
  open,
  quote,
  onClose,
}: {
  open: boolean;
  quote: Quote | null;
  onClose: () => void;
}) {
  if (!open) return null;
  return <QuoteForm key={quote?.id ?? "nueva"} quote={quote} onClose={onClose} />;
}

function QuoteForm({ quote, onClose }: { quote: Quote | null; onClose: () => void }) {
  const people = useTripStore((state) => state.people);
  const currency = useTripStore((state) => state.currency);
  const addQuote = useTripStore((state) => state.addQuote);
  const updateQuote = useTripStore((state) => state.updateQuote);
  const [draft, setDraft] = useState<QuoteDraft>(() => (quote ? quoteToDraft(quote) : emptyQuoteDraft(people)));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sharesTouched, setSharesTouched] = useState(Boolean(quote));

  function patch(partial: Partial<QuoteDraft>, refreshShares = false) {
    setDraft((current) => {
      const next = { ...current, ...partial };
      if (refreshShares && !sharesTouched) return applySuggestedPeople(next, people);
      return next;
    });
  }

  function togglePerson(id: string) {
    setSharesTouched(true);
    setDraft((current) => {
      const already = current.selected.includes(id);
      const selected = already ? current.selected.filter((item) => item !== id) : [...current.selected, id];
      const percents = { ...current.percents };
      if (!already) percents[id] = current.splitMode === "porcentaje" ? "0" : (equalPercentMap(selected)[id] ?? "0");
      return { ...current, selected, percents };
    });
  }

  function save() {
    const nextErrors = validateQuote(draft);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      const first = Object.keys(nextErrors)[0];
      document.getElementById(`quote-${first}`)?.focus();
      return;
    }
    const value = draftToQuote(draft, quote?.id ?? uid());
    if (quote) updateQuote(value);
    else addQuote(value);
    onClose();
  }

  const preview = previewParts(draft);
  const percentSum = draft.selected.reduce((sum, id) => sum + (parsePercent(draft.percents[id] ?? "") ?? 0), 0);

  return (
    <Modal
      open
      layout="sheet"
      onClose={onClose}
      title={quote ? "Editar cotización" : "Nueva cotización"}
      description="Los campos con asterisco son obligatorios. El reparto puede ser en partes iguales o en porcentajes que sumen 100%."
    >
      <form
        className="flex min-h-0 flex-1 flex-col"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <div className="grid min-h-0 flex-1 content-start gap-5 overflow-y-auto px-4 py-4 sm:px-6">
          <fieldset className="grid gap-2">
            <legend className="text-sm font-medium text-ink">Categoría *</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {CATEGORIES.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={draft.category === category.id}
                  onClick={() => patch({ category: category.id }, true)}
                  className={
                    draft.category === category.id
                      ? "min-h-11 rounded-xl bg-clay px-3 text-center text-sm leading-tight font-semibold text-on-clay"
                      : "min-h-11 rounded-xl border border-line bg-card px-3 text-center text-sm leading-tight font-medium text-ink"
                  }
                >
                  {category.label}
                </button>
              ))}
            </div>
          </fieldset>

          <Callout>{HELP[draft.category]}</Callout>

          {draft.category === "vuelos" ? <FlightFields draft={draft} errors={errors} patch={patch} /> : null}
          {draft.category === "hospedaje" ? <LodgingFields draft={draft} errors={errors} patch={patch} currency={currency} /> : null}
          {draft.category === "alimentacion" ? <FoodFields draft={draft} errors={errors} patch={patch} /> : null}
          {draft.category === "cruceros" ? <CruiseFields draft={draft} errors={errors} patch={patch} /> : null}
          {draft.category === "alquiler" ? <CarFields draft={draft} errors={errors} patch={patch} /> : null}
          {draft.category !== "vuelos" &&
          draft.category !== "hospedaje" &&
          draft.category !== "alimentacion" &&
          draft.category !== "cruceros" &&
          draft.category !== "alquiler" ? (
            <BasicFields draft={draft} errors={errors} patch={patch} />
          ) : null}

          {draft.category !== "hospedaje" ? (
            <Field
              label={
                draft.category === "alimentacion" ? "Monto estimado del grupo" : draft.category === "alquiler" ? "Valor" : "Precio"
              }
              required
              error={errors.amount}
              htmlFor="quote-amount"
              hint={
                draft.category === "alimentacion"
                  ? "Este número es el que se reparte. El rango $, $$ o $$$ es solo una referencia visual."
                  : draft.category === "cruceros"
                    ? "Precio total del crucero, no la parte de cada persona."
                    : draft.category === "alquiler"
                      ? "Valor total del alquiler, no la parte de cada persona."
                      : "Total de la reserva, no la parte de cada persona."
              }
            >
              <TextInput
                id="quote-amount"
                inputMode="decimal"
                value={draft.amount}
                aria-invalid={Boolean(errors.amount)}
                placeholder="0"
                onChange={(event) => patch({ amount: event.target.value })}
              />
            </Field>
          ) : null}

          <Field
            label="¿Quién asumió este pago?"
            htmlFor="quote-payerId"
            hint="Quien ya lo pagó de su bolsillo. Si todavía nadie lo paga, déjalo en blanco: entra al costo de cada persona, pero no genera una deuda."
          >
            <SelectInput
              id="quote-payerId"
              value={draft.payerId}
              onChange={(event) => patch({ payerId: event.target.value })}
            >
              <option value="">Nadie todavía</option>
              {people.map((person) => (
                <option key={person.id} value={person.id}>
                  {person.name}
                </option>
              ))}
            </SelectInput>
          </Field>

          <ShareEditor
            draft={draft}
            people={people}
            errors={errors}
            currency={currency}
            preview={preview}
            percentSum={percentSum}
            onToggle={togglePerson}
            onMode={(splitMode) => {
              setDraft((current) => {
                if (splitMode !== "porcentaje") return { ...current, splitMode };
                const sum = current.selected.reduce(
                  (acc, id) => acc + (parsePercent(current.percents[id] ?? "") ?? 0),
                  0,
                );
                return {
                  ...current,
                  splitMode,
                  percents: Math.abs(sum - 100) <= 0.05 ? current.percents : equalPercentMap(current.selected),
                };
              });
            }}
            onPercent={(id, value) => {
              setSharesTouched(true);
              setDraft((current) => ({ ...current, percents: { ...current.percents, [id]: value } }));
            }}
            onEqualize={() => {
              setSharesTouched(true);
              setDraft((current) => ({ ...current, percents: equalPercentMap(current.selected) }));
            }}
            onSuggest={() => {
              setSharesTouched(true);
              setDraft((current) => applySuggestedPeople(current, people));
            }}
          />

          <Field label="Notas" htmlFor="quote-notes" hint="Opcional.">
            <TextArea
              id="quote-notes"
              value={draft.notes}
              onChange={(event) => patch({ notes: event.target.value })}
            />
          </Field>
        </div>
        <div className="flex shrink-0 gap-2 border-t border-line bg-paper px-4 pt-3 pb-safe sm:bg-card sm:px-6">
          <Button type="submit" variant="primary" className="flex-1">
            Guardar cotización
          </Button>
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function FlightFields({
  draft,
  errors,
  patch,
}: {
  draft: QuoteDraft;
  errors: Record<string, string>;
  patch: (partial: Partial<QuoteDraft>, refreshShares?: boolean) => void;
}) {
  const roundTrip = draft.flightType === "idayvuelta";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <fieldset className="grid gap-2 sm:col-span-2">
        <legend className="text-sm font-medium text-ink">
          Tipo <span className="text-clay">*</span>
        </legend>
        <div className="grid grid-cols-2 gap-2">
          {FLIGHT_TYPES.map((type) => (
            <button
              key={type.id}
              type="button"
              aria-pressed={draft.flightType === type.id}
              onClick={() =>
                patch(
                  type.id === "oneway"
                    ? { flightType: "oneway", dateEnd: "", flightReturnTime: "" }
                    : { flightType: "idayvuelta" },
                  true,
                )
              }
              className={
                draft.flightType === type.id
                  ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card"
                  : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium"
              }
            >
              {type.label}
            </button>
          ))}
        </div>
      </fieldset>
      <Field label={roundTrip ? "Fecha de ida" : "Fecha"} required error={errors.date} htmlFor="quote-date">
        <TextInput
          id="quote-date"
          type="date"
          value={draft.date}
          aria-invalid={Boolean(errors.date)}
          onChange={(event) => patch({ date: event.target.value }, true)}
        />
      </Field>
      <Field
        label={roundTrip ? "Hora de ida" : "Hora"}
        required
        error={errors.departureTime}
        htmlFor="quote-departureTime"
      >
        <TextInput
          id="quote-departureTime"
          type="time"
          value={draft.departureTime}
          aria-invalid={Boolean(errors.departureTime)}
          onChange={(event) => patch({ departureTime: event.target.value })}
        />
      </Field>
      {roundTrip ? (
        <>
          <Field label="Fecha de vuelta" required error={errors.dateEnd} htmlFor="quote-dateEnd">
            <TextInput
              id="quote-dateEnd"
              type="date"
              value={draft.dateEnd}
              aria-invalid={Boolean(errors.dateEnd)}
              onChange={(event) => patch({ dateEnd: event.target.value }, true)}
            />
          </Field>
          <Field label="Hora de vuelta" required error={errors.flightReturnTime} htmlFor="quote-flightReturnTime">
            <TextInput
              id="quote-flightReturnTime"
              type="time"
              value={draft.flightReturnTime}
              aria-invalid={Boolean(errors.flightReturnTime)}
              onChange={(event) => patch({ flightReturnTime: event.target.value })}
            />
          </Field>
        </>
      ) : null}
      <Field label="Aeropuerto de salida" required error={errors.departureAirport} htmlFor="quote-departureAirport">
        <TextInput
          id="quote-departureAirport"
          value={draft.departureAirport}
          placeholder="GYE · Guayaquil"
          aria-invalid={Boolean(errors.departureAirport)}
          onChange={(event) => patch({ departureAirport: event.target.value })}
        />
      </Field>
      <Field label="Aeropuerto de llegada" required error={errors.arrivalAirport} htmlFor="quote-arrivalAirport">
        <TextInput
          id="quote-arrivalAirport"
          value={draft.arrivalAirport}
          placeholder="UIO · Quito"
          aria-invalid={Boolean(errors.arrivalAirport)}
          onChange={(event) => patch({ arrivalAirport: event.target.value })}
        />
      </Field>
      <Field label="Número de vuelo" required error={errors.flightNumber} htmlFor="quote-flightNumber">
        <TextInput
          id="quote-flightNumber"
          value={draft.flightNumber}
          placeholder="LA1440"
          aria-invalid={Boolean(errors.flightNumber)}
          onChange={(event) => patch({ flightNumber: event.target.value })}
        />
      </Field>
    </div>
  );
}

function LodgingFields({
  draft,
  errors,
  patch,
  currency,
}: {
  draft: QuoteDraft;
  errors: Record<string, string>;
  patch: (partial: Partial<QuoteDraft>, refreshShares?: boolean) => void;
  currency: string;
}) {
  const nights = draft.date && draft.dateEnd ? lodgingTotal(draft) : null;
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre del hotel" required error={errors.hotelName} htmlFor="quote-hotelName">
        <TextInput
          id="quote-hotelName"
          value={draft.hotelName}
          aria-invalid={Boolean(errors.hotelName)}
          onChange={(event) => patch({ hotelName: event.target.value })}
        />
      </Field>
      <Field label="Ciudad" required error={errors.city} htmlFor="quote-city">
        <TextInput
          id="quote-city"
          value={draft.city}
          aria-invalid={Boolean(errors.city)}
          onChange={(event) => patch({ city: event.target.value })}
        />
      </Field>
      <Field label="Entrada" required error={errors.date} htmlFor="quote-date">
        <TextInput
          id="quote-date"
          type="date"
          value={draft.date}
          aria-invalid={Boolean(errors.date)}
          onChange={(event) => patch({ date: event.target.value }, true)}
        />
      </Field>
      <Field label="Salida" required htmlFor="quote-dateEnd">
        <TextInput
          id="quote-dateEnd"
          type="date"
          value={draft.dateEnd}
          aria-invalid={Boolean(errors.date)}
          onChange={(event) => patch({ dateEnd: event.target.value }, true)}
        />
      </Field>
      <Field label="Precio por noche" required error={errors.pricePerNight} htmlFor="quote-pricePerNight">
        <TextInput
          id="quote-pricePerNight"
          inputMode="decimal"
          value={draft.pricePerNight}
          placeholder="120"
          aria-invalid={Boolean(errors.pricePerNight)}
          onChange={(event) => patch({ pricePerNight: event.target.value })}
        />
      </Field>
      <div className="flex items-end">
        <p className="text-sm text-muted">
          Total de la estancia:{" "}
          <span className="font-semibold text-ink tabular-nums">
            {nights == null ? "completa las fechas y el precio" : formatMoney(nights, currency)}
          </span>
        </p>
      </div>
      <div className="sm:col-span-2">
        <Field label="Dirección" htmlFor="quote-address" hint="Opcional.">
          <TextInput
            id="quote-address"
            value={draft.address}
            onChange={(event) => patch({ address: event.target.value })}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Sitio web" htmlFor="quote-website" hint="Opcional.">
          <TextInput
            id="quote-website"
            inputMode="url"
            value={draft.website}
            placeholder="https://"
            onChange={(event) => patch({ website: event.target.value })}
          />
        </Field>
      </div>
      <div className="grid gap-2 sm:col-span-2">
        <CheckRow
          checked={draft.parking}
          onChange={(parking) => patch({ parking })}
          label="Tiene parqueo"
        />
        <CheckRow
          checked={draft.breakfast}
          onChange={(breakfast) => patch({ breakfast })}
          label="Incluye desayuno"
        />
        <CheckRow checked={draft.kitchen} onChange={(kitchen) => patch({ kitchen })} label="Tiene cocina" />
      </div>
    </div>
  );
}

function CruiseFields({
  draft,
  errors,
  patch,
}: {
  draft: QuoteDraft;
  errors: Record<string, string>;
  patch: (partial: Partial<QuoteDraft>, refreshShares?: boolean) => void;
}) {
  function addDestination() {
    const value = draft.destinationDraft.trim();
    if (!value) return;
    const exists = draft.destinations.some((item) => item.toLowerCase() === value.toLowerCase());
    patch({
      destinations: exists ? draft.destinations : [...draft.destinations, value],
      destinationDraft: "",
    });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Empresa naviera" required error={errors.cruiseLine} htmlFor="quote-cruiseLine">
        <TextInput
          id="quote-cruiseLine"
          value={draft.cruiseLine}
          placeholder="Celebrity Cruises"
          aria-invalid={Boolean(errors.cruiseLine)}
          onChange={(event) => patch({ cruiseLine: event.target.value })}
        />
      </Field>
      <Field label="Puerto de salida" required error={errors.port} htmlFor="quote-port">
        <TextInput
          id="quote-port"
          value={draft.port}
          placeholder="Baltra, Galápagos"
          aria-invalid={Boolean(errors.port)}
          onChange={(event) => patch({ port: event.target.value })}
        />
      </Field>
      <div className="grid gap-2 sm:col-span-2">
        <Field
          label="Destinos"
          required
          error={errors.destinations}
          htmlFor="quote-destinations"
          hint="Uno o varios. Escribe un destino y pulsa Agregar."
        >
          <div className="flex gap-2">
            <TextInput
              id="quote-destinations"
              value={draft.destinationDraft}
              placeholder="Isla Santa Cruz"
              aria-invalid={Boolean(errors.destinations)}
              onChange={(event) => patch({ destinationDraft: event.target.value })}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addDestination();
                }
              }}
            />
            <Button type="button" onClick={addDestination}>
              Agregar
            </Button>
          </div>
        </Field>
        {draft.destinations.length > 0 ? (
          <ul className="flex flex-wrap gap-2">
            {draft.destinations.map((destination) => (
              <li key={destination}>
                <button
                  type="button"
                  className="inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm"
                  onClick={() =>
                    patch({ destinations: draft.destinations.filter((item) => item !== destination) })
                  }
                >
                  {destination}
                  <span className="text-muted">Quitar</span>
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
      <div className="grid gap-4 sm:col-span-2 sm:grid-cols-3">
        <Field
          label="Duración"
          required
          error={errors.cruiseDays}
          htmlFor="quote-cruiseDays"
          hint="Días enteros, por ejemplo 7."
        >
          <TextInput
            id="quote-cruiseDays"
            inputMode="numeric"
            value={draft.cruiseDays}
            placeholder="7"
            aria-invalid={Boolean(errors.cruiseDays)}
            onChange={(event) => patch({ cruiseDays: event.target.value })}
          />
        </Field>
        <Field label="Salida" required error={errors.date} htmlFor="quote-date">
          <TextInput
            id="quote-date"
            type="date"
            value={draft.date}
            aria-invalid={Boolean(errors.date)}
            onChange={(event) => patch({ date: event.target.value }, true)}
          />
        </Field>
        <Field label="Regreso" required htmlFor="quote-dateEnd">
          <TextInput
            id="quote-dateEnd"
            type="date"
            value={draft.dateEnd}
            aria-invalid={Boolean(errors.date)}
            onChange={(event) => patch({ dateEnd: event.target.value }, true)}
          />
        </Field>
      </div>
    </div>
  );
}

function CarFields({
  draft,
  errors,
  patch,
}: {
  draft: QuoteDraft;
  errors: Record<string, string>;
  patch: (partial: Partial<QuoteDraft>, refreshShares?: boolean) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Compañía" required error={errors.carCompany} htmlFor="quote-carCompany">
        <TextInput
          id="quote-carCompany"
          value={draft.carCompany}
          placeholder="Avis"
          aria-invalid={Boolean(errors.carCompany)}
          onChange={(event) => patch({ carCompany: event.target.value })}
        />
      </Field>
      <Field label="Tipo de carro" htmlFor="quote-carType" hint="Opcional. Por ejemplo SUV o económico.">
        <TextInput
          id="quote-carType"
          value={draft.carType}
          onChange={(event) => patch({ carType: event.target.value })}
        />
      </Field>
      <Field label="Fecha de recogida" required error={errors.date} htmlFor="quote-date">
        <TextInput
          id="quote-date"
          type="date"
          value={draft.date}
          aria-invalid={Boolean(errors.date)}
          onChange={(event) => patch({ date: event.target.value }, true)}
        />
      </Field>
      <Field label="Hora de recogida" required error={errors.pickupTime} htmlFor="quote-pickupTime">
        <TextInput
          id="quote-pickupTime"
          type="time"
          value={draft.pickupTime}
          aria-invalid={Boolean(errors.pickupTime)}
          onChange={(event) => patch({ pickupTime: event.target.value })}
        />
      </Field>
      <Field label="Fecha de devolución" required error={errors.dateEnd} htmlFor="quote-dateEnd">
        <TextInput
          id="quote-dateEnd"
          type="date"
          value={draft.dateEnd}
          aria-invalid={Boolean(errors.dateEnd)}
          onChange={(event) => patch({ dateEnd: event.target.value }, true)}
        />
      </Field>
      <Field label="Hora de devolución" required error={errors.returnTime} htmlFor="quote-returnTime">
        <TextInput
          id="quote-returnTime"
          type="time"
          value={draft.returnTime}
          aria-invalid={Boolean(errors.returnTime)}
          onChange={(event) => patch({ returnTime: event.target.value })}
        />
      </Field>
      <fieldset className="grid gap-2 sm:col-span-2">
        <legend className="text-sm font-medium text-ink">¿El valor incluye seguro?</legend>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={!draft.carInsurance}
            onClick={() => patch({ carInsurance: false })}
            className={
              !draft.carInsurance
                ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card"
                : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium"
            }
          >
            No
          </button>
          <button
            type="button"
            aria-pressed={draft.carInsurance}
            onClick={() => patch({ carInsurance: true })}
            className={
              draft.carInsurance
                ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card"
                : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium"
            }
          >
            Sí
          </button>
        </div>
      </fieldset>
    </div>
  );
}

function FoodFields({
  draft,
  errors,
  patch,
}: {
  draft: QuoteDraft;
  errors: Record<string, string>;
  patch: (partial: Partial<QuoteDraft>, refreshShares?: boolean) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Nombre del restaurante" required error={errors.restaurantName} htmlFor="quote-restaurantName">
        <TextInput
          id="quote-restaurantName"
          value={draft.restaurantName}
          aria-invalid={Boolean(errors.restaurantName)}
          onChange={(event) => patch({ restaurantName: event.target.value })}
        />
      </Field>
      <Field
        label="Tipo de comida"
        required
        error={errors.cuisine}
        htmlFor="quote-cuisine"
        hint="Por ejemplo: rápida, americana, china, vegetariana, oaxaqueña."
      >
        <TextInput
          id="quote-cuisine"
          value={draft.cuisine}
          aria-invalid={Boolean(errors.cuisine)}
          onChange={(event) => patch({ cuisine: event.target.value })}
        />
      </Field>
      <Field label="Ciudad" required error={errors.city} htmlFor="quote-city">
        <TextInput
          id="quote-city"
          value={draft.city}
          aria-invalid={Boolean(errors.city)}
          onChange={(event) => patch({ city: event.target.value })}
        />
      </Field>
      <Field label="Rango de precio" required error={errors.priceTier} htmlFor="quote-priceTier">
        <SelectInput
          id="quote-priceTier"
          value={draft.priceTier}
          aria-invalid={Boolean(errors.priceTier)}
          onChange={(event) => patch({ priceTier: event.target.value as QuoteDraft["priceTier"] })}
        >
          <option value="">Elegir</option>
          <option value="$">$ · económico</option>
          <option value="$$">$$ · medio</option>
          <option value="$$$">$$$ · más caro</option>
        </SelectInput>
      </Field>
      <div className="sm:col-span-2">
        <Field label="Dirección" htmlFor="quote-address" hint="Opcional.">
          <TextInput
            id="quote-address"
            value={draft.address}
            onChange={(event) => patch({ address: event.target.value })}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Instagram o sitio web" htmlFor="quote-link" hint="Opcional.">
          <TextInput
            id="quote-link"
            value={draft.link}
            placeholder="@lugar o https://"
            onChange={(event) => patch({ link: event.target.value })}
          />
        </Field>
      </div>
      <div className="sm:col-span-2">
        <Field label="Fecha" htmlFor="quote-date" hint="Opcional. Ayuda a filtrar y a cruzar con los tramos.">
          <TextInput
            id="quote-date"
            type="date"
            value={draft.date}
            onChange={(event) => patch({ date: event.target.value }, true)}
          />
        </Field>
      </div>
      <fieldset className="grid gap-2 sm:col-span-2">
        <legend className="text-sm font-medium text-ink">
          Horario <span className="text-clay">*</span>
        </legend>
        <p className="text-sm text-muted">Puedes marcar más de uno.</p>
        <div className="grid grid-cols-2 gap-2">
          {MEALS.map((meal) => (
            <CheckRow
              key={meal.id}
              checked={draft.meals.includes(meal.id)}
              label={meal.label}
              onChange={(checked) => {
                const meals: MealId[] = checked
                  ? [...draft.meals, meal.id]
                  : draft.meals.filter((item) => item !== meal.id);
                patch({ meals });
              }}
            />
          ))}
        </div>
        {errors.meals ? (
          <p id="quote-meals" tabIndex={-1} role="alert" className="text-sm text-clay-deep">
            {errors.meals}
          </p>
        ) : null}
      </fieldset>
    </div>
  );
}

function BasicFields({
  draft,
  errors,
  patch,
}: {
  draft: QuoteDraft;
  errors: Record<string, string>;
  patch: (partial: Partial<QuoteDraft>, refreshShares?: boolean) => void;
}) {
  return (
    <div className="grid gap-4">
      <Field label="Nombre" required error={errors.name} htmlFor="quote-name">
        <TextInput
          id="quote-name"
          value={draft.name}
          aria-invalid={Boolean(errors.name)}
          onChange={(event) => patch({ name: event.target.value })}
        />
      </Field>
      <Field label="Descripción" htmlFor="quote-description" hint="Opcional.">
        <TextArea
          id="quote-description"
          value={draft.description}
          onChange={(event) => patch({ description: event.target.value })}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Fecha" htmlFor="quote-date" hint="Opcional.">
          <TextInput
            id="quote-date"
            type="date"
            value={draft.date}
            onChange={(event) => patch({ date: event.target.value }, true)}
          />
        </Field>
        <Field label="Ubicación" htmlFor="quote-location" hint="Opcional.">
          <TextInput
            id="quote-location"
            value={draft.location}
            onChange={(event) => patch({ location: event.target.value })}
          />
        </Field>
      </div>
    </div>
  );
}

function CheckRow({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-xl border border-line bg-card px-3">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="text-sm">{label}</span>
    </label>
  );
}

function ShareEditor({
  draft,
  people,
  errors,
  currency,
  preview,
  percentSum,
  onToggle,
  onMode,
  onPercent,
  onEqualize,
  onSuggest,
}: {
  draft: QuoteDraft;
  people: Person[];
  errors: Record<string, string>;
  currency: string;
  preview: { personId: string; cents: number }[] | null;
  percentSum: number;
  onToggle: (id: string) => void;
  onMode: (mode: QuoteDraft["splitMode"]) => void;
  onPercent: (id: string, value: string) => void;
  onEqualize: () => void;
  onSuggest: () => void;
}) {
  const percentOk = Math.abs(percentSum - 100) <= 0.05;
  return (
    <fieldset className="grid gap-3">
      <legend className="text-sm font-medium text-ink">
        ¿Quién comparte esta cotización? <span className="text-clay">*</span>
      </legend>
      <p className="text-sm text-pretty text-muted">
        Por defecto entran las personas cuya cobertura incluye esta categoría y estas fechas. Puedes sumar o quitar a
        quien quieras. Partes iguales divide el total. Porcentajes personalizados tienen que sumar 100%.
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={draft.splitMode === "igual"}
          onClick={() => onMode("igual")}
          className={
            draft.splitMode === "igual"
              ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card"
              : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium"
          }
        >
          Partes iguales
        </button>
        <button
          type="button"
          aria-pressed={draft.splitMode === "porcentaje"}
          onClick={() => onMode("porcentaje")}
          className={
            draft.splitMode === "porcentaje"
              ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card"
              : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium"
          }
        >
          Porcentajes
        </button>
      </div>

      {people.length === 0 ? (
        <Callout tone="clay">Todavía no hay personas. Agrégalas en la pestaña Personas y vuelve a esta cotización.</Callout>
      ) : (
        <ul className="grid gap-2">
          {people.map((person) => {
            const checked = draft.selected.includes(person.id);
            const covers = personCovers(person, draft);
            const part = preview?.find((item) => item.personId === person.id);
            return (
              <li key={person.id} className="rounded-xl border border-line bg-card px-3 py-2">
                <label className="flex min-h-11 items-center gap-3">
                  <input type="checkbox" checked={checked} onChange={() => onToggle(person.id)} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{person.name}</span>
                    <span className="block text-sm text-muted">
                      {covers ? "Dentro de su cobertura" : "Fuera de su cobertura · la puedes incluir a mano"}
                    </span>
                  </span>
                </label>
                {checked && draft.splitMode === "porcentaje" ? (
                  <div className="mt-1 flex items-center gap-2 pb-1 pl-7">
                    <label className="sr-only" htmlFor={`pct-${person.id}`}>
                      Porcentaje de {person.name}
                    </label>
                    <TextInput
                      id={`pct-${person.id}`}
                      inputMode="decimal"
                      className="max-w-28"
                      value={draft.percents[person.id] ?? ""}
                      onChange={(event) => onPercent(person.id, event.target.value)}
                    />
                    <span className="text-sm text-muted">%</span>
                    {part ? (
                      <span className="ml-auto text-sm font-medium tabular-nums">{formatMoney(part.cents / 100, currency)}</span>
                    ) : null}
                  </div>
                ) : null}
                {checked && draft.splitMode === "igual" && part ? (
                  <p className="pb-1 pl-7 text-sm font-medium tabular-nums">{formatMoney(part.cents / 100, currency)}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={onSuggest}>
          Usar cobertura sugerida
        </Button>
        {draft.splitMode === "porcentaje" ? (
          <Button type="button" onClick={onEqualize}>
            Igualar porcentajes
          </Button>
        ) : null}
      </div>

      {draft.splitMode === "porcentaje" && draft.selected.length > 0 ? (
        <p className={percentOk ? "text-sm font-medium text-pine" : "text-sm font-medium text-clay-deep"} role="status">
          Suma: {formatPercent(percentSum)}
          {percentOk ? " · listo, suma 100%." : " · tiene que sumar 100%."}
        </p>
      ) : null}
      {draft.splitMode === "igual" && preview && preview.length > 1 ? (
        <p className="text-sm text-muted">
          Si el total no divide exacto, la diferencia de centavos queda en las primeras personas de la lista.
        </p>
      ) : null}
      {errors.shares ? (
        <p id="quote-shares" tabIndex={-1} role="alert" className="text-sm text-clay-deep">
          {errors.shares}
        </p>
      ) : null}
    </fieldset>
  );
}

function previewParts(draft: QuoteDraft): { personId: string; cents: number }[] | null {
  if (draft.selected.length === 0) return null;
  if (draft.splitMode === "porcentaje") {
    for (const id of draft.selected) {
      if (parsePercent(draft.percents[id] ?? "") == null) return null;
    }
  }
  const probe = draftToQuote(draft, "preview");
  if (draft.category === "hospedaje" && lodgingTotal(draft) == null) return null;
  if (draft.category !== "hospedaje" && parseAmount(draft.amount) == null) return null;
  const allocation = allocate(probe);
  return allocation.ok ? allocation.parts : null;
}
