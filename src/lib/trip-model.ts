export type CategoryId =
  | "vuelos"
  | "hospedaje"
  | "cruceros"
  | "alimentacion"
  | "actividades"
  | "movilizacion"
  | "alquiler"
  | "otros";

export type SplitMode = "igual" | "porcentaje";

export type MealId = "desayuno" | "almuerzo" | "cena" | "postre";

export type FlightType = "oneway" | "idayvuelta";

export type Scope =
  | { type: "todo" }
  | { type: "categoria"; category: CategoryId }
  | { type: "tramo"; from: string; to: string; label: string };

export interface Person {
  id: string;
  name: string;
  email: string;
  phone: string;
  scope: Scope;
}

export interface Share {
  personId: string;
  percent: number;
}

interface QuoteBase {
  id: string;
  amount: number;
  payerId: string | null;
  splitMode: SplitMode;
  shares: Share[];
  notes: string;
  date: string;
  dateEnd: string;
}

export interface FlightQuote extends QuoteBase {
  category: "vuelos";
  flight: {
    departureAirport: string;
    arrivalAirport: string;
    departureTime: string;
    arrivalTime: string;
    returnTime: string;
    flightNumber: string;
    flightType: FlightType;
  };
}

export interface LodgingQuote extends QuoteBase {
  category: "hospedaje";
  lodging: {
    hotelName: string;
    city: string;
    address: string;
    website: string;
    pricePerNight: number;
    parking: boolean;
    breakfast: boolean;
    kitchen: boolean;
  };
}

export interface FoodQuote extends QuoteBase {
  category: "alimentacion";
  food: {
    restaurantName: string;
    cuisine: string;
    city: string;
    address: string;
    link: string;
    priceTier: "$" | "$$" | "$$$";
    meals: MealId[];
  };
}

export interface CruiseQuote extends QuoteBase {
  category: "cruceros";
  cruise: {
    line: string;
    destinations: string[];
    days: number;
    port: string;
  };
}

export interface CarRentalQuote extends QuoteBase {
  category: "alquiler";
  car: {
    company: string;
    carType: string;
    pickupTime: string;
    returnTime: string;
    insurance: boolean;
  };
}

export interface BasicQuote extends QuoteBase {
  category: "actividades" | "movilizacion" | "otros";
  basic: {
    name: string;
    description: string;
    location: string;
  };
}

export type Quote = FlightQuote | LodgingQuote | FoodQuote | CruiseQuote | CarRentalQuote | BasicQuote;

export interface Payment {
  id: string;
  fromId: string;
  toId: string;
  amount: number;
  note: string;
  createdAt: string;
}

export interface TripData {
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  example: boolean;
  people: Person[];
  quotes: Quote[];
  payments: Payment[];
}

export interface Filters {
  category: CategoryId | "todas";
  personId: string;
  from: string;
  to: string;
}

export const EMPTY_FILTERS: Filters = {
  category: "todas",
  personId: "todas",
  from: "",
  to: "",
};

export const CATEGORIES: { id: CategoryId; label: string; blurb: string }[] = [
  { id: "vuelos", label: "Vuelos", blurb: "One way o ida y vuelta" },
  { id: "hospedaje", label: "Hospedaje", blurb: "Noches, ciudad y servicios" },
  { id: "cruceros", label: "Cruceros", blurb: "Naviera, destinos y duración" },
  { id: "alimentacion", label: "Alimentación", blurb: "Restaurantes y comidas" },
  { id: "actividades", label: "Actividades", blurb: "Tours, entradas y planes" },
  { id: "movilizacion", label: "Movilización", blurb: "Traslados y transporte" },
  { id: "alquiler", label: "Alquiler de auto", blurb: "Recogida, devolución y seguro" },
  { id: "otros", label: "Otros", blurb: "Seguros y gastos sueltos" },
];

export const MEALS: { id: MealId; label: string }[] = [
  { id: "desayuno", label: "Desayuno" },
  { id: "almuerzo", label: "Almuerzo" },
  { id: "cena", label: "Cena" },
  { id: "postre", label: "Postre" },
];

export const FLIGHT_TYPES: { id: FlightType; label: string }[] = [
  { id: "oneway", label: "One way" },
  { id: "idayvuelta", label: "Ida y vuelta" },
];

export function normalizeFlightType(value: string): FlightType {
  const raw = value.trim().toLowerCase();
  if (raw === "idayvuelta" || raw === "ida y vuelta" || raw === "roundtrip") return "idayvuelta";
  return "oneway";
}

export function normalizeTrip(trip: TripData): TripData {
  return {
    ...trip,
    quotes: trip.quotes.map((quote) => {
      if (quote.category !== "vuelos") return quote;
      const flightType = normalizeFlightType(String(quote.flight.flightType ?? ""));
      return {
        ...quote,
        dateEnd: flightType === "idayvuelta" ? quote.dateEnd : "",
        flight: {
          ...quote.flight,
          flightType,
          returnTime: quote.flight.returnTime || "",
        },
      };
    }),
  };
}

