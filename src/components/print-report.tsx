import {
  CATEGORIES,
  categoryLabel,
  formatCents,
  formatDay,
  formatMoney,
  formatPercent,
  formatRange,
  itineraryOf,
  quoteMeta,
  quoteTitle,
  scopeLabel,
  sortQuotes,
  summarize,
} from "@/lib/trip-model";
import { useTripStore } from "@/lib/trip-store";

export function PrintReport() {
  const trip = useTripStore();
  const math = summarize(trip);
  const name = (id: string | null) => trip.people.find((person) => person.id === id)?.name ?? "—";

  return (
    <section className="print-only px-6 py-6 text-ink" aria-hidden>
      <p className="eyebrow text-clay">Travesía</p>
      <h1 className="font-display text-3xl font-semibold">{trip.name}</h1>
      <p>
        {[trip.destination, formatRange(trip.startDate, trip.endDate), trip.currency].filter(Boolean).join(" · ")}
      </p>
      <p>
        Total {formatCents(math.totalCents, trip.currency)} · Asumido {formatCents(math.paidCents, trip.currency)} ·
        Pendiente {formatCents(math.unpaidCents, trip.currency)}
      </p>

      <h2>Por categoría</h2>
      <table>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Cotizaciones</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          {CATEGORIES.map((category) => (
            <tr key={category.id}>
              <td>{category.label}</td>
              <td>{math.byCategory[category.id].count}</td>
              <td>{formatCents(math.byCategory[category.id].cents, trip.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Cotizaciones</h2>
      <table>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Concepto</th>
            <th>Fecha</th>
            <th>Monto</th>
            <th>Asumió</th>
            <th>Reparto</th>
          </tr>
        </thead>
        <tbody>
          {sortQuotes(trip.quotes).map((quote) => (
            <tr key={quote.id}>
              <td>{categoryLabel(quote.category)}</td>
              <td>{quoteTitle(quote)}</td>
              <td>{quote.date ? formatDay(quote.date) : "Sin fecha"}</td>
              <td>{formatMoney(quote.amount, trip.currency)}</td>
              <td>{quote.payerId ? name(quote.payerId) : "Nadie todavía"}</td>
              <td>
                {quote.splitMode === "igual"
                  ? "Partes iguales"
                  : quote.shares
                      .map((share) => `${name(share.personId)} ${formatPercent(share.percent)}`)
                      .join(", ")}
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>Personas</h2>
      <table>
        <thead>
          <tr>
            <th>Persona</th>
            <th>Cobertura</th>
            <th>Le corresponde</th>
            <th>Ha pagado</th>
            <th>Pendiente</th>
            <th>Saldo</th>
          </tr>
        </thead>
        <tbody>
          {trip.people.map((person) => {
            const row = math.people[person.id];
            return (
              <tr key={person.id}>
                <td>{person.name}</td>
                <td>{scopeLabel(person.scope)}</td>
                <td>{formatCents(row?.assignedCents ?? 0, trip.currency)}</td>
                <td>{formatCents(row?.paidCents ?? 0, trip.currency)}</td>
                <td>{formatCents(row?.pendingCents ?? 0, trip.currency)}</td>
                <td>{formatCents(row?.balanceCents ?? 0, trip.currency)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>

      <h2>Para quedar a mano</h2>
      {math.transfers.length === 0 ? (
        <p>No hay pagos pendientes entre personas.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Quién paga</th>
              <th>A quién</th>
              <th>Monto</th>
            </tr>
          </thead>
          <tbody>
            {math.transfers.map((transfer) => (
              <tr key={`${transfer.fromId}-${transfer.toId}`}>
                <td>{name(transfer.fromId)}</td>
                <td>{name(transfer.toId)}</td>
                <td>{formatCents(transfer.cents, trip.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {trip.payments.length > 0 ? (
        <>
          <h2>Pagos realizados</h2>
          <table>
            <tbody>
              {trip.payments.map((payment) => (
                <tr key={payment.id}>
                  <td>{name(payment.fromId)}</td>
                  <td>{name(payment.toId)}</td>
                  <td>{formatMoney(payment.amount, trip.currency)}</td>
                  <td>{formatDay(payment.createdAt.slice(0, 10))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : null}
    </section>
  );
}

export function ItineraryPrint() {
  const trip = useTripStore();
  const plan = itineraryOf(trip);

  return (
    <section className="print-itinerary px-6 py-6 text-ink" aria-hidden>
      <p className="eyebrow text-clay">Travesía · Itinerario</p>
      <h1 className="font-display text-3xl font-semibold">{trip.name}</h1>
      <p>{[trip.destination, formatRange(trip.startDate, trip.endDate)].filter(Boolean).join(" · ")}</p>
      {plan.days.length === 0 ? <p>No hay días con fecha.</p> : null}
      {plan.days.map((day, index) => (
        <article key={day.iso}>
          <h2>
            Día {index + 1} · {day.weekday} {formatDay(day.iso)}
          </h2>
          {day.stops.length === 0 ? (
            <p>Día libre.</p>
          ) : (
            <ul>
              {day.stops.map((stop, stopIndex) => (
                <li key={`${stop.quote.id}-${stop.role}-${stopIndex}`}>
                  <strong>{stop.time || "Sin hora"}</strong> · {categoryLabel(stop.quote.category)} · {stop.role}
                  <br />
                  {quoteTitle(stop.quote)}
                  {quoteMeta(stop.quote)[0] ? ` — ${quoteMeta(stop.quote)[0]}` : ""}
                  {stop.quote.notes ? (
                    <>
                      <br />
                      {stop.quote.notes}
                    </>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </article>
      ))}
      {plan.undated.length > 0 ? (
        <>
          <h2>Sin día asignado</h2>
          <ul>
            {plan.undated.map((quote) => (
              <li key={quote.id}>
                {categoryLabel(quote.category)} · {quoteTitle(quote)}
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
