import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { r as getSql } from "./db-DIIF0zPH.mjs";
import { S as normalizeTrip, b as looksLikeTrip } from "./trip-model-DFc3M058.mjs";
import { t as authMiddleware } from "./middleware-CAd0ry0s.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/trips.functions-B4tkYA10.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var ID = /^[A-Za-z0-9_-]{8,80}$/;
function asTrip(value) {
	if (!looksLikeTrip(value)) throw new Error("El viaje no tiene la forma esperada.");
	const trip = normalizeTrip({
		...value,
		example: false
	});
	const name = trip.name.trim().slice(0, 120);
	if (!name) throw new Error("El viaje necesita un nombre.");
	const next = {
		...trip,
		name,
		destination: trip.destination.trim().slice(0, 160),
		startDate: trip.startDate.slice(0, 10),
		endDate: trip.endDate.slice(0, 10),
		currency: (trip.currency || "USD").slice(0, 3).toUpperCase(),
		example: false
	};
	if (JSON.stringify(next).length > 5e5) throw new Error("El viaje es demasiado grande para guardarlo.");
	return next;
}
var listCloudTrips_createServerFn_handler = createServerRpc({
	id: "27d73174f6feca65c98017380f8c4d3fc975ba592673492504e7c823ca56b984",
	name: "listCloudTrips",
	filename: "src/lib/trips.functions.ts"
}, (opts) => listCloudTrips.__executeServer(opts));
var listCloudTrips = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listCloudTrips_createServerFn_handler, async ({ context }) => {
	return (await getSql())`
      select id, name, destination, start_date as "startDate", end_date as "endDate", currency,
             updated_at::text as "updatedAt"
      from trips
      where user_id = ${context.userId}
      order by updated_at desc
    `;
});
var fetchCloudTrip_createServerFn_handler = createServerRpc({
	id: "8ff9b84e431cb046ef9d38c46e609d0f0925f6710e227a8b130942b2185940b5",
	name: "fetchCloudTrip",
	filename: "src/lib/trips.functions.ts"
}, (opts) => fetchCloudTrip.__executeServer(opts));
var fetchCloudTrip = createServerFn({ method: "POST" }).validator((id) => {
	const clean = id.trim();
	if (!ID.test(clean)) throw new Error("Identificador inválido.");
	return clean;
}).middleware([authMiddleware]).handler(fetchCloudTrip_createServerFn_handler, async ({ context, data: id }) => {
	const row = (await (await getSql())`
      select payload from trips where id = ${id} and user_id = ${context.userId}
    `)[0];
	if (!row) return null;
	return asTrip(typeof row.payload === "string" ? JSON.parse(row.payload) : row.payload);
});
var saveCloudTrip_createServerFn_handler = createServerRpc({
	id: "8a9bf2dbe60f153f69c34f4a7ebfc5c79dc8c85b53b823fe75a05c9bc82031a1",
	name: "saveCloudTrip",
	filename: "src/lib/trips.functions.ts"
}, (opts) => saveCloudTrip.__executeServer(opts));
var saveCloudTrip = createServerFn({ method: "POST" }).validator((input) => {
	const id = input?.id?.trim?.() ?? "";
	if (!ID.test(id)) throw new Error("Identificador inválido.");
	return {
		id,
		trip: asTrip(input.trip)
	};
}).middleware([authMiddleware]).handler(saveCloudTrip_createServerFn_handler, async ({ context, data }) => {
	const sql = await getSql();
	const trip = data.trip;
	const rows = await sql.query(`insert into trips (id, user_id, name, destination, start_date, end_date, currency, payload, updated_at)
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
       returning id`, [
		data.id,
		context.userId,
		trip.name,
		trip.destination,
		trip.startDate,
		trip.endDate,
		trip.currency,
		JSON.stringify(trip)
	]);
	if (!rows[0]) throw new Error("No se pudo guardar. Ese viaje pertenece a otra cuenta.");
	return { id: rows[0].id };
});
var deleteCloudTrip_createServerFn_handler = createServerRpc({
	id: "31450aff72707dfaa96fe892e51d4e329a0e20d5c8d0ee05c95056cdba1b9f8b",
	name: "deleteCloudTrip",
	filename: "src/lib/trips.functions.ts"
}, (opts) => deleteCloudTrip.__executeServer(opts));
var deleteCloudTrip = createServerFn({ method: "POST" }).validator((id) => {
	const clean = id.trim();
	if (!ID.test(clean)) throw new Error("Identificador inválido.");
	return clean;
}).middleware([authMiddleware]).handler(deleteCloudTrip_createServerFn_handler, async ({ context, data: id }) => {
	await (await getSql())`delete from trips where id = ${id} and user_id = ${context.userId}`;
	return { ok: true };
});
//#endregion
export { deleteCloudTrip_createServerFn_handler, fetchCloudTrip_createServerFn_handler, listCloudTrips_createServerFn_handler, saveCloudTrip_createServerFn_handler };