export const CURRENCIES: { code: string; label: string }[] = [
  { code: "USD", label: "Dólar estadounidense (USD)" },
  { code: "MXN", label: "Peso mexicano (MXN)" },
  { code: "EUR", label: "Euro (EUR)" },
  { code: "COP", label: "Peso colombiano (COP)" },
  { code: "CRC", label: "Colón costarricense (CRC)" },
  { code: "ARS", label: "Peso argentino (ARS)" },
  { code: "CLP", label: "Peso chileno (CLP)" },
  { code: "PEN", label: "Sol peruano (PEN)" },
  { code: "GTQ", label: "Quetzal (GTQ)" },
  { code: "BRL", label: "Real (BRL)" },
];

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function categoryLabel(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function flightTypeLabel(id: FlightType): string {
  return FLIGHT_TYPES.find((t) => t.id === id)?.label ?? id;
}

export function mealLabel(id: MealId): string {
  return MEALS.find((m) => m.id === id)?.label ?? id;
}

export function uid(): string {
  return crypto.randomUUID();
}

export function parseDay(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

export function formatDay(iso: string): string {
  if (!iso) return "Sin fecha";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function formatDayShort(iso: string): string {
  if (!iso) return "Sin fecha";
  const [, m, d] = iso.split("-").map(Number);
  if (!m || !d) return iso;
  return `${d} ${MONTHS[m - 1]}`;
}

export function formatRange(start: string, end: string): string {
  if (!start && !end) return "Fechas por definir";
  if (start && end && start !== end) return `${formatDay(start)} – ${formatDay(end)}`;
  return formatDay(start || end);
}

export function nightsBetween(start: string, end: string): number | null {
  if (!start || !end) return null;
  const n = Math.round((parseDay(end).getTime() - parseDay(start).getTime()) / 86_400_000);
  return n;
}

export function formatMoney(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("es-EC", {
      style: "currency",
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

export function formatCents(cents: number, currency: string): string {
  return formatMoney(cents / 100, currency);
}

export function formatPercent(n: number): string {
  const rounded = Math.round(n * 100) / 100;
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(2)}%`;
}

export function toCents(amount: number): number {
  return Math.round(amount * 100);
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function scopeLabel(scope: Scope): string {
  if (scope.type === "todo") return "Todo el viaje";
  if (scope.type === "categoria") return `Solo ${categoryLabel(scope.category).toLowerCase()}`;
  const name = scope.label ? `${scope.label} · ` : "";
  return `${name}${formatDayShort(scope.from)} – ${formatDayShort(scope.to)}`;
}

export function personCovers(
  person: Person,
  quote: { category: CategoryId; date: string; dateEnd: string },
): boolean {
  if (person.scope.type === "todo") return true;
  if (person.scope.type === "categoria") return person.scope.category === quote.category;
  if (!quote.date || !person.scope.from || !person.scope.to) return false;
  const end = quote.dateEnd || quote.date;
  return quote.date <= person.scope.to && person.scope.from <= end;
}

export function quoteTitle(quote: Quote): string {
  switch (quote.category) {
    case "vuelos":
      return `${quote.flight.departureAirport} → ${quote.flight.arrivalAirport}`;
    case "hospedaje":
      return quote.lodging.hotelName || "Hospedaje";
    case "alimentacion":
      return quote.food.restaurantName || "Comida";
    case "cruceros": {
      const places = quote.cruise.destinations.filter(Boolean).join(", ");
      return [quote.cruise.line, places].filter(Boolean).join(" · ") || "Crucero";
    }
    case "alquiler":
      return [quote.car.company, quote.car.carType].filter(Boolean).join(" · ") || "Alquiler de auto";
    default:
      return quote.basic.name || categoryLabel(quote.category);
  }
}

export function quoteMeta(quote: Quote): string[] {
  switch (quote.category) {
    case "vuelos": {
      const kind = `${flightTypeLabel(quote.flight.flightType)} · ${quote.flight.flightNumber}`;
      if (quote.flight.flightType === "idayvuelta") {
        return [
          kind,
          quote.date ? `Ida ${formatDayShort(quote.date)} · ${quote.flight.departureTime || "—"}` : "",
          quote.dateEnd ? `Vuelta ${formatDayShort(quote.dateEnd)} · ${quote.flight.returnTime || "—"}` : "",
        ].filter(Boolean);
      }
      return [
        kind,
        quote.date ? `${formatDayShort(quote.date)} · ${quote.flight.departureTime || "—"}` : "",
      ].filter(Boolean);
    }
    case "hospedaje": {
      const nights = nightsBetween(quote.date, quote.dateEnd);
      const amenities = [
        quote.lodging.breakfast ? "Desayuno" : "",
        quote.lodging.parking ? "Parqueo" : "",
        quote.lodging.kitchen ? "Cocina" : "",
      ].filter(Boolean);
      return [
        [quote.lodging.city, nights != null && nights > 0 ? `${nights} ${nights === 1 ? "noche" : "noches"}` : ""]
          .filter(Boolean)
          .join(" · "),
        quote.date ? `${formatDayShort(quote.date)} – ${formatDayShort(quote.dateEnd)}` : "",
        amenities.join(" · "),
      ].filter(Boolean);
    }
    case "alimentacion":
      return [
        [quote.food.cuisine, quote.food.priceTier, quote.food.city].filter(Boolean).join(" · "),
        quote.food.meals.map(mealLabel).join(", "),
        quote.date ? formatDayShort(quote.date) : "",
      ].filter(Boolean);
    case "cruceros": {
      const days = quote.cruise.days;
      return [
        [quote.cruise.port ? `Sale de ${quote.cruise.port}` : "", days > 0 ? `${days} ${days === 1 ? "día" : "días"}` : ""]
          .filter(Boolean)
          .join(" · "),
        quote.date ? `${formatDayShort(quote.date)} – ${formatDayShort(quote.dateEnd)}` : "",
      ].filter(Boolean);
    }
    case "alquiler":
      return [
        quote.date
          ? `Recoge ${formatDayShort(quote.date)}${quote.car.pickupTime ? ` · ${quote.car.pickupTime}` : ""}`
          : "",
        quote.dateEnd
          ? `Devuelve ${formatDayShort(quote.dateEnd)}${quote.car.returnTime ? ` · ${quote.car.returnTime}` : ""}`
          : "",
        quote.car.insurance ? "Incluye seguro" : "Sin seguro",
      ].filter(Boolean);
    default:
      return [quote.date ? formatDay(quote.date) : "", quote.basic.location, quote.basic.description].filter(
        Boolean,
      );
  }
}

const WEEKDAY = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];

export interface ItineraryStop {
  quote: Quote;
  role: string;
  time: string;
  sort: string;
}

export interface ItineraryDay {
  iso: string;
  weekday: string;
  stops: ItineraryStop[];
}

function addDays(iso: string, days: number): string {
  const date = parseDay(iso);
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function quoteSpansDay(quote: Quote, iso: string): boolean {
  if (!quote.date) return false;
  if (quote.category === "vuelos") {
    if (quote.date === iso) return true;
    return quote.flight.flightType === "idayvuelta" && quote.dateEnd === iso;
  }
  const end = quote.dateEnd && quote.dateEnd >= quote.date ? quote.dateEnd : quote.date;
  return quote.date <= iso && iso <= end;
}

function stopsOnDay(quote: Quote, iso: string): ItineraryStop[] {
  if (quote.category === "vuelos" && quote.flight.flightType === "idayvuelta") {
    const stops: ItineraryStop[] = [];
    if (quote.date === iso) {
      stops.push({ quote, role: "Ida", time: quote.flight.departureTime, sort: quote.flight.departureTime || "99:00" });
    }
    if (quote.dateEnd === iso) {
      stops.push({ quote, role: "Vuelta", time: quote.flight.returnTime, sort: quote.flight.returnTime || "99:10" });
    }
    return stops;
  }
  if (quote.category === "vuelos") {
    return [{ quote, role: "One way", time: quote.flight.departureTime, sort: quote.flight.departureTime || "99:00" }];
  }
  if (quote.category === "alquiler") {
    if (iso === quote.date) {
      return [{ quote, role: "Recogida", time: quote.car.pickupTime, sort: quote.car.pickupTime || "10:00" }];
    }
    if (iso === quote.dateEnd) {
      return [{ quote, role: "Devolución", time: quote.car.returnTime, sort: quote.car.returnTime || "18:00" }];
    }
    return [{ quote, role: "Auto en uso", time: "", sort: "00:20" }];
  }
  if (quote.category === "hospedaje") {
    if (iso === quote.date) return [{ quote, role: "Entrada", time: "", sort: "15:00" }];
    if (quote.dateEnd && iso === quote.dateEnd && quote.dateEnd !== quote.date) {
      return [{ quote, role: "Salida", time: "", sort: "11:00" }];
    }
    return [{ quote, role: "Estadía", time: "", sort: "00:10" }];
  }
  if (quote.category === "cruceros") {
    if (iso === quote.date) return [{ quote, role: "Embarque", time: "", sort: "16:00" }];
    if (quote.dateEnd && iso === quote.dateEnd && quote.dateEnd !== quote.date) {
      return [{ quote, role: "Desembarque", time: "", sort: "08:00" }];
    }
    return [{ quote, role: "A bordo", time: "", sort: "00:15" }];
  }
  if (quote.category === "alimentacion") {
    const order: Record<MealId, string> = { desayuno: "08:00", almuerzo: "13:00", cena: "19:30", postre: "21:00" };
    const first = MEALS.find((meal) => quote.food.meals.includes(meal.id));
    return [{ quote, role: quote.food.meals.map(mealLabel).join(", ") || "Comida", time: "", sort: first ? order[first.id] : "12:30" }];
  }
  return [{ quote, role: categoryLabel(quote.category), time: "", sort: "17:00" }];
}

export function itineraryOf(trip: TripData): { days: ItineraryDay[]; undated: Quote[] } {
  const undated = trip.quotes.filter((quote) => !quote.date);
  const dated = trip.quotes.filter((quote) => quote.date);
  if (dated.length === 0 && !trip.startDate) return { days: [], undated };

  let start = trip.startDate || dated[0].date;
  let end = trip.endDate || start;
  for (const quote of dated) {
    if (quote.date < start) start = quote.date;
    const finish = quote.dateEnd && quote.dateEnd > quote.date ? quote.dateEnd : quote.date;
    if (finish > end) end = finish;
  }
  if (end < start) end = start;

  const span = nightsBetween(start, end) ?? 0;
  const isos: string[] = [];
  if (span <= 62) {
    for (let i = 0; i <= span; i += 1) isos.push(addDays(start, i));
  } else {
    const seen = new Set<string>();
    for (const quote of dated) {
      const finish = quote.dateEnd && quote.dateEnd > quote.date ? quote.dateEnd : quote.date;
      if (quote.category === "vuelos") {
        seen.add(quote.date);
        if (quote.flight.flightType === "idayvuelta" && quote.dateEnd) seen.add(quote.dateEnd);
      } else if (nightsBetween(quote.date, finish)! <= 62) {
        for (let i = 0; i <= nightsBetween(quote.date, finish)!; i += 1) seen.add(addDays(quote.date, i));
      } else {
        seen.add(quote.date);
        if (finish !== quote.date) seen.add(finish);
      }
    }
    isos.push(...[...seen].sort());
  }

  const days = isos.map((iso) => ({
    iso,
    weekday: WEEKDAY[parseDay(iso).getDay()] ?? "",
    stops: trip.quotes
      .filter((quote) => quoteSpansDay(quote, iso))
      .flatMap((quote) => stopsOnDay(quote, iso))
      .sort((a, b) => a.sort.localeCompare(b.sort) || quoteTitle(a.quote).localeCompare(quoteTitle(b.quote), "es")),
  }));

  return { days, undated };
}

export function quoteMatches(quote: Quote, filters: Filters): boolean {
  if (filters.category !== "todas" && quote.category !== filters.category) return false;
  if (filters.personId !== "todas" && !quote.shares.some((share) => share.personId === filters.personId)) {
    return false;
  }
  if (filters.from || filters.to) {
    if (!quote.date) return false;
    const end = quote.dateEnd || quote.date;
    if (filters.from && end < filters.from) return false;
    if (filters.to && quote.date > filters.to) return false;
  }
  return true;
}

function splitEqual(totalCents: number, count: number): number[] {
  if (count <= 0) return [];
  const base = Math.floor(totalCents / count);
  const extra = totalCents - base * count;
  return Array.from({ length: count }, (_, index) => base + (index < extra ? 1 : 0));
}

function splitByPercent(totalCents: number, percents: number[]): number[] {
  const raw = percents.map((percent) => (totalCents * percent) / 100);
  const floors = raw.map((value) => Math.floor(value));
  let remainder = totalCents - floors.reduce((sum, value) => sum + value, 0);
  const order = raw
    .map((value, index) => ({ index, fraction: value - Math.floor(value) }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index);
  const out = [...floors];
  for (const item of order) {
    if (remainder <= 0) break;
    out[item.index] += 1;
    remainder -= 1;
  }
  return out;
}

export function allocate(
  quote: Quote,
):
  | { ok: true; parts: { personId: string; cents: number }[] }
  | { ok: false; reason: "vacio" | "porcentaje" } {
  const shares = quote.shares.filter((share) => share.personId);
  if (shares.length === 0) return { ok: false, reason: "vacio" };
  const total = toCents(quote.amount);
  if (quote.splitMode === "porcentaje") {
    const sum = shares.reduce((acc, share) => acc + share.percent, 0);
    if (Math.abs(sum - 100) > 0.05) return { ok: false, reason: "porcentaje" };
    const cents = splitByPercent(
      total,
      shares.map((share) => share.percent),
    );
    return {
      ok: true,
      parts: shares.map((share, index) => ({ personId: share.personId, cents: cents[index] ?? 0 })),
    };
  }
  const cents = splitEqual(total, shares.length);
  return {
    ok: true,
    parts: shares.map((share, index) => ({ personId: share.personId, cents: cents[index] ?? 0 })),
  };
}

export function allocationIssue(quote: Quote): string | null {
  const result = allocate(quote);
  if (result.ok) return null;
  if (result.reason === "vacio") {
    return "Sin personas asignadas: no entra en el reparto hasta que elijas quién la comparte.";
  }
  const sum = quote.shares.reduce((acc, share) => acc + share.percent, 0);
  return `Los porcentajes suman ${formatPercent(sum)}. Deben sumar 100% para poder repartirla.`;
}

export interface PersonMath {
  assignedCents: number;
  paidCents: number;
  pendingCents: number;
  balanceCents: number;
}

export interface Transfer {
  fromId: string;
  toId: string;
  cents: number;
}

export interface TripMath {
  totalCents: number;
  byCategory: Record<CategoryId, { cents: number; count: number }>;
  unassignedCents: number;
  invalidQuoteIds: string[];
  unpaidCents: number;
  paidCents: number;
  people: Record<string, PersonMath>;
  transfers: Transfer[];
}

function emptyCategoryMap(): Record<CategoryId, { cents: number; count: number }> {
  return {
    vuelos: { cents: 0, count: 0 },
    hospedaje: { cents: 0, count: 0 },
    cruceros: { cents: 0, count: 0 },
    alimentacion: { cents: 0, count: 0 },
    actividades: { cents: 0, count: 0 },
    movilizacion: { cents: 0, count: 0 },
    alquiler: { cents: 0, count: 0 },
    otros: { cents: 0, count: 0 },
  };
}

export function summarize(trip: TripData): TripMath {
  const byCategory = emptyCategoryMap();
  const people: Record<string, PersonMath> = {};
  for (const person of trip.people) {
    people[person.id] = { assignedCents: 0, paidCents: 0, pendingCents: 0, balanceCents: 0 };
  }

  let totalCents = 0;
  let unassignedCents = 0;
  let unpaidCents = 0;
  let paidCents = 0;
  const invalidQuoteIds: string[] = [];

  for (const quote of trip.quotes) {
    const cents = toCents(quote.amount);
    totalCents += cents;
    byCategory[quote.category].cents += cents;
    byCategory[quote.category].count += 1;

    const allocation = allocate(quote);
    if (!allocation.ok) {
      unassignedCents += cents;
      invalidQuoteIds.push(quote.id);
      continue;
    }

    const payerId = quote.payerId && people[quote.payerId] ? quote.payerId : null;
    if (payerId) {
      people[payerId].paidCents += cents;
      people[payerId].balanceCents += cents;
      paidCents += cents;
    } else {
      unpaidCents += cents;
    }

    for (const part of allocation.parts) {
      const row = people[part.personId];
      if (!row) continue;
      row.assignedCents += part.cents;
      if (payerId) row.balanceCents -= part.cents;
      else row.pendingCents += part.cents;
    }
  }

  for (const payment of trip.payments) {
    const from = people[payment.fromId];
    const to = people[payment.toId];
    if (!from || !to) continue;
    const cents = toCents(payment.amount);
    from.balanceCents += cents;
    to.balanceCents -= cents;
  }

  return {
    totalCents,
    byCategory,
    unassignedCents,
    invalidQuoteIds,
    unpaidCents,
    paidCents,
    people,
    transfers: simplify(people),
  };
}

function simplify(people: Record<string, PersonMath>): Transfer[] {
  const debtors: { id: string; cents: number }[] = [];
  const creditors: { id: string; cents: number }[] = [];
  for (const [id, row] of Object.entries(people)) {
    if (row.balanceCents >= 1) creditors.push({ id, cents: row.balanceCents });
    else if (row.balanceCents <= -1) debtors.push({ id, cents: -row.balanceCents });
  }
  debtors.sort((a, b) => b.cents - a.cents || a.id.localeCompare(b.id));
  creditors.sort((a, b) => b.cents - a.cents || a.id.localeCompare(b.id));

  const transfers: Transfer[] = [];
  let i = 0;
  let j = 0;
  while (i < debtors.length && j < creditors.length) {
    const cents = Math.min(debtors[i].cents, creditors[j].cents);
    if (cents > 0) transfers.push({ fromId: debtors[i].id, toId: creditors[j].id, cents });
    debtors[i].cents -= cents;
    creditors[j].cents -= cents;
    if (debtors[i].cents === 0) i += 1;
    if (creditors[j].cents === 0) j += 1;
  }
  return transfers;
}

export function sortQuotes(quotes: Quote[]): Quote[] {
  return [...quotes].sort((a, b) => {
    if (!a.date && !b.date) return a.id.localeCompare(b.id);
    if (!a.date) return 1;
    if (!b.date) return -1;
    return a.date.localeCompare(b.date) || a.id.localeCompare(b.id);
  });
}

export function slugify(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return slug || "viaje";
}

function csvCell(value: string | number): string {
  const text = String(value);
  if (/[",\n;]/.test(text)) return `"${text.replace(/"/g, '""')}"`;
  return text;
}

function personName(trip: TripData, id: string | null): string {
  if (!id) return "";
  return trip.people.find((person) => person.id === id)?.name ?? "";
}

const QUOTE_COLUMNS = [
  "id",
  "categoria",
  "monto",
  "pago_por",
  "reparto",
  "fecha",
  "fecha_fin",
  "notas",
  "aeropuerto_salida",
  "aeropuerto_llegada",
  "hora_salida",
  "hora_llegada",
  "hora_regreso",
  "numero_vuelo",
  "tipo_vuelo",
  "hotel",
  "ciudad",
  "direccion",
  "web",
  "precio_noche",
  "parqueo",
  "desayuno",
  "cocina",
  "restaurante",
  "tipo_comida",
  "enlace",
  "rango",
  "comidas",
  "naviera",
  "destinos_crucero",
  "dias_crucero",
  "puerto",
  "nombre_item",
  "descripcion",
  "ubicacion",
  "auto_compania",
  "auto_tipo",
  "hora_recogida",
  "hora_devolucion",
  "seguro",
] as const;

const CSV_SECTIONS = new Set(["viaje", "personas", "cotizaciones", "partes", "pagos", "resumen"]);

export class TripCsvError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "TripCsvError";
  }
}

export function buildCsv(trip: TripData): string {
  const rows: string[][] = [["travesia_version", "1"]];

  rows.push(["viaje"]);
  rows.push(["nombre", "destino", "salida", "regreso", "moneda"]);
  rows.push([trip.name, trip.destination, trip.startDate, trip.endDate, trip.currency]);

  rows.push(["personas"]);
  rows.push(["id", "nombre", "correo", "telefono", "cobertura", "categoria", "desde", "hasta", "etiqueta"]);
  for (const person of trip.people) {
    rows.push([
      person.id,
      person.name,
      person.email,
      person.phone,
      person.scope.type,
      person.scope.type === "categoria" ? person.scope.category : "",
      person.scope.type === "tramo" ? person.scope.from : "",
      person.scope.type === "tramo" ? person.scope.to : "",
      person.scope.type === "tramo" ? person.scope.label : "",
    ]);
  }

  rows.push(["cotizaciones"]);
  rows.push([...QUOTE_COLUMNS]);
  for (const quote of sortQuotes(trip.quotes)) rows.push(quoteToCsvRow(quote));

  rows.push(["partes"]);
  rows.push(["cotizacion", "persona", "porcentaje"]);
  for (const quote of sortQuotes(trip.quotes)) {
    for (const part of quote.shares) {
      rows.push([quote.id, part.personId, trimCsvNumber(part.percent)]);
    }
  }

  rows.push(["pagos"]);
  rows.push(["id", "de", "para", "monto", "nota", "fecha"]);
  for (const payment of trip.payments) {
    rows.push([
      payment.id,
      payment.fromId,
      payment.toId,
      payment.amount.toFixed(2),
      payment.note,
      payment.createdAt,
    ]);
  }

  rows.push(["resumen"]);
  rows.push(...summaryRows(trip));

  return `\uFEFF${rows.map((line) => line.map(csvCell).join(",")).join("\n")}`;
}

export function tripFromCsv(text: string): TripData {
  const rows = parseCsvRows(text);
  if (rows.length === 0) throw new TripCsvError("El archivo está vacío.");
  const version = rows[0].map((cell) => cell.trim());
  if (version[0] !== "travesia_version" || version[1] !== "1") {
    throw new TripCsvError(
      "Este archivo no se puede cargar. Tiene que ser un CSV exportado desde Travesía; un resumen viejo no trae el viaje completo.",
    );
  }

  const tables = csvTables(rows.slice(1));
  const viaje = tables.viaje[0];
  if (!viaje) throw new TripCsvError("El archivo no trae los datos del viaje.");
  const name = cell(viaje, "nombre");
  if (!name) throw new TripCsvError("El viaje no tiene nombre.");

  const people = tables.personas.map((row, index) => personFromCsv(row, index));
  const ids = new Set<string>();
  for (const person of people) {
    if (ids.has(person.id)) throw new TripCsvError(`La persona “${person.name}” está repetida.`);
    ids.add(person.id);
  }

  const shares = new Map<string, Share[]>();
  for (const row of tables.partes) {
    const quoteId = cell(row, "cotizacion");
    const personId = cell(row, "persona");
    if (!quoteId || !personId) continue;
    if (!ids.has(personId)) {
      throw new TripCsvError("Una parte del reparto apunta a una persona que no está en el archivo.");
    }
    const percent = readNumber(cell(row, "porcentaje"), "Un porcentaje");
    if (percent < 0 || percent > 100) throw new TripCsvError("Un porcentaje del reparto tiene que estar entre 0 y 100.");
    const list = shares.get(quoteId) ?? [];
    list.push({ personId, percent });
    shares.set(quoteId, list);
  }

  const quotes = tables.cotizaciones.map((row, index) => quoteFromCsv(row, index, ids, shares));
  const quoteIds = new Set(quotes.map((quote) => quote.id));
  for (const quoteId of shares.keys()) {
    if (!quoteIds.has(quoteId)) {
      throw new TripCsvError("Hay un reparto de una cotización que no existe en el archivo.");
    }
  }

  const payments = tables.pagos.map((row, index) => paymentFromCsv(row, index, ids));

  return {
    name,
    destination: cell(viaje, "destino"),
    startDate: readDate(cell(viaje, "salida"), "La salida del viaje"),
    endDate: readDate(cell(viaje, "regreso"), "El regreso del viaje"),
    currency: readCurrency(cell(viaje, "moneda")),
    example: false,
    people,
    quotes,
    payments,
  };
}

function quoteToCsvRow(quote: Quote): string[] {
  const row: Record<string, string> = {
    id: quote.id,
    categoria: quote.category,
    monto: quote.amount.toFixed(2),
    pago_por: quote.payerId ?? "",
    reparto: quote.splitMode,
    fecha: quote.date,
    fecha_fin: quote.dateEnd,
    notas: quote.notes,
  };
  if (quote.category === "vuelos") {
    row.aeropuerto_salida = quote.flight.departureAirport;
    row.aeropuerto_llegada = quote.flight.arrivalAirport;
    row.hora_salida = quote.flight.departureTime;
    row.hora_llegada = quote.flight.arrivalTime;
    row.hora_regreso = quote.flight.returnTime;
    row.numero_vuelo = quote.flight.flightNumber;
    row.tipo_vuelo = quote.flight.flightType;
  } else if (quote.category === "hospedaje") {
    row.hotel = quote.lodging.hotelName;
    row.ciudad = quote.lodging.city;
    row.direccion = quote.lodging.address;
    row.web = quote.lodging.website;
    row.precio_noche = trimCsvNumber(quote.lodging.pricePerNight);
    row.parqueo = quote.lodging.parking ? "si" : "no";
    row.desayuno = quote.lodging.breakfast ? "si" : "no";
    row.cocina = quote.lodging.kitchen ? "si" : "no";
  } else if (quote.category === "alimentacion") {
    row.restaurante = quote.food.restaurantName;
    row.tipo_comida = quote.food.cuisine;
    row.ciudad = quote.food.city;
    row.direccion = quote.food.address;
    row.enlace = quote.food.link;
    row.rango = quote.food.priceTier;
    row.comidas = quote.food.meals.join("|");
  } else if (quote.category === "cruceros") {
    row.naviera = quote.cruise.line;
    row.destinos_crucero = quote.cruise.destinations.join("|");
    row.dias_crucero = String(quote.cruise.days);
    row.puerto = quote.cruise.port;
  } else if (quote.category === "alquiler") {
    row.auto_compania = quote.car.company;
    row.auto_tipo = quote.car.carType;
    row.hora_recogida = quote.car.pickupTime;
    row.hora_devolucion = quote.car.returnTime;
    row.seguro = quote.car.insurance ? "si" : "no";
  } else {
    row.nombre_item = quote.basic.name;
    row.descripcion = quote.basic.description;
    row.ubicacion = quote.basic.location;
  }
  return QUOTE_COLUMNS.map((column) => row[column] ?? "");
}

function summaryRows(trip: TripData): string[][] {
  const math = summarize(trip);
  const lines: string[][] = [];
  lines.push(["Viaje", trip.name]);
  lines.push(["Destino", trip.destination]);
  lines.push(["Fechas", formatRange(trip.startDate, trip.endDate)]);
  lines.push(["Moneda", trip.currency]);
  lines.push(["Total", (math.totalCents / 100).toFixed(2)]);
  lines.push([]);
  lines.push([
    "Categoría",
    "Concepto",
    "Fecha",
    "Fecha fin",
    "Monto",
    "Quién asumió",
    "Reparto",
    "Personas",
    "Detalle",
  ]);
  for (const quote of sortQuotes(trip.quotes)) {
    const people = quote.shares
      .map((part) => {
        const name = personName(trip, part.personId);
        if (!name) return "";
        return quote.splitMode === "porcentaje" ? `${name} ${formatPercent(part.percent)}` : name;
      })
      .filter(Boolean)
      .join(" | ");
    lines.push([
      categoryLabel(quote.category),
      quoteTitle(quote),
      quote.date,
      quote.dateEnd,
      quote.amount.toFixed(2),
      personName(trip, quote.payerId) || "Nadie todavía",
      quote.splitMode === "igual" ? "Partes iguales" : "Porcentajes",
      people,
      quoteMeta(quote).join(" · "),
    ]);
  }
  lines.push([]);
  lines.push(["Persona", "Le corresponde", "Ha pagado", "Pendiente de asumir", "Saldo", "Cobertura"]);
  for (const person of trip.people) {
    const row = math.people[person.id];
    lines.push([
      person.name,
      ((row?.assignedCents ?? 0) / 100).toFixed(2),
      ((row?.paidCents ?? 0) / 100).toFixed(2),
      ((row?.pendingCents ?? 0) / 100).toFixed(2),
      ((row?.balanceCents ?? 0) / 100).toFixed(2),
      scopeLabel(person.scope),
    ]);
  }
  lines.push([]);
  lines.push(["Quién paga", "A quién", "Monto", "Estado"]);
  for (const transfer of math.transfers) {
    lines.push([
      personName(trip, transfer.fromId),
      personName(trip, transfer.toId),
      (transfer.cents / 100).toFixed(2),
      "Pendiente",
    ]);
  }
  for (const payment of trip.payments) {
    lines.push([
      personName(trip, payment.fromId),
      personName(trip, payment.toId),
      payment.amount.toFixed(2),
      "Realizado",
    ]);
  }
  return lines;
}

function csvTables(rows: string[][]): Record<"viaje" | "personas" | "cotizaciones" | "partes" | "pagos", Record<string, string>[]> {
  const tables = {
    viaje: [] as Record<string, string>[],
    personas: [] as Record<string, string>[],
    cotizaciones: [] as Record<string, string>[],
    partes: [] as Record<string, string>[],
    pagos: [] as Record<string, string>[],
  };
  let section: keyof typeof tables | "resumen" | "" = "";
  let headers: string[] = [];
  for (const row of rows) {
    const key = row[0]?.trim() ?? "";
    const restEmpty = row.slice(1).every((value) => value.trim() === "");
    if (restEmpty && CSV_SECTIONS.has(key)) {
      section = key as keyof typeof tables | "resumen";
      headers = [];
      continue;
    }
    if (!section || section === "resumen") continue;
    if (headers.length === 0) {
      headers = row.map((value) => value.trim());
      continue;
    }
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      if (header) record[header] = row[index] ?? "";
    });
    tables[section].push(record);
  }
  return tables;
}

