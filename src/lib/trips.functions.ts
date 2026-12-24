import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import { getSql } from "@/lib/db";
import { looksLikeTrip, normalizeTrip, type TripData } from "@/lib/trip-model";

export interface TripSummary {
  id: string;
  name: string;
  destination: string;
  startDate: string;
  endDate: string;
  currency: string;
  updatedAt: string;
}

const ID = /^[A-Za-z0-9_-]{8,80}$/;

function asTrip(value: unknown): TripData {
  if (!looksLikeTrip(value)) throw new Error("El viaje no tiene la forma esperada.");
  const trip = normalizeTrip({ ...value, example: false });
  const name = trip.name.trim().slice(0, 120);
  if (!name) throw new Error("El viaje necesita un nombre.");
  const next: TripData = {
    ...trip,
    name,
    destination: trip.destination.trim().slice(0, 160),
    startDate: trip.startDate.slice(0, 10),
    endDate: trip.endDate.slice(0, 10),
    currency: (trip.currency || "USD").slice(0, 3).toUpperCase(),
    example: false,
  };
  if (JSON.stringify(next).length > 500_000) throw new Error("El viaje es demasiado grande para guardarlo.");
  return next;
}

export const listCloudTrips = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }) => {
    const sql = await getSql();
    return sql<TripSummary>`
      select id, name, destination, start_date as "startDate", end_date as "endDate", currency,
             updated_at::text as "updatedAt"
      from trips
      where user_id = ${context.userId}
      order by updated_at desc
    `;
  });

export const fetchCloudTrip = createServerFn({ method: "POST" })
  .validator((id: string) => {
    const clean = id.trim();
    if (!ID.test(clean)) throw new Error("Identificador inválido.");
    return clean;
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    const rows = await sql<{ payload: TripData | string }>`
      select payload from trips where id = ${id} and user_id = ${context.userId}
    `;
    const row = rows[0];
    if (!row) return null;
    const payload = typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload;
    return asTrip(payload);
  });

export const saveCloudTrip = createServerFn({ method: "POST" })
  .validator((input: { id: string; trip: TripData }) => {
    const id = input?.id?.trim?.() ?? "";
    if (!ID.test(id)) throw new Error("Identificador inválido.");
    return { id, trip: asTrip(input.trip) };
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data }) => {
    const sql = await getSql();
    const trip = data.trip;
    const rows = await sql.query<{ id: string }>(
      `insert into trips (id, user_id, name, destination, start_date, end_date, currency, payload, updated_at)
       values ($1, $2, $3, $4, $5, $6, $7, $8::jsonb, now())
       on conflict (id) do update set
         name = excluded.name,
         destination = excluded.destination,
         start_date = excluded.start_date,
         end_date = excluded.end_date,
         currency = excluded.currency,
         payload = excluded.payload,
         updated_at = now()
       where trips.user_id = $2
       returning id`,
      [
        data.id,
        context.userId,
        trip.name,
        trip.destination,
        trip.startDate,
        trip.endDate,
        trip.currency,
        JSON.stringify(trip),
      ],
    );
    if (!rows[0]) throw new Error("No se pudo guardar. Ese viaje pertenece a otra cuenta.");
    return { id: rows[0].id };
  });

export const deleteCloudTrip = createServerFn({ method: "POST" })
  .validator((id: string) => {
    const clean = id.trim();
    if (!ID.test(clean)) throw new Error("Identificador inválido.");
    return clean;
  })
  .middleware([authMiddleware])
  .handler(async ({ context, data: id }) => {
    const sql = await getSql();
    await sql`delete from trips where id = ${id} and user_id = ${context.userId}`;
    return { ok: true };
  });
