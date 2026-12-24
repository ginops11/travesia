import { Download, Printer, RotateCcw, Upload } from "lucide-react";
import { useRef, useState, type ChangeEvent } from "react";
import { AccountBar, CloudLine } from "@/components/account-trips";
import { PersonDialog } from "@/components/person-form";
import { ItineraryPrint, PrintReport } from "@/components/print-report";
import { QuoteDialog } from "@/components/quote-form";
import { BalancesView, CalendarView, DashboardView, NAV, PeopleView, QuotesView, type ViewId } from "@/components/trip-views";
import { Button, Callout, Field, Modal, SelectInput, TextInput } from "@/components/ui";
import {
  buildCsv,
  CURRENCIES,
  EMPTY_FILTERS,
  formatRange,
  quoteTitle,
  slugify,
  TripCsvError,
  tripFromCsv,
  type CategoryId,
  type Filters,
  type Person,
  type Quote,
} from "@/lib/trip-model";
import { useTripStore } from "@/lib/trip-store";

export function TripApp() {
  const trip = useTripStore();
  const [view, setView] = useState<ViewId>("tablero");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [personOpen, setPersonOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [tripOpen, setTripOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [hideExample, setHideExample] = useState(false);
  const [confirm, setConfirm] = useState<{
    title: string;
    body: string;
    confirmLabel: string;
    onYes: () => void;
  } | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function notify(message: string) {
    setNotice(message);
    window.setTimeout(() => {
      setNotice((current) => (current === message ? null : current));
    }, 2800);
  }

  function openPerson(person: Person | null) {
    setEditingPerson(person);
    setPersonOpen(true);
  }

  function openQuote(quote: Quote | null) {
    if (!quote && trip.people.length === 0) {
      setView("personas");
      openPerson(null);
      notify("Primero agrega a quien viaja.");
      return;
    }
    setEditingQuote(quote);
    setQuoteOpen(true);
  }

  function openCategory(id: CategoryId) {
    setFilters({ ...EMPTY_FILTERS, category: id });
    setView("cotizaciones");
  }

  function downloadCsv() {
    const blob = new Blob([buildCsv(trip)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `travesia-${slugify(trip.name)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify("CSV descargado. Otra persona puede importarlo en su navegador.");
  }

  function onImportFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const loaded = tripFromCsv(String(reader.result ?? ""));
        setConfirm({
          title: "Cargar este viaje",
          body: `Se reemplaza lo que hay en este navegador por “${loaded.name}”. Personas, cotizaciones y pagos quedan igual que en el archivo.`,
          confirmLabel: "Cargar viaje",
          onYes: () => {
            trip.loadTrip(loaded);
            setFilters(EMPTY_FILTERS);
            setView("tablero");
            setHideExample(true);
            notify("Viaje cargado.");
          },
        });
      } catch (error) {
        setImportError(
          error instanceof TripCsvError || error instanceof Error
            ? error.message
            : "No se pudo leer el archivo.",
        );
      }
    };
    reader.readAsText(file);
  }

  return (
    <div className="min-h-dvh bg-paper text-ink">
      <div className="no-print">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-line bg-card md:flex">
          <div className="px-5 pt-6 pb-4">
            <p className="eyebrow text-clay">Travesía</p>
            <p className="mt-1 font-display text-2xl font-semibold">El viaje</p>
          </div>
          <nav className="grid gap-1 px-3" aria-label="Secciones">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setView(item.id)}
                  className={
                    active
                      ? "flex min-h-11 items-center gap-3 rounded-xl bg-clay-soft px-3 text-sm font-semibold text-clay-deep"
                      : "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink hover:bg-paper"
                  }
                >
                  <Icon className="size-4" />
                  {item.label}
                </button>
              );
            })}
          </nav>
          <p className="mt-auto px-5 py-5 text-sm text-pretty text-muted">
            Los viajes de tu cuenta se ven en cualquier dispositivo. El CSV sigue sirviendo para compartir una copia.
          </p>
        </aside>

        <div className="md:pl-56">
          <header className="border-b border-line px-4 py-5 md:px-8">
            <div className="mx-auto flex max-w-5xl flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="eyebrow text-clay md:hidden">Travesía</p>
                  <h1 className="font-display text-4xl font-semibold">{trip.name}</h1>
                  <p className="mt-1 text-muted">
                    {[trip.destination || "Destino por definir", formatRange(trip.startDate, trip.endDate)].join(" · ")}
                  </p>
                  <p className="text-sm text-muted">Montos en {trip.currency}</p>
                  <CloudLine />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <AccountBar onNotify={notify} />
                  <Button onClick={() => setTripOpen(true)}>Editar viaje</Button>
                  <Button onClick={() => fileRef.current?.click()}>
                    <Upload className="size-4" />
                    Importar
                  </Button>
                  <Button onClick={downloadCsv} title="Descarga un CSV que otra persona puede importar">
                    <Download className="size-4" />
                    CSV
                  </Button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".csv,text/csv"
                    className="hidden"
                    onChange={onImportFile}
                  />
                  <Button onClick={() => window.print()} title="Abre la impresión para guardarlo como PDF">
                    <Printer className="size-4" />
                    PDF
                  </Button>
                </div>
              </div>
              {trip.example && !hideExample ? (
                <Callout>
                  Este es un viaje de ejemplo para ver el reparto. Puedes editarlo, o empezar el tuyo desde cero.
                  <span className="mt-3 flex flex-wrap gap-2">
                    <Button
                      variant="primary"
                      onClick={() => {
                        trip.startFresh();
                        setFilters(EMPTY_FILTERS);
                        setView("tablero");
                        setTripOpen(true);
                      }}
                    >
                      Empezar el mío
                    </Button>
                    <Button variant="ghost" onClick={() => setHideExample(true)}>
                      Seguir con el ejemplo
                    </Button>
                  </span>
                </Callout>
              ) : null}
            </div>
          </header>

          <main className="mx-auto max-w-5xl px-4 py-6 pb-28 md:px-8 md:pb-16">
            {view === "tablero" ? (
              <DashboardView onCategory={openCategory} onOpenQuotes={() => setView("cotizaciones")} onEdit={openQuote} />
            ) : null}
            {view === "calendario" ? <CalendarView onEdit={openQuote} /> : null}
            {view === "cotizaciones" ? (
              <QuotesView
                filters={filters}
                onFilters={setFilters}
                onCreate={() => openQuote(null)}
                onEdit={openQuote}
                onDelete={(quote) =>
                  setConfirm({
                    title: "Eliminar cotización",
                    body: `Se quitará “${quoteTitle(quote)}” del viaje. No se puede deshacer.`,
                    confirmLabel: "Eliminar",
                    onYes: () => {
                      trip.removeQuote(quote.id);
                      notify("Cotización eliminada.");
                    },
                  })
                }
              />
            ) : null}
            {view === "personas" ? (
              <PeopleView
                onCreate={() => openPerson(null)}
                onEdit={openPerson}
                onDelete={(person) =>
                  setConfirm({
                    title: "Eliminar persona",
                    body: `${person.name} saldrá del viaje, de las cotizaciones y de los pagos registrados.`,
                    confirmLabel: "Eliminar",
                    onYes: () => {
                      trip.removePerson(person.id);
                      if (filters.personId === person.id) setFilters({ ...filters, personId: "todas" });
                      notify("Persona eliminada.");
                    },
                  })
                }
              />
            ) : null}
            {view === "saldos" ? (
              <BalancesView
                onMarkPaid={(fromId, toId, amount) => {
                  trip.markTransferPaid(fromId, toId, amount);
                  notify("Pago marcado como realizado.");
                }}
                onUndo={(id) => {
                  trip.removePayment(id);
                  notify("Pago deshecho.");
                }}
              />
            ) : null}

            {!trip.example ? (
              <div className="mt-10 flex flex-wrap gap-2">
                <Button
                  variant="ghost"
                  onClick={() =>
                    setConfirm({
                      title: "Empezar de cero",
                      body: "Se borrarán las personas, cotizaciones y pagos de este navegador.",
                      confirmLabel: "Borrar viaje",
                      onYes: () => {
                        trip.startFresh();
                        setFilters(EMPTY_FILTERS);
                        setView("tablero");
                        setTripOpen(true);
                      },
                    })
                  }
                >
                  Vaciar viaje
                </Button>
                <Button
                  variant="ghost"
                  onClick={() =>
                    setConfirm({
                      title: "Restaurar el ejemplo",
                      body: "Se reemplaza el viaje actual por Quito con amigos.",
                      confirmLabel: "Restaurar",
                      onYes: () => {
                        trip.restoreExample();
                        setHideExample(false);
                        setFilters(EMPTY_FILTERS);
                        notify("Ejemplo restaurado.");
                      },
                    })
                  }
                >
                  <RotateCcw className="size-4" />
                  Ver el ejemplo
                </Button>
              </div>
            ) : null}
          </main>
        </div>

        <nav
          className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card md:hidden"
          aria-label="Secciones"
        >
          <ul className="grid grid-cols-5">
            {NAV.map((item) => {
              const Icon = item.icon;
              const active = view === item.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setView(item.id)}
                    className={
                      active
                        ? "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-semibold text-clay-deep"
                        : "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-medium text-muted"
                    }
                  >
                    <Icon className="size-5" />
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <PrintReport />
      <ItineraryPrint />

      {notice ? (
        <div
          role="status"
          className="no-print fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line bg-card px-4 py-2 text-sm shadow-lift"
        >
          {notice}
        </div>
      ) : null}

      <PersonDialog open={personOpen} person={editingPerson} onClose={() => setPersonOpen(false)} />
      <QuoteDialog open={quoteOpen} quote={editingQuote} onClose={() => setQuoteOpen(false)} />
      <TripDialog open={tripOpen} onClose={() => setTripOpen(false)} />

      <Modal
        open={Boolean(confirm)}
        onClose={() => setConfirm(null)}
        title={confirm?.title ?? ""}
        description={confirm?.body}
      >
        <div className="flex gap-2 px-4 py-4 sm:px-6">
          <Button
            variant="primary"
            className="flex-1"
            onClick={() => {
              confirm?.onYes();
              setConfirm(null);
            }}
          >
            {confirm?.confirmLabel}
          </Button>
          <Button onClick={() => setConfirm(null)}>Cancelar</Button>
        </div>
      </Modal>

      <Modal
        open={Boolean(importError)}
        onClose={() => setImportError(null)}
        title="No se pudo importar"
        description={importError ?? ""}
      >
        <div className="px-4 py-4 sm:px-6">
          <Button variant="primary" onClick={() => setImportError(null)}>
            Entendido
          </Button>
        </div>
      </Modal>
    </div>
  );
}

function TripDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;
  return <TripForm onClose={onClose} />;
}

function TripForm({ onClose }: { onClose: () => void }) {
  const trip = useTripStore();
  const [name, setName] = useState(trip.name);
  const [destination, setDestination] = useState(trip.destination);
  const [startDate, setStartDate] = useState(trip.startDate);
  const [endDate, setEndDate] = useState(trip.endDate);
  const [currency, setCurrency] = useState(trip.currency);
  const [error, setError] = useState("");

  function save() {
    if (!name.trim()) {
      setError("Ponle un nombre al viaje.");
      return;
    }
    if (startDate && endDate && endDate < startDate) {
      setError("La fecha de regreso no puede ser anterior a la de salida.");
      return;
    }
    trip.updateTrip({
      name: name.trim(),
      destination: destination.trim(),
      startDate,
      endDate,
      currency,
    });
    onClose();
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Datos del viaje"
      description="El nombre es obligatorio. Cambiar la moneda solo cambia cómo se muestran los montos: no los convierte."
    >
      <form
        className="grid gap-4 px-4 py-4 sm:px-6"
        onSubmit={(event) => {
          event.preventDefault();
          save();
        }}
      >
        <Field label="Nombre" required error={error && !name.trim() ? error : undefined} htmlFor="trip-name">
          <TextInput id="trip-name" value={name} onChange={(event) => setName(event.target.value)} />
        </Field>
        <Field label="Destino" htmlFor="trip-destination" hint="Opcional.">
          <TextInput
            id="trip-destination"
            value={destination}
            onChange={(event) => setDestination(event.target.value)}
          />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Salida" htmlFor="trip-start" hint="Opcional.">
            <TextInput id="trip-start" type="date" value={startDate} onChange={(event) => setStartDate(event.target.value)} />
          </Field>
          <Field label="Regreso" htmlFor="trip-end" hint="Opcional.">
            <TextInput id="trip-end" type="date" value={endDate} onChange={(event) => setEndDate(event.target.value)} />
          </Field>
        </div>
        <Field label="Moneda" htmlFor="trip-currency">
          <SelectInput id="trip-currency" value={currency} onChange={(event) => setCurrency(event.target.value)}>
            {CURRENCIES.map((item) => (
              <option key={item.code} value={item.code}>
                {item.label}
              </option>
            ))}
          </SelectInput>
        </Field>
        {error && name.trim() ? (
          <p role="alert" className="text-sm text-clay-deep">
            {error}
          </p>
        ) : null}
        <div className="flex gap-2">
          <Button type="submit" variant="primary" className="flex-1">
            Guardar viaje
          </Button>
          <Button type="button" onClick={onClose}>
            Cancelar
          </Button>
        </div>
      </form>
    </Modal>
  );
}