function personFromCsv(row: Record<string, string>, index: number): Person {
  const name = cell(row, "nombre");
  if (!name) throw new TripCsvError(`A la persona ${index + 1} le falta el nombre.`);
  const id = cell(row, "id") || `p-${index + 1}`;
  const coverage = cell(row, "cobertura") || "todo";
  let scope: Scope = { type: "todo" };
  if (coverage === "categoria") {
    const category = cell(row, "categoria");
    if (!CATEGORIES.some((item) => item.id === category)) {
      throw new TripCsvError(`La cobertura de ${name} no es una categoría válida.`);
    }
    scope = { type: "categoria", category: category as CategoryId };
  } else if (coverage === "tramo") {
    scope = {
      type: "tramo",
      from: readDate(cell(row, "desde"), `El tramo de ${name}`),
      to: readDate(cell(row, "hasta"), `El tramo de ${name}`),
      label: cell(row, "etiqueta"),
    };
    if (!scope.from || !scope.to) throw new TripCsvError(`El tramo de ${name} necesita fecha de inicio y de fin.`);
  } else if (coverage !== "todo") {
    throw new TripCsvError(`La cobertura de ${name} tiene que ser todo, categoria o tramo.`);
  }
  return {
    id,
    name,
    email: cell(row, "correo"),
    phone: cell(row, "telefono"),
    scope,
  };
}

