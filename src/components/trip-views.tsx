import {
  AlertTriangle,
  BedDouble,
  CalendarDays,
  Car,
  CarFront,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  LayoutGrid,
  Package,
  Pencil,
  Plane,
  Plus,
  Printer,
  Scale,
  Shield,
  Ship,
  Ticket,
  Trash2,
  Undo2,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";
import { Avatar, Button, Callout, SelectInput, TextInput } from "@/components/ui";
import {
  allocationIssue,
  CATEGORIES,
  categoryLabel,
  EMPTY_FILTERS,
  formatCents,
  formatDay,
  formatDayShort,
  formatMoney,
  formatPercent,
  itineraryOf,
  quoteMatches,
  quoteMeta,
  quoteTitle,
  scopeLabel,
  sortQuotes,
  summarize,
  type CategoryId,
  type Filters,
  type Person,
  type Quote,
  type TripData,
} from "@/lib/trip-model";
import { useTripStore } from "@/lib/trip-store";

export const NAV: { id: ViewId; label: string; icon: LucideIcon }[] = [
  { id: "tablero", label: "Tablero", icon: LayoutGrid },
  { id: "calendario", label: "Calendario", icon: CalendarDays },
  { id: "cotizaciones", label: "Cotizaciones", icon: ClipboardList },
  { id: "personas", label: "Personas", icon: Users },
  { id: "saldos", label: "Saldos", icon: Scale },
];

export type ViewId = "tablero" | "calendario" | "cotizaciones" | "personas" | "saldos";

const CHUBB_TRAVEL_URL =
  "https://studio-la.chubb.com/ec-chubb-travel?utm_source=travesia&utm_medium=referral&utm_campaign=seguro_viaje_ec&utm_content=tablero";

const ICONS: Record<CategoryId, LucideIcon> = {
  vuelos: Plane,
  hospedaje: BedDouble,
  cruceros: Ship,
  alimentacion: UtensilsCrossed,
  actividades: Ticket,
  movilizacion: Car,
  alquiler: CarFront,
  otros: Package,
};

function useMath() {
  const trip = useTripStore();
  return { trip, math: summarize(trip) };
}

export function DashboardView({
  onCategory,
  onOpenQuotes,
  onEdit,
}: {
  onCategory: (id: CategoryId) => void;
  onOpenQuotes: () => void;
  onEdit: (quote: Quote) => void;
}) {
  const { trip, math } = useMath();
  const peak = Math.max(1, ...CATEGORIES.map((category) => math.byCategory[category.id].cents));
  const upcoming = sortQuotes(trip.quotes).slice(0, 4);

  return (
    <div className="grid gap-6">
      <section className="grid gap-3 sm:grid-cols-3">
        <Stat label="Total del viaje" value={formatCents(math.totalCents, trip.currency)} detail={`${trip.quotes.length} cotizaciones`} />
        <Stat label="Ya asumido" value={formatCents(math.paidCents, trip.currency)} detail="Alguien ya lo pagó" />
        <Stat
          label="Por saldar"
          value={formatCents(
            math.transfers.reduce((sum, transfer) => sum + transfer.cents, 0),
            trip.currency,
          )}
          detail={math.transfers.length === 0 ? "Nadie le debe a nadie" : `${math.transfers.length} pagos pendientes`}
        />
      </section>

      {math.invalidQuoteIds.length > 0 ? (
        <Callout tone="clay">
          Hay {math.invalidQuoteIds.length}{" "}
          {math.invalidQuoteIds.length === 1 ? "cotización" : "cotizaciones"} con el reparto incompleto. No entran al
          saldo hasta que tengan personas y, si usan porcentajes, sumen 100%.
        </Callout>
      ) : null}

      <a
        href={CHUBB_TRAVEL_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex flex-col gap-3 rounded-2xl border border-pine/20 bg-pine-soft px-4 py-3 text-ink no-underline sm:flex-row sm:items-center sm:justify-between"
      >
        <span className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-card text-pine">
            <Shield className="size-5" aria-hidden="true" />
          </span>
          <span>
            <span className="block font-semibold">¿Van cubiertos?</span>
            <span className="mt-0.5 block text-sm text-pretty text-muted">
              Seguro de viaje Chubb para salidas desde Ecuador. La cotización se abre en su sitio.
            </span>
          </span>
        </span>
        <span className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-pine px-4 text-sm font-semibold text-on-pine">
          Cotizar seguro
        </span>
      </a>

      <section>
        <h2 className="font-display text-2xl font-semibold">Por categoría</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((category) => {
            const row = math.byCategory[category.id];
            const Icon = ICONS[category.id];
            const width = Math.round((row.cents / peak) * 100);
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => onCategory(category.id)}
                className="rounded-2xl border border-line bg-card p-4 text-left hover:border-clay"
              >
                <span className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-xl bg-clay-soft text-clay-deep">
                    <Icon className="size-5" />
                  </span>
                  <span>
                    <span className="block font-semibold">{category.label}</span>
                    <span className="block text-sm text-muted">{category.blurb}</span>
                  </span>
                </span>
                <span className="mt-4 block font-display text-2xl tabular-nums">
                  {formatCents(row.cents, trip.currency)}
                </span>
                <span className="mt-1 block text-sm text-muted">
                  {row.count} {row.count === 1 ? "cotización" : "cotizaciones"}
                </span>
                <span className="mt-3 block h-1.5 overflow-hidden rounded-full bg-paper-deep">
                  <span className="block h-full rounded-full bg-clay" style={{ width: `${width}%` }} />
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-end justify-between gap-3">
          <h2 className="font-display text-2xl font-semibold">Cotizaciones</h2>
          <Button variant="ghost" onClick={onOpenQuotes}>
            Ver todas
          </Button>
        </div>
        {upcoming.length === 0 ? (
          <p className="mt-3 text-muted">Cuando agregues vuelos, hotel o comidas, aparecerán aquí.</p>
        ) : (
          <ul className="mt-3 grid gap-3">
            {upcoming.map((quote) => (
              <li key={quote.id}>
                <QuoteCard quote={quote} currency={trip.currency} people={trip.people} onEdit={onEdit} compact />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail: string }) {
  return (
    <article className="rounded-2xl border border-line bg-card px-4 py-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="mt-1 font-display text-3xl font-semibold tabular-nums">{value}</p>
      <p className="mt-1 text-sm text-muted">{detail}</p>
    </article>
  );
}

export function QuotesView({
  filters,
  onFilters,
  onCreate,
  onEdit,
  onDelete,
}: {
  filters: Filters;
  onFilters: (filters: Filters) => void;
  onCreate: () => void;
  onEdit: (quote: Quote) => void;
  onDelete: (quote: Quote) => void;
}) {
  const { trip } = useMath();
  const visible = sortQuotes(trip.quotes).filter((quote) => quoteMatches(quote, filters));
  const undatedHidden =
    filters.from || filters.to
      ? trip.quotes.filter(
          (quote) => !quote.date && quoteMatches(quote, { ...filters, from: "", to: "" }),
        ).length
      : 0;
  const active = filters.category !== "todas" || filters.personId !== "todas" || filters.from || filters.to;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-semibold">Cotizaciones</h2>
        <Button variant="primary" onClick={onCreate}>
          <Plus className="size-4" />
          Nueva cotización
        </Button>
      </div>

      <div className="grid gap-3 rounded-2xl border border-line bg-card p-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="grid gap-1 text-sm font-medium" htmlFor="filter-category">
          Categoría
          <SelectInput
            id="filter-category"
            value={filters.category}
            onChange={(event) => onFilters({ ...filters, category: event.target.value as Filters["category"] })}
          >
            <option value="todas">Todas</option>
            {CATEGORIES.map((category) => (
              <option key={category.id} value={category.id}>
                {category.label}
              </option>
            ))}
          </SelectInput>
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="filter-person">
          Persona
          <SelectInput
            id="filter-person"
            value={filters.personId}
            onChange={(event) => onFilters({ ...filters, personId: event.target.value })}
          >
            <option value="todas">Todas</option>
            {trip.people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </SelectInput>
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="filter-from">
          Desde
          <TextInput
            id="filter-from"
            type="date"
            value={filters.from}
            onChange={(event) => onFilters({ ...filters, from: event.target.value })}
          />
        </label>
        <label className="grid gap-1 text-sm font-medium" htmlFor="filter-to">
          Hasta
          <TextInput
            id="filter-to"
            type="date"
            value={filters.to}
            onChange={(event) => onFilters({ ...filters, to: event.target.value })}
          />
        </label>
        {active ? (
          <div className="sm:col-span-2 lg:col-span-4">
            <Button variant="ghost" onClick={() => onFilters(EMPTY_FILTERS)}>
              Quitar filtros
            </Button>
          </div>
        ) : null}
      </div>

      {undatedHidden > 0 ? (
        <p className="text-sm text-muted">
          {undatedHidden === 1
            ? "1 cotización sin fecha no aparece en este rango."
            : `${undatedHidden} cotizaciones sin fecha no aparecen en este rango.`}
        </p>
      ) : null}

      {trip.quotes.length === 0 ? (
        <Empty
          title="Todavía no hay cotizaciones"
          body="Agrega un vuelo, el hotel o una comida. Después eliges quién la comparte y si el reparto es igual o por porcentajes."
        />
      ) : visible.length === 0 ? (
        <Empty title="Nada coincide con esos filtros" body="Prueba con otra persona, categoría o quita las fechas." />
      ) : (
        <ul className="grid gap-3">
          {visible.map((quote) => (
            <li key={quote.id}>
              <QuoteCard
                quote={quote}
                currency={trip.currency}
                people={trip.people}
                onEdit={onEdit}
                onDelete={onDelete}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function QuoteCard({
  quote,
  currency,
  people,
  onEdit,
  onDelete,
  compact = false,
}: {
  quote: Quote;
  currency: string;
  people: Person[];
  onEdit: (quote: Quote) => void;
  onDelete?: (quote: Quote) => void;
  compact?: boolean;
}) {
  const Icon = ICONS[quote.category];
  const issue = allocationIssue(quote);
  const payer = people.find((person) => person.id === quote.payerId);
  const names = quote.shares
    .map((share) => people.find((person) => person.id === share.personId))
    .filter((person): person is Person => Boolean(person));

  return (
    <article className="rounded-2xl border border-line bg-card p-4">
      <div className="flex items-start gap-3">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted">{categoryLabel(quote.category)}</p>
              <h3 className="font-display text-xl leading-tight font-semibold">{quoteTitle(quote)}</h3>
            </div>
            <p className="shrink-0 text-right font-semibold tabular-nums">{formatMoney(quote.amount, currency)}</p>
          </div>
          <ul className="mt-2 grid gap-0.5 text-sm text-muted">
            {quoteMeta(quote).map((line) => (
              <li key={line} className="text-pretty">
                {line}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="flex -space-x-2">
          {names.slice(0, 4).map((person, index) => (
            <span key={person.id} title={person.name}>
              <Avatar name={person.name} tone={index % 2 ? "pine" : "clay"} />
            </span>
          ))}
        </div>
        <p className="min-w-0 text-sm text-muted">
          {payer ? `Asumió ${payer.name}` : "Nadie lo ha pagado"}
          {" · "}
          {quote.splitMode === "igual"
            ? `Partes iguales · ${names.length}`
            : names
                .map((person) => {
                  const share = quote.shares.find((item) => item.personId === person.id);
                  return `${person.name.split(" ")[0]} ${formatPercent(share?.percent ?? 0)}`;
                })
                .join(" · ")}
        </p>
      </div>

      {quote.notes ? <p className="mt-2 text-sm text-pretty text-muted">{quote.notes}</p> : null}

      {issue ? (
        <p className="mt-3 flex items-start gap-2 text-sm text-clay-deep">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {issue}
        </p>
      ) : null}

      {compact ? (
        <div className="mt-3">
          <Button onClick={() => onEdit(quote)}>
            <Pencil className="size-4" />
            Editar
          </Button>
        </div>
      ) : (
        <div className="mt-3 flex gap-2">
          <Button onClick={() => onEdit(quote)}>
            <Pencil className="size-4" />
            Editar
          </Button>
          {onDelete ? (
            <Button variant="danger" onClick={() => onDelete(quote)}>
              <Trash2 className="size-4" />
              Eliminar
            </Button>
          ) : null}
        </div>
      )}
    </article>
  );
}

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];
const MONTH_TITLE = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const MARK: Record<CategoryId, string> = {
  vuelos: "bg-clay",
  hospedaje: "bg-pine",
  cruceros: "bg-pine-deep",
  alimentacion: "bg-clay-deep",
  actividades: "bg-ink",
  movilizacion: "bg-muted",
  alquiler: "bg-clay-deep",
  otros: "bg-ink/40",
};

function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function quoteRange(quote: Quote): { start: string; end: string } | null {
  if (!quote.date) return null;
  const end = quote.dateEnd && quote.dateEnd >= quote.date ? quote.dateEnd : quote.date;
  return { start: quote.date, end };
}

function quotesOnDay(quotes: Quote[], iso: string): Quote[] {
  return quotes.filter((quote) => quoteCoversDay(quote, iso));
}

function quoteCoversDay(quote: Quote, iso: string): boolean {
  if (!quote.date) return false;
  if (quote.category === "vuelos") {
    if (quote.date === iso) return true;
    return quote.flight.flightType === "idayvuelta" && quote.dateEnd === iso;
  }
  const end = quote.dateEnd && quote.dateEnd >= quote.date ? quote.dateEnd : quote.date;
  return quote.date <= iso && iso <= end;
}

function monthCells(year: number, month: number): { iso: string; inMonth: boolean }[] {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7;
  const start = new Date(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    return { iso: toIso(date), inMonth: date.getMonth() === month };
  });
}

function anchorIso(trip: TripData): string {
  if (trip.startDate) return trip.startDate;
  const dated = sortQuotes(trip.quotes).find((quote) => quote.date);
  if (dated?.date) return dated.date;
  return toIso(new Date());
}

function dayRole(quote: Quote, iso: string): string {
  if (quote.category === "vuelos" && quote.flight.flightType === "idayvuelta") {
    if (quote.date === iso && quote.dateEnd === iso) return "Ida y vuelta";
    if (quote.date === iso) return "Ida";
    if (quote.dateEnd === iso) return "Vuelta";
  }
  const range = quoteRange(quote);
  if (!range || range.start === range.end) return "Ese día";
  if (iso === range.start) return "Empieza";
  if (iso === range.end) return "Termina";
  return "Sigue";
}

export function CalendarView({ onEdit }: { onEdit: (quote: Quote) => void }) {
  const { trip } = useMath();
  const anchor = anchorIso(trip);
  const [mode, setMode] = useState<"mes" | "itinerario">("mes");
  const [cursor, setCursor] = useState(() => {
    const date = new Date(anchor.slice(0, 4) + "-" + anchor.slice(5, 7) + "-01T12:00:00");
    return { year: date.getFullYear(), month: date.getMonth() };
  });
  const [selected, setSelected] = useState(anchor);
  const plan = itineraryOf(trip);

  const cells = monthCells(cursor.year, cursor.month);
  const monthPrefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}`;
  const inMonth = cells.filter((cell) => cell.inMonth);
  const selectedInView = selected.startsWith(monthPrefix) ? selected : inMonth[0]?.iso ?? selected;
  const dayQuotes = quotesOnDay(trip.quotes, selectedInView);
  const undated = trip.quotes.filter((quote) => !quote.date);
  const usedCategories = CATEGORIES.filter((category) =>
    trip.quotes.some((quote) => quote.category === category.id && quoteRange(quote)),
  );

  function go(delta: number) {
    const next = new Date(cursor.year, cursor.month + delta, 1);
    const year = next.getFullYear();
    const month = next.getMonth();
    setCursor({ year, month });
    const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
    const firstBusy = monthCells(year, month).find(
      (cell) => cell.inMonth && quotesOnDay(trip.quotes, cell.iso).length > 0,
    );
    setSelected(firstBusy?.iso ?? `${prefix}-01`);
  }

  function jump(iso: string) {
    if (!iso) return;
    const date = new Date(`${iso.slice(0, 7)}-01T12:00:00`);
    setCursor({ year: date.getFullYear(), month: date.getMonth() });
    setSelected(iso);
  }

  function printItinerary() {
    document.body.dataset.print = "itinerario";
    window.addEventListener(
      "afterprint",
      () => {
        delete document.body.dataset.print;
      },
      { once: true },
    );
    window.print();
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            aria-pressed={mode === "mes"}
            onClick={() => setMode("mes")}
            className={
              mode === "mes"
                ? "min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-card"
                : "min-h-11 rounded-xl border border-line bg-card px-4 text-sm font-medium"
            }
          >
            Calendario
          </button>
          <button
            type="button"
            aria-pressed={mode === "itinerario"}
            onClick={() => setMode("itinerario")}
            className={
              mode === "itinerario"
                ? "min-h-11 rounded-xl bg-ink px-4 text-sm font-semibold text-card"
                : "min-h-11 rounded-xl border border-line bg-card px-4 text-sm font-medium"
            }
          >
            Itinerario
          </button>
        </div>
        {mode === "itinerario" ? (
          <Button variant="primary" onClick={printItinerary}>
            <Printer className="size-4" />
            PDF
          </Button>
        ) : null}
      </div>

      {mode === "itinerario" ? (
        <ItineraryList plan={plan} currency={trip.currency} onEdit={onEdit} />
      ) : (
        <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold capitalize">
            {MONTH_TITLE[cursor.month]} {cursor.year}
          </h2>
          <p className="mt-1 text-sm text-muted">
            Cada punto es una cotización. Hotel, crucero y alquiler de auto ocupan todos los días entre el inicio y el fin.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {trip.startDate ? (
            <Button onClick={() => jump(trip.startDate)}>Ir al viaje</Button>
          ) : null}
          <Button onClick={() => go(-1)} aria-label="Mes anterior">
            <ChevronLeft className="size-4" />
          </Button>
          <Button onClick={() => go(1)} aria-label="Mes siguiente">
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </div>

      {usedCategories.length > 0 ? (
        <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted">
          {usedCategories.map((category) => (
            <li key={category.id} className="flex items-center gap-2">
              <span className={`size-2 rounded-full ${MARK[category.id]}`} />
              {category.label}
            </li>
          ))}
        </ul>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-line bg-card">
        <div className="grid grid-cols-7 border-b border-line bg-paper">
          {WEEKDAYS.map((day) => (
            <div key={day} className="px-1 py-2 text-center text-[11px] font-semibold text-muted">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {cells.map((cell) => {
            const hits = cell.inMonth ? quotesOnDay(trip.quotes, cell.iso) : [];
            const active = cell.iso === selectedInView;
            const inTrip =
              cell.inMonth &&
              trip.startDate &&
              cell.iso >= trip.startDate &&
              (!trip.endDate || cell.iso <= trip.endDate);
            const dayNumber = Number(cell.iso.slice(8));
            return (
              <button
                key={cell.iso}
                type="button"
                disabled={!cell.inMonth}
                aria-pressed={active}
                aria-label={
                  cell.inMonth
                    ? `${formatDay(cell.iso)}${hits.length ? `, ${hits.length} cotizaciones` : ", sin cotizaciones"}`
                    : undefined
                }
                onClick={() => cell.inMonth && setSelected(cell.iso)}
                className={
                  !cell.inMonth
                    ? "min-h-16 border-t border-r border-line/60 bg-paper"
                    : active
                      ? "min-h-16 border-t border-r border-line bg-clay-soft text-left"
                      : inTrip
                        ? "min-h-16 border-t border-r border-line bg-paper text-left hover:bg-paper-deep"
                        : "min-h-16 border-t border-r border-line bg-card text-left hover:bg-paper"
                }
              >
                <span className="flex h-full flex-col px-1.5 py-1.5">
                  <span className={cell.inMonth ? "text-sm font-medium tabular-nums" : "text-sm text-transparent"}>
                    {dayNumber}
                  </span>
                  {hits.length > 0 ? (
                    <span className="mt-auto flex items-center gap-0.5 pt-1">
                      {hits.slice(0, 3).map((quote) => (
                        <span key={quote.id} className={`size-1.5 rounded-full ${MARK[quote.category]}`} />
                      ))}
                      {hits.length > 3 ? (
                        <span className="text-[10px] font-semibold text-muted">+{hits.length - 3}</span>
                      ) : null}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <section className="grid gap-3">
        <h3 className="font-display text-xl font-semibold">{formatDay(selectedInView)}</h3>
        {dayQuotes.length === 0 ? (
          <p className="text-muted">Nada anotado este día.</p>
        ) : (
          <ul className="grid gap-2">
            {dayQuotes.map((quote) => {
              const Icon = ICONS[quote.category];
              return (
                <li key={quote.id}>
                  <button
                    type="button"
                    onClick={() => onEdit(quote)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left hover:border-clay"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-muted">
                        {categoryLabel(quote.category)} · {dayRole(quote, selectedInView)}
                      </span>
                      <span className="block truncate font-semibold">{quoteTitle(quote)}</span>
                      <span className="block text-sm text-muted">
                        {quote.date === (quote.dateEnd || quote.date)
                          ? formatDayShort(quote.date)
                          : `${formatDayShort(quote.date)} – ${formatDayShort(quote.dateEnd)}`}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm font-semibold tabular-nums">
                      {formatMoney(quote.amount, trip.currency)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {undated.length > 0 ? (
        <section className="grid gap-3">
          <div>
            <h3 className="font-display text-xl font-semibold">Sin fecha</h3>
            <p className="mt-1 text-sm text-muted">No entran al mes hasta que les pongas un día.</p>
          </div>
          <ul className="grid gap-2">
            {undated.map((quote) => {
              const Icon = ICONS[quote.category];
              return (
                <li key={quote.id}>
                  <button
                    type="button"
                    onClick={() => onEdit(quote)}
                    className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left hover:border-clay"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep">
                      <Icon className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-muted">{categoryLabel(quote.category)}</span>
                      <span className="block truncate font-semibold">{quoteTitle(quote)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
        </>
      )}
    </div>
  );
}

function ItineraryList({
  plan,
  currency,
  onEdit,
}: {
  plan: ReturnType<typeof itineraryOf>;
  currency: string;
  onEdit: (quote: Quote) => void;
}) {
  if (plan.days.length === 0 && plan.undated.length === 0) {
    return <p className="text-muted">Todavía no hay días. Ponle fechas al viaje o a una cotización.</p>;
  }

  return (
    <div className="grid gap-6">
      <p className="text-sm text-muted">
        Un día tras otro, en el orden del viaje. El PDF incluye este listado, no el resumen de gastos.
      </p>
      {plan.days.map((day, index) => (
        <section key={day.iso} className="grid gap-2">
          <h3 className="font-display text-xl font-semibold capitalize">
            Día {index + 1}
            <span className="mt-0.5 block text-sm font-medium text-muted">
              {day.weekday} · {formatDay(day.iso)}
            </span>
          </h3>
          {day.stops.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-line px-3 py-3 text-sm text-muted">Día libre</p>
          ) : (
            <ul className="grid gap-2">
              {day.stops.map((stop, stopIndex) => {
                const Icon = ICONS[stop.quote.category];
                return (
                  <li key={`${stop.quote.id}-${stop.role}-${stopIndex}`}>
                    <button
                      type="button"
                      onClick={() => onEdit(stop.quote)}
                      className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left hover:border-clay"
                    >
                      <span className="w-12 shrink-0 text-sm font-semibold tabular-nums text-clay-deep">
                        {stop.time}
                      </span>
                      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep">
                        <Icon className="size-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-xs font-semibold text-muted">
                          {categoryLabel(stop.quote.category)} · {stop.role}
                        </span>
                        <span className="block truncate font-semibold">{quoteTitle(stop.quote)}</span>
                        <span className="block truncate text-sm text-muted">
                          {quoteMeta(stop.quote).slice(0, 2).join(" · ")}
                        </span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">
                        {stop.role === "Estadía" || stop.role === "A bordo" || stop.role === "Auto en uso"
                          ? ""
                          : formatMoney(stop.quote.amount, currency)}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      ))}
      {plan.undated.length > 0 ? (
        <section className="grid gap-2">
          <h3 className="font-display text-xl font-semibold">Sin día</h3>
          <ul className="grid gap-2">
            {plan.undated.map((quote) => (
              <li key={quote.id}>
                <button
                  type="button"
                  onClick={() => onEdit(quote)}
                  className="flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-xs font-semibold text-muted">{categoryLabel(quote.category)}</span>
                    <span className="block font-semibold">{quoteTitle(quote)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

export function PeopleView({
  onCreate,
  onEdit,
  onDelete,
}: {
  onCreate: () => void;
  onEdit: (person: Person) => void;
  onDelete: (person: Person) => void;
}) {
  const { trip, math } = useMath();

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold">Personas</h2>
          <p className="text-sm text-pretty text-muted">
            Cada quien puede ir a todo el viaje, solo a una categoría o a un tramo de fechas.
          </p>
        </div>
        <Button variant="primary" onClick={onCreate}>
          <Plus className="size-4" />
          Agregar persona
        </Button>
      </div>

      {trip.people.length === 0 ? (
        <Empty
          title="Nadie en el viaje todavía"
          body="Agrega a quienes viajan. El nombre es obligatorio; correo y teléfono no."
        />
      ) : (
        <ul className="grid gap-3">
          {trip.people.map((person, index) => {
            const row = math.people[person.id];
            const contact = [person.email, person.phone].filter(Boolean).join(" · ");
            return (
              <li key={person.id} className="rounded-2xl border border-line bg-card p-4">
                <div className="flex items-start gap-3">
                  <Avatar name={person.name} tone={index % 2 ? "pine" : "clay"} />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-xl font-semibold">{person.name}</h3>
                    <p className="text-sm text-muted">{scopeLabel(person.scope)}</p>
                    {contact ? <p className="truncate text-sm text-muted">{contact}</p> : null}
                  </div>
                </div>
                <p className="mt-3 text-sm">
                  Le corresponden{" "}
                  <span className="font-semibold tabular-nums">
                    {formatCents(row?.assignedCents ?? 0, trip.currency)}
                  </span>
                  {row && row.pendingCents > 0 ? (
                    <span className="text-muted">
                      {" "}
                      · {formatCents(row.pendingCents, trip.currency)} todavía sin quien pague
                    </span>
                  ) : null}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button onClick={() => onEdit(person)}>
                    <Pencil className="size-4" />
                    Editar
                  </Button>
                  <Button variant="danger" onClick={() => onDelete(person)}>
                    <Trash2 className="size-4" />
                    Eliminar
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function BalancesView({
  onMarkPaid,
  onUndo,
}: {
  onMarkPaid: (fromId: string, toId: string, amount: number) => void;
  onUndo: (id: string) => void;
}) {
  const { trip, math } = useMath();
  const name = (id: string) => trip.people.find((person) => person.id === id)?.name ?? "Alguien";

  return (
    <div className="grid gap-5">
      <div>
        <h2 className="font-display text-2xl font-semibold">Saldos</h2>
        <p className="mt-1 max-w-2xl text-sm text-pretty text-muted">
          A cada persona le corresponde su parte de las cotizaciones. El saldo compara eso con lo que ya pagó de su
          bolsillo. Si el saldo es positivo, el grupo le debe. Si es negativo, debe. Las cotizaciones que nadie ha
          pagado aparecen como pendientes y no generan deuda hasta que marques quién las asumió.
        </p>
      </div>

      {math.unassignedCents > 0 ? (
        <Callout tone="clay">
          Hay {formatCents(math.unassignedCents, trip.currency)} sin repartir porque faltan personas o los porcentajes
          no suman 100%.
        </Callout>
      ) : null}

      {trip.people.length === 0 ? (
        <Empty title="Sin personas no hay saldos" body="Agrega a quienes viajan para ver cuánto le toca a cada una." />
      ) : (
        <ul className="grid gap-3">
          {trip.people.map((person, index) => {
            const row = math.people[person.id];
            const balance = row?.balanceCents ?? 0;
            return (
              <li key={person.id} className="rounded-2xl border border-line bg-card p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={person.name} tone={index % 2 ? "pine" : "clay"} />
                  <div>
                    <h3 className="font-semibold">{person.name}</h3>
                    <p className="text-sm text-muted">{scopeLabel(person.scope)}</p>
                  </div>
                </div>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <MoneyItem label="Le corresponde" value={formatCents(row?.assignedCents ?? 0, trip.currency)} />
                  <MoneyItem label="Ha pagado" value={formatCents(row?.paidCents ?? 0, trip.currency)} />
                  <MoneyItem label="Pendiente de asumir" value={formatCents(row?.pendingCents ?? 0, trip.currency)} />
                  <MoneyItem
                    label="Saldo"
                    value={
                      balance > 0
                        ? `Le deben ${formatCents(balance, trip.currency)}`
                        : balance < 0
                          ? `Debe ${formatCents(-balance, trip.currency)}`
                          : "En cero"
                    }
                    tone={balance > 0 ? "pine" : balance < 0 ? "clay" : "muted"}
                  />
                </dl>
              </li>
            );
          })}
        </ul>
      )}

      <section className="grid gap-3">
        <h3 className="font-display text-xl font-semibold">Para quedar a mano</h3>
        {math.transfers.length === 0 ? (
          <Callout tone="pine">
            {trip.quotes.length === 0
              ? "Cuando haya cotizaciones pagadas, aquí verás quién le paga a quién."
              : "No hay deudas entre personas. Si falta dinero por asumir, márcalo en la cotización."}
          </Callout>
        ) : (
          <ul className="grid gap-3">
            {math.transfers.map((transfer) => (
              <li
                key={`${transfer.fromId}-${transfer.toId}-${transfer.cents}`}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-medium">
                    {name(transfer.fromId)} le paga a {name(transfer.toId)}
                  </p>
                  <p className="font-display text-2xl font-semibold tabular-nums">
                    {formatCents(transfer.cents, trip.currency)}
                  </p>
                </div>
                <Button
                  variant="pine"
                  onClick={() => onMarkPaid(transfer.fromId, transfer.toId, transfer.cents / 100)}
                >
                  <Check className="size-4" />
                  Marcar como realizado
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {trip.payments.length > 0 ? (
        <section className="grid gap-3">
          <h3 className="font-display text-xl font-semibold">Pagos ya realizados</h3>
          <ul className="grid gap-2">
            {[...trip.payments].reverse().map((payment) => (
              <li
                key={payment.id}
                className="flex flex-col gap-2 rounded-2xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center"
              >
                <p className="min-w-0 flex-1 text-sm">
                  <span className="font-medium">
                    {name(payment.fromId)} → {name(payment.toId)}
                  </span>
                  <span className="text-muted">
                    {" "}
                    · {formatMoney(payment.amount, trip.currency)} · {formatDay(payment.createdAt.slice(0, 10))}
                  </span>
                </p>
                <Button variant="ghost" onClick={() => onUndo(payment.id)}>
                  <Undo2 className="size-4" />
                  Deshacer
                </Button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

function MoneyItem({
  label,
  value,
  tone = "ink",
}: {
  label: string;
  value: string;
  tone?: "ink" | "pine" | "clay" | "muted";
}) {
  const color =
    tone === "pine" ? "text-pine" : tone === "clay" ? "text-clay-deep" : tone === "muted" ? "text-muted" : "text-ink";
  return (
    <div>
      <dt className="text-muted">{label}</dt>
      <dd className={`font-semibold tabular-nums ${color}`}>{value}</dd>
    </div>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-line bg-card px-4 py-8">
      <h3 className="font-display text-xl font-semibold">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-pretty text-muted">{body}</p>
    </div>
  );
}