function quoteFromCsv(
  row: Record<string, string>,
  index: number,
  people: Set<string>,
  shares: Map<string, Share[]>,
): Quote {
  const id = cell(row, "id") || `q-${index + 1}`;
  const category = cell(row, "categoria");
  if (!CATEGORIES.some((item) => item.id === category)) {
    throw new TripCsvError(`La cotización ${index + 1} no tiene una categoría válida.`);
  }
  const payer = cell(row, "pago_por");
  if (payer && !people.has(payer)) {
    throw new TripCsvError("Una cotización figura pagada por alguien que no está en el archivo.");
  }
  const splitRaw = cell(row, "reparto");
  const splitMode: SplitMode =
    splitRaw === "porcentaje" || splitRaw === "Porcentajes" ? "porcentaje" : "igual";
  const common = {
    id,
    amount: readNumber(cell(row, "monto"), "Un monto"),
    payerId: payer || null,
    splitMode,
    shares: shares.get(id) ?? [],
    notes: cell(row, "notas"),
    date: readDate(cell(row, "fecha"), "Una fecha"),
    dateEnd: readDate(cell(row, "fecha_fin"), "Una fecha de fin"),
  };
  if (category === "vuelos") {
    const flightType = normalizeFlightType(cell(row, "tipo_vuelo"));
    return {
      ...common,
      dateEnd: flightType === "idayvuelta" ? common.dateEnd : "",
      category: "vuelos",
      flight: {
        departureAirport: cell(row, "aeropuerto_salida"),
        arrivalAirport: cell(row, "aeropuerto_llegada"),
        departureTime: cell(row, "hora_salida"),
        arrivalTime: cell(row, "hora_llegada"),
        returnTime: cell(row, "hora_regreso"),
        flightNumber: cell(row, "numero_vuelo"),
        flightType,
      },
    };
  }
  if (category === "hospedaje") {
    return {
      ...common,
      category: "hospedaje",
      lodging: {
        hotelName: cell(row, "hotel"),
        city: cell(row, "ciudad"),
        address: cell(row, "direccion"),
        website: cell(row, "web"),
        pricePerNight: readNumber(cell(row, "precio_noche") || "0", "El precio por noche"),
        parking: readBool(cell(row, "parqueo")),
        breakfast: readBool(cell(row, "desayuno")),
        kitchen: readBool(cell(row, "cocina")),
      },
    };
  }
  if (category === "alimentacion") {
    const tier = cell(row, "rango");
    const priceTier = tier === "$$" || tier === "$$$" || tier === "$" ? tier : "$";
    const meals = cell(row, "comidas")
      .split("|")
      .map((item) => item.trim())
      .filter((item): item is MealId => MEALS.some((meal) => meal.id === item));
    return {
      ...common,
      category: "alimentacion",
      food: {
        restaurantName: cell(row, "restaurante"),
        cuisine: cell(row, "tipo_comida"),
        city: cell(row, "ciudad"),
        address: cell(row, "direccion"),
        link: cell(row, "enlace"),
        priceTier,
        meals,
      },
    };
  }
  if (category === "cruceros") {
    const days = Number(cell(row, "dias_crucero") || "0");
    return {
      ...common,
      category: "cruceros",
      cruise: {
        line: cell(row, "naviera"),
        destinations: cell(row, "destinos_crucero")
          .split("|")
          .map((item) => item.trim())
          .filter(Boolean),
        days: Number.isInteger(days) && days > 0 ? days : 0,
        port: cell(row, "puerto"),
      },
    };
  }
  if (category === "alquiler") {
    return {
      ...common,
      category: "alquiler",
      car: {
        company: cell(row, "auto_compania"),
        carType: cell(row, "auto_tipo"),
        pickupTime: cell(row, "hora_recogida"),
        returnTime: cell(row, "hora_devolucion"),
        insurance: readBool(cell(row, "seguro")),
      },
    };
  }
  return {
    ...common,
    category: category as "actividades" | "movilizacion" | "otros",
    basic: {
      name: cell(row, "nombre_item"),
      description: cell(row, "descripcion"),
      location: cell(row, "ubicacion"),
    },
  };
}

function paymentFromCsv(row: Record<string, string>, index: number, people: Set<string>): Payment {
  const fromId = cell(row, "de");
  const toId = cell(row, "para");
  if (!people.has(fromId) || !people.has(toId)) {
    throw new TripCsvError("Un pago registrado une a personas que no están en el archivo.");
  }
  return {
    id: cell(row, "id") || `pago-${index + 1}`,
    fromId,
    toId,
    amount: readNumber(cell(row, "monto"), "Un pago"),
    note: cell(row, "nota"),
    createdAt: cell(row, "fecha") || new Date().toISOString(),
  };
}

function parseCsvRows(text: string): string[][] {
  const source = text.replace(/^\uFEFF/, "");
  const sample = source.split(/\r?\n/, 1)[0] ?? "";
  const delimiter = (sample.match(/;/g) ?? []).length > (sample.match(/,/g) ?? []).length ? ";" : ",";
  const rows: string[][] = [];
  let row: string[] = [];
  let value = "";
  let quoted = false;
  for (let index = 0; index < source.length; index += 1) {
    const char = source[index];
    if (quoted) {
      if (char === '"') {
        if (source[index + 1] === '"') {
          value += '"';
          index += 1;
        } else quoted = false;
      } else value += char;
    } else if (char === '"') quoted = true;
    else if (char === delimiter) {
      row.push(value);
      value = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && source[index + 1] === "\n") index += 1;
      row.push(value);
      rows.push(row);
      row = [];
      value = "";
    } else value += char;
  }
  if (value.length > 0 || row.length > 0) {
    row.push(value);
    rows.push(row);
  }
  return rows.filter((line) => line.some((item) => item.trim() !== ""));
}

function cell(row: Record<string, string>, key: string): string {
  return (row[key] ?? "").trim();
}

function trimCsvNumber(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2);
}

function readNumber(raw: string, label: string): number {
  let text = raw.trim().replace(/[$\s]/g, "");
  if (!text) throw new TripCsvError(`${label} está vacío.`);
  const comma = text.lastIndexOf(",");
  const dot = text.lastIndexOf(".");
  if (comma >= 0 && dot >= 0) {
    text = comma > dot ? text.replace(/\./g, "").replace(",", ".") : text.replace(/,/g, "");
  } else if (comma >= 0) text = text.replace(",", ".");
  if (!/^\d+(\.\d{1,2})?$/.test(text)) throw new TripCsvError(`${label} no es un número válido.`);
  return Math.round(Number(text) * 100) / 100;
}

function readDate(raw: string, label: string): string {
  const value = raw.trim();
  if (!value) return "";
  const iso = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  const dmy = value.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  const text = iso
    ? `${iso[1]}-${iso[2]}-${iso[3]}`
    : dmy
      ? `${dmy[3]}-${dmy[2].padStart(2, "0")}-${dmy[1].padStart(2, "0")}`
      : "";
  if (!text || !isRealDate(text)) {
    throw new TripCsvError(`${label} no es una fecha válida. Usa año-mes-día, por ejemplo 2026-04-10.`);
  }
  return text;
}

function isRealDate(iso: string): boolean {
  const [year, month, day] = iso.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function readCurrency(raw: string): string {
  const code = raw.trim().toUpperCase();
  if (!code) return "USD";
  if (!/^[A-Z]{3}$/.test(code)) throw new TripCsvError("La moneda tiene que ser un código de tres letras, por ejemplo USD.");
  return code;
}

function readBool(raw: string): boolean {
  const value = raw.trim().toLowerCase();
  return value === "si" || value === "sí" || value === "true" || value === "1" || value === "yes";
}

const share = (personId: string, percent: number): Share => ({ personId, percent });

export function exampleTrip(): TripData {
  return {
    name: "Quito con amigos",
    destination: "Quito, Ecuador",
    startDate: "2026-04-10",
    endDate: "2026-04-16",
    currency: "USD",
    example: true,
    people: [
      {
        id: "p-daniela",
        name: "Daniela Vargas",
        email: "daniela.vargas@correo.com",
        phone: "",
        scope: { type: "todo" },
      },
      {
        id: "p-mateo",
        name: "Mateo Cedeño",
        email: "",
        phone: "+593 98 555 0142",
        scope: { type: "todo" },
      },
      {
        id: "p-camila",
        name: "Camila Andrade",
        email: "camila.andrade@correo.com",
        phone: "",
        scope: {
          type: "tramo",
          from: "2026-04-12",
          to: "2026-04-14",
          label: "Llega el domingo",
        },
      },
      {
        id: "p-andres",
        name: "Andrés Paz",
        email: "",
        phone: "",
        scope: { type: "categoria", category: "actividades" },
      },
    ],
    quotes: [
      {
        id: "q-ida",
        category: "vuelos",
        amount: 168,
        payerId: "p-daniela",
        splitMode: "igual",
        shares: [share("p-daniela", 50), share("p-mateo", 50)],
        notes: "Boletos de ida del grupo que sale de Guayaquil el viernes.",
        date: "2026-04-10",
        dateEnd: "",
        flight: {
          departureAirport: "GYE · Guayaquil",
          arrivalAirport: "UIO · Quito",
          departureTime: "07:10",
          arrivalTime: "08:05",
          returnTime: "",
          flightNumber: "LA1440",
          flightType: "oneway",
        },
      },
      {
        id: "q-ida-c",
        category: "vuelos",
        amount: 79,
        payerId: "p-camila",
        splitMode: "igual",
        shares: [share("p-camila", 100)],
        notes: "",
        date: "2026-04-12",
        dateEnd: "",
        flight: {
          departureAirport: "GYE · Guayaquil",
          arrivalAirport: "UIO · Quito",
          departureTime: "11:20",
          arrivalTime: "12:15",
          returnTime: "",
          flightNumber: "LA1444",
          flightType: "oneway",
        },
      },
      {
        id: "q-vue-c",
        category: "vuelos",
        amount: 86,
        payerId: "p-camila",
        splitMode: "igual",
        shares: [share("p-camila", 100)],
        notes: "",
        date: "2026-04-14",
        dateEnd: "",
        flight: {
          departureAirport: "UIO · Quito",
          arrivalAirport: "GYE · Guayaquil",
          departureTime: "16:40",
          arrivalTime: "17:35",
          returnTime: "",
          flightNumber: "LA1445",
          flightType: "oneway",
        },
      },
      {
        id: "q-vue",
        category: "vuelos",
        amount: 174,
        payerId: "p-mateo",
        splitMode: "igual",
        shares: [share("p-daniela", 50), share("p-mateo", 50)],
        notes: "",
        date: "2026-04-16",
        dateEnd: "",
        flight: {
          departureAirport: "UIO · Quito",
          arrivalAirport: "GYE · Guayaquil",
          departureTime: "18:00",
          arrivalTime: "18:55",
          returnTime: "",
          flightNumber: "LA1441",
          flightType: "oneway",
        },
      },
      {
        id: "q-hotel",
        category: "hospedaje",
        amount: 720,
        payerId: "p-mateo",
        splitMode: "porcentaje",
        shares: [share("p-daniela", 45), share("p-mateo", 45), share("p-camila", 10)],
        notes: "Camila solo duerme dos noches, por eso su parte es del 10%.",
        date: "2026-04-10",
        dateEnd: "2026-04-16",
        lodging: {
          hotelName: "Casa San Blas",
          city: "Quito",
          address: "Calle García Moreno 412, Centro Histórico",
          website: "",
          pricePerNight: 120,
          parking: true,
          breakfast: true,
          kitchen: false,
        },
      },
      {
        id: "q-food",
        category: "alimentacion",
        amount: 42,
        payerId: "p-daniela",
        splitMode: "igual",
        shares: [share("p-daniela", 50), share("p-mateo", 50)],
        notes: "",
        date: "2026-04-11",
        dateEnd: "",
        food: {
          restaurantName: "Hasta la Vuelta, Señor",
          cuisine: "Ecuatoriana",
          city: "Quito",
          address: "Calle Junín, Centro Histórico",
          link: "",
          priceTier: "$$",
          meals: ["almuerzo"],
        },
      },
      {
        id: "q-market",
        category: "alimentacion",
        amount: 28,
        payerId: null,
        splitMode: "igual",
        shares: [share("p-daniela", 33.34), share("p-mateo", 33.33), share("p-camila", 33.33)],
        notes: "Todavía nadie ha pagado esta cena. El monto es una estimación del grupo.",
        date: "2026-04-12",
        dateEnd: "",
        food: {
          restaurantName: "Mercado Central",
          cuisine: "Antojitos",
          city: "Quito",
          address: "Av. Pichincha, Centro Histórico",
          link: "",
          priceTier: "$",
          meals: ["cena"],
        },
      },
      {
        id: "q-alban",
        category: "actividades",
        amount: 160,
        payerId: "p-andres",
        splitMode: "igual",
        shares: [
          share("p-daniela", 25),
          share("p-mateo", 25),
          share("p-camila", 25),
          share("p-andres", 25),
        ],
        notes: "Andrés, que vive en Quito, adelantó las entradas.",
        date: "2026-04-13",
        dateEnd: "",
        basic: {
          name: "Cotopaxi",
          description: "Día completo al volcán, con guía.",
          location: "Parque Nacional Cotopaxi",
        },
      },
      {
        id: "q-van",
        category: "movilizacion",
        amount: 28,
        payerId: "p-mateo",
        splitMode: "igual",
        shares: [share("p-daniela", 50), share("p-mateo", 50)],
        notes: "",
        date: "2026-04-10",
        dateEnd: "",
        basic: {
          name: "Van aeropuerto – centro",
          description: "Traslado compartido al llegar a Quito.",
          location: "Aeropuerto UIO",
        },
      },
      {
        id: "q-seguro",
        category: "otros",
        amount: 36,
        payerId: "p-daniela",
        splitMode: "igual",
        shares: [share("p-daniela", 50), share("p-mateo", 50)],
        notes: "",
        date: "2026-04-10",
        dateEnd: "",
        basic: {
          name: "Seguro de viaje",
          description: "Cobertura básica de los seis días, salida desde Ecuador.",
          location: "",
        },
      },
    ],
    payments: [],
  };
}

export function blankTrip(): TripData {
  return {
    name: "Mi viaje",
    destination: "",
    startDate: "",
    endDate: "",
    currency: "USD",
    example: false,
    people: [],
    quotes: [],
    payments: [],
  };
}

export function looksLikeTrip(value: unknown): value is TripData {
  if (!value || typeof value !== "object") return false;
  const trip = value as TripData;
  return (
    typeof trip.name === "string" &&
    Array.isArray(trip.people) &&
    Array.isArray(trip.quotes) &&
    Array.isArray(trip.payments)
  );
}
