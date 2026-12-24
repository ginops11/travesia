import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { a as getServerFnById, i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { i as signOut } from "./client-1vAx-gM_.mjs";
import { a as hasGateSessionMarker } from "./server-7pHxghxQ.mjs";
import { A as summarize, C as personCovers, D as scopeLabel, E as quoteTitle, M as uid, O as slugify, S as normalizeTrip, T as quoteMeta, _ as formatPercent, a as MEALS, b as looksLikeTrip, c as allocationIssue, d as categoryLabel, f as exampleTrip, g as formatMoney, h as formatDayShort, i as FLIGHT_TYPES, j as tripFromCsv, k as sortQuotes, l as blankTrip, m as formatDay, n as CURRENCIES, o as TripCsvError, p as formatCents, r as EMPTY_FILTERS, s as allocate, t as CATEGORIES, u as buildCsv, v as formatRange, w as quoteMatches, x as nightsBetween } from "./trip-model-DFc3M058.mjs";
import { C as Check, D as BedDouble, E as CalendarDays, S as ChevronLeft, T as CarFront, _ as Package, a as Undo2, b as ClipboardList, c as Ticket, d as Scale, f as RotateCcw, g as Pencil, h as Plane, i as Upload, l as Shield, m as Plus, n as UtensilsCrossed, o as TriangleAlert, p as Printer, r as Users, s as Trash2, u as Ship, v as LayoutGrid, w as Car, x as ChevronRight, y as Download } from "../_libs/lucide-react.mjs";
import { a as Modal, c as TextInput, i as Field, l as useCurrentUser, n as Button, o as SelectInput, r as Callout, s as TextArea, t as Avatar, u as useCurrentUserState } from "./ui-CRWDnEuJ.mjs";
import { t as authMiddleware } from "./middleware-CAd0ry0s.mjs";
import { n as create, t as persist } from "../_libs/zustand.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CVY7C_Lh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var subscribeToNothing = () => () => {};
var noGateSessionOnServer = () => false;
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of) and the session is not
* gate-materialized — behind the gate the next request signs the viewer
* straight back in, so a sign-out control there is a broken loop.
*/
function UserButton() {
	const user = useCurrentUser();
	const [signingOut, setSigningOut] = (0, import_react.useState)(false);
	const gateSession = (0, import_react.useSyncExternalStore)(subscribeToNothing, hasGateSessionMarker, noGateSessionOnServer);
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			!gateSession && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				disabled: signingOut,
				onClick: () => {
					setSigningOut(true);
					signOut().catch(() => setSigningOut(false));
				},
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline disabled:cursor-wait disabled:no-underline",
				children: signingOut ? "Signing out…" : "Sign out"
			})
		]
	});
}
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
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
var listCloudTrips = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(createSsrRpc("27d73174f6feca65c98017380f8c4d3fc975ba592673492504e7c823ca56b984"));
var fetchCloudTrip = createServerFn({ method: "POST" }).validator((id) => {
	const clean = id.trim();
	if (!ID.test(clean)) throw new Error("Identificador inválido.");
	return clean;
}).middleware([authMiddleware]).handler(createSsrRpc("8ff9b84e431cb046ef9d38c46e609d0f0925f6710e227a8b130942b2185940b5"));
var saveCloudTrip = createServerFn({ method: "POST" }).validator((input) => {
	const id = input?.id?.trim?.() ?? "";
	if (!ID.test(id)) throw new Error("Identificador inválido.");
	return {
		id,
		trip: asTrip(input.trip)
	};
}).middleware([authMiddleware]).handler(createSsrRpc("8a9bf2dbe60f153f69c34f4a7ebfc5c79dc8c85b53b823fe75a05c9bc82031a1"));
var deleteCloudTrip = createServerFn({ method: "POST" }).validator((id) => {
	const clean = id.trim();
	if (!ID.test(clean)) throw new Error("Identificador inválido.");
	return clean;
}).middleware([authMiddleware]).handler(createSsrRpc("31450aff72707dfaa96fe892e51d4e329a0e20d5c8d0ee05c95056cdba1b9f8b"));
function edited(state, patch) {
	return {
		...patch,
		example: false,
		revision: state.revision + 1
	};
}
var cloudReset = {
	cloudId: null,
	revision: 0,
	savedRevision: 0
};
var useTripStore = create()(persist((set) => ({
	...exampleTrip(),
	...cloudReset,
	updateTrip: (patch) => set((state) => edited(state, patch)),
	addPerson: (person) => set((state) => edited(state, { people: [...state.people, person] })),
	updatePerson: (person) => set((state) => edited(state, { people: state.people.map((item) => item.id === person.id ? person : item) })),
	removePerson: (id) => set((state) => edited(state, {
		people: state.people.filter((person) => person.id !== id),
		quotes: state.quotes.map((quote) => ({
			...quote,
			payerId: quote.payerId === id ? null : quote.payerId,
			shares: quote.shares.filter((share) => share.personId !== id)
		})),
		payments: state.payments.filter((payment) => payment.fromId !== id && payment.toId !== id)
	})),
	addQuote: (quote) => set((state) => edited(state, { quotes: [...state.quotes, quote] })),
	updateQuote: (quote) => set((state) => edited(state, { quotes: state.quotes.map((item) => item.id === quote.id ? quote : item) })),
	removeQuote: (id) => set((state) => edited(state, { quotes: state.quotes.filter((quote) => quote.id !== id) })),
	markTransferPaid: (fromId, toId, amount) => set((state) => {
		const payment = {
			id: uid(),
			fromId,
			toId,
			amount,
			note: "Marcado como realizado",
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		return edited(state, { payments: [...state.payments, payment] });
	}),
	removePayment: (id) => set((state) => edited(state, { payments: state.payments.filter((payment) => payment.id !== id) })),
	startFresh: () => set({
		...blankTrip(),
		...cloudReset
	}),
	restoreExample: () => set({
		...exampleTrip(),
		...cloudReset
	}),
	loadTrip: (trip) => set({
		name: trip.name,
		destination: trip.destination,
		startDate: trip.startDate,
		endDate: trip.endDate,
		currency: trip.currency,
		example: false,
		people: trip.people,
		quotes: trip.quotes,
		payments: trip.payments,
		cloudId: null,
		revision: 1,
		savedRevision: 0
	}),
	openCloudTrip: (id, trip) => set({
		name: trip.name,
		destination: trip.destination,
		startDate: trip.startDate,
		endDate: trip.endDate,
		currency: trip.currency,
		example: false,
		people: trip.people,
		quotes: trip.quotes,
		payments: trip.payments,
		cloudId: id,
		revision: 1,
		savedRevision: 1
	}),
	markSaved: (id, revision) => set((state) => ({
		cloudId: id,
		example: false,
		savedRevision: state.revision === revision ? revision : state.savedRevision
	}))
}), {
	name: "travesia-viaje-v1",
	skipHydration: true,
	partialize: (state) => ({
		name: state.name,
		destination: state.destination,
		startDate: state.startDate,
		endDate: state.endDate,
		currency: state.currency,
		example: state.example,
		people: state.people,
		quotes: state.quotes,
		payments: state.payments,
		cloudId: state.cloudId,
		revision: state.revision,
		savedRevision: state.savedRevision
	}),
	merge: (persisted, current) => {
		if (!looksLikeTrip(persisted)) return current;
		if (persisted.example) return current;
		const extra = persisted;
		return {
			...current,
			...normalizeTrip(persisted),
			cloudId: typeof extra.cloudId === "string" ? extra.cloudId : null,
			revision: typeof extra.revision === "number" ? extra.revision : 1,
			savedRevision: typeof extra.savedRevision === "number" ? extra.savedRevision : 0
		};
	}
}));
async function saveCurrentTrip() {
	const state = useTripStore.getState();
	if (!state.name.trim()) throw new Error("Ponle un nombre al viaje antes de guardarlo.");
	const id = state.cloudId ?? uid();
	const revision = state.revision;
	await saveCloudTrip({ data: {
		id,
		trip: {
			name: state.name,
			destination: state.destination,
			startDate: state.startDate,
			endDate: state.endDate,
			currency: state.currency,
			example: false,
			people: state.people,
			quotes: state.quotes,
			payments: state.payments
		}
	} });
	useTripStore.getState().markSaved(id, revision);
}
function AccountBar({ onNotify }) {
	const { user, isPending } = useCurrentUserState();
	const cloudId = useTripStore((state) => state.cloudId);
	const revision = useTripStore((state) => state.revision);
	const savedRevision = useTripStore((state) => state.savedRevision);
	const example = useTripStore((state) => state.example);
	const [open, setOpen] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (isPending || !user || !cloudId || example || revision === savedRevision) return;
		const timer = window.setTimeout(() => {
			setSaving(true);
			saveCurrentTrip().then(() => setError(null)).catch((cause) => setError(cause instanceof Error ? cause.message : "No se pudo guardar.")).finally(() => setSaving(false));
		}, 900);
		return () => window.clearTimeout(timer);
	}, [
		user?.id,
		cloudId,
		revision,
		savedRevision,
		example,
		isPending
	]);
	async function saveNow() {
		setSaving(true);
		setError(null);
		try {
			await saveCurrentTrip();
			onNotify("Viaje guardado en tu cuenta.");
			setOpen(true);
		} catch (cause) {
			setError(cause instanceof Error ? cause.message : "No se pudo guardar.");
		} finally {
			setSaving(false);
		}
	}
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-11 w-28 animate-pulse rounded-full bg-paper-deep",
		"aria-hidden": true
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/login",
		className: "inline-flex min-h-11 items-center justify-center rounded-full bg-clay px-4 text-sm font-semibold text-on-clay",
		children: "Entrar"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}),
			!cloudId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "primary",
				onClick: () => void saveNow(),
				disabled: saving,
				children: saving ? "Guardando…" : "Guardar en mi cuenta"
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: () => setOpen(true),
				children: "Mis viajes"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripsDialog, {
				open,
				onClose: () => setOpen(false),
				onNotify,
				saving,
				dirty: revision !== savedRevision,
				error,
				onSave: () => void saveNow()
			})
		]
	});
}
function CloudLine() {
	const { user, isPending } = useCurrentUserState();
	const cloudId = useTripStore((state) => state.cloudId);
	const revision = useTripStore((state) => state.revision);
	const savedRevision = useTripStore((state) => state.savedRevision);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "min-h-5 text-sm text-muted",
		children: " "
	});
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
		className: "text-sm text-pretty text-muted",
		children: [
			"Este viaje está solo en este navegador.",
			" ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/login",
				className: "font-semibold text-clay-deep",
				children: "Entra"
			}),
			" ",
			"para guardarlo en tu cuenta y abrirlo en otro dispositivo."
		]
	});
	if (!cloudId) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Todavía no está en tu cuenta."
	});
	if (revision !== savedRevision) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-muted",
		children: "Guardando los cambios en tu cuenta…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-pine",
		children: "Guardado en tu cuenta. Entra con la misma cuenta en otro dispositivo para verlo."
	});
}
function TripsDialog({ open, onClose, onNotify, saving, dirty, error, onSave }) {
	const userId = useCurrentUserState().user?.id;
	const cloudId = useTripStore((state) => state.cloudId);
	const openCloudTrip = useTripStore((state) => state.openCloudTrip);
	const startFresh = useTripStore((state) => state.startFresh);
	const [trips, setTrips] = (0, import_react.useState)([]);
	const [loading, setLoading] = (0, import_react.useState)(false);
	const [localError, setLocalError] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!open || !userId) return;
		let cancel = false;
		setLoading(true);
		listCloudTrips().then((rows) => {
			if (!cancel) setTrips(rows);
		}).catch(() => {
			if (!cancel) setLocalError("No se pudieron cargar tus viajes.");
		}).finally(() => {
			if (!cancel) setLoading(false);
		});
		return () => {
			cancel = true;
		};
	}, [
		open,
		userId,
		cloudId,
		dirty
	]);
	async function openTrip(id) {
		if (dirty && !window.confirm("Hay cambios sin guardar en este viaje. ¿Abrir el otro de todas formas?")) return;
		setLocalError(null);
		try {
			const trip = await fetchCloudTrip({ data: id });
			if (!trip) {
				setLocalError("Ese viaje ya no está en tu cuenta.");
				return;
			}
			openCloudTrip(id, trip);
			onNotify("Viaje abierto.");
			onClose();
		} catch (cause) {
			setLocalError(cause instanceof Error ? cause.message : "No se pudo abrir el viaje.");
		}
	}
	async function remove(id, name) {
		if (!window.confirm(`Se borrará “${name}” de tu cuenta. No se puede deshacer.`)) return;
		try {
			await deleteCloudTrip({ data: id });
			setTrips((current) => current.filter((trip) => trip.id !== id));
			if (cloudId === id) startFresh();
			onNotify("Viaje eliminado de tu cuenta.");
		} catch (cause) {
			setLocalError(cause instanceof Error ? cause.message : "No se pudo eliminar.");
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		open,
		onClose,
		title: "Mis viajes",
		description: "Los viajes de esta cuenta. El mismo listado aparece donde entres.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 px-4 py-4 sm:px-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "primary",
						onClick: onSave,
						disabled: saving,
						children: saving ? "Guardando…" : cloudId ? "Guardar cambios" : "Guardar este viaje"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => {
							if (dirty && !window.confirm("Hay cambios sin guardar. ¿Empezar un viaje nuevo?")) return;
							startFresh();
							onClose();
						},
						children: "Nuevo viaje"
					})]
				}),
				error || localError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-clay-deep",
					children: error || localError
				}) : null,
				loading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Cargando…"
				}) : null,
				!loading && trips.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: "Todavía no hay viajes en esta cuenta."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-2",
					children: trips.map((trip) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
						className: "rounded-2xl border border-line bg-card p-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "font-semibold",
									children: [trip.name, trip.id === cloudId ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-2 text-sm font-medium text-pine",
										children: "Abierto"
									}) : null]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted",
									children: [trip.destination || "Sin destino", formatRange(trip.startDate, trip.endDate)].join(" · ")
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex shrink-0 gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									onClick: () => void openTrip(trip.id),
									children: "Abrir"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "danger",
									onClick: () => void remove(trip.id, trip.name),
									children: "Eliminar"
								})]
							})]
						})
					}, trip.id))
				})
			]
		})
	});
}
var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function emptyPersonDraft() {
	return {
		name: "",
		email: "",
		phone: "",
		scopeType: "todo",
		category: "vuelos",
		from: "",
		to: "",
		label: ""
	};
}
function personToDraft(person) {
	return {
		name: person.name,
		email: person.email,
		phone: person.phone,
		scopeType: person.scope.type,
		category: person.scope.type === "categoria" ? person.scope.category : "vuelos",
		from: person.scope.type === "tramo" ? person.scope.from : "",
		to: person.scope.type === "tramo" ? person.scope.to : "",
		label: person.scope.type === "tramo" ? person.scope.label : ""
	};
}
function validatePerson(draft) {
	const errors = {};
	if (!draft.name.trim()) errors.name = "Escribe el nombre de la persona.";
	else if (draft.name.trim().length > 80) errors.name = "El nombre es demasiado largo.";
	const email = draft.email.trim();
	if (email && !EMAIL.test(email)) errors.email = "El correo no parece válido. Revisa que tenga @ y un dominio.";
	const phone = draft.phone.trim();
	const digits = phone.replace(/\D/g, "");
	if (phone && digits.length < 7) errors.phone = "El teléfono parece incompleto. Incluye al menos 7 dígitos, o déjalo vacío.";
	if (draft.scopeType === "tramo") {
		if (!draft.from || !draft.to) errors.tramo = "Indica desde qué día y hasta qué día participa.";
		else if (draft.to < draft.from) errors.tramo = "La fecha final del tramo no puede ser anterior a la inicial.";
	}
	return errors;
}
function draftToPerson(draft, id) {
	let scope = { type: "todo" };
	if (draft.scopeType === "categoria") scope = {
		type: "categoria",
		category: draft.category
	};
	if (draft.scopeType === "tramo") scope = {
		type: "tramo",
		from: draft.from,
		to: draft.to,
		label: draft.label.trim()
	};
	return {
		id,
		name: draft.name.trim(),
		email: draft.email.trim(),
		phone: draft.phone.trim(),
		scope
	};
}
function emptyQuoteDraft(people, category = "vuelos") {
	return applySuggestedPeople({
		category,
		amount: "",
		payerId: "",
		splitMode: "igual",
		selected: [],
		percents: {},
		notes: "",
		date: "",
		dateEnd: "",
		departureAirport: "",
		arrivalAirport: "",
		departureTime: "",
		arrivalTime: "",
		flightNumber: "",
		flightType: "oneway",
		flightReturnTime: "",
		hotelName: "",
		city: "",
		address: "",
		website: "",
		pricePerNight: "",
		parking: false,
		breakfast: false,
		kitchen: false,
		restaurantName: "",
		cuisine: "",
		link: "",
		priceTier: "",
		meals: [],
		name: "",
		description: "",
		location: "",
		cruiseLine: "",
		destinations: [],
		destinationDraft: "",
		cruiseDays: "",
		port: "",
		carCompany: "",
		carType: "",
		pickupTime: "",
		returnTime: "",
		carInsurance: false
	}, people);
}
function quoteToDraft(quote) {
	const base = emptyQuoteDraft([], quote.category);
	base.amount = String(quote.amount);
	base.payerId = quote.payerId ?? "";
	base.splitMode = quote.splitMode;
	base.selected = quote.shares.map((share) => share.personId);
	base.percents = Object.fromEntries(quote.shares.map((share) => [share.personId, String(share.percent)]));
	base.notes = quote.notes;
	base.date = quote.date;
	base.dateEnd = quote.dateEnd;
	if (quote.category === "vuelos") {
		base.departureAirport = quote.flight.departureAirport;
		base.arrivalAirport = quote.flight.arrivalAirport;
		base.departureTime = quote.flight.departureTime;
		base.arrivalTime = quote.flight.arrivalTime;
		base.flightNumber = quote.flight.flightNumber;
		base.flightType = quote.flight.flightType === "idayvuelta" ? "idayvuelta" : "oneway";
		base.flightReturnTime = quote.flight.returnTime || "";
		if (base.flightType !== "idayvuelta") base.dateEnd = "";
	} else if (quote.category === "hospedaje") {
		base.hotelName = quote.lodging.hotelName;
		base.city = quote.lodging.city;
		base.address = quote.lodging.address;
		base.website = quote.lodging.website;
		base.pricePerNight = String(quote.lodging.pricePerNight);
		base.parking = quote.lodging.parking;
		base.breakfast = quote.lodging.breakfast;
		base.kitchen = quote.lodging.kitchen;
	} else if (quote.category === "alimentacion") {
		base.restaurantName = quote.food.restaurantName;
		base.cuisine = quote.food.cuisine;
		base.city = quote.food.city;
		base.address = quote.food.address;
		base.link = quote.food.link;
		base.priceTier = quote.food.priceTier;
		base.meals = [...quote.food.meals];
	} else if (quote.category === "cruceros") {
		base.cruiseLine = quote.cruise.line;
		base.destinations = [...quote.cruise.destinations];
		base.cruiseDays = quote.cruise.days ? String(quote.cruise.days) : "";
		base.port = quote.cruise.port;
	} else if (quote.category === "alquiler") {
		base.carCompany = quote.car.company;
		base.carType = quote.car.carType;
		base.pickupTime = quote.car.pickupTime;
		base.returnTime = quote.car.returnTime;
		base.carInsurance = quote.car.insurance;
	} else {
		base.name = quote.basic.name;
		base.description = quote.basic.description;
		base.location = quote.basic.location;
	}
	return base;
}
function suggestedPersonIds(draft, people) {
	return people.filter((person) => personCovers(person, draft)).map((person) => person.id);
}
function equalPercentMap(ids) {
	if (ids.length === 0) return {};
	const each = Math.floor(1e4 / ids.length);
	const extra = 1e4 - each * ids.length;
	const map = {};
	ids.forEach((id, index) => {
		map[id] = trimNumber((each + (index < extra ? 1 : 0)) / 100);
	});
	return map;
}
function trimNumber(value) {
	return String(Math.round(value * 100) / 100);
}
function applySuggestedPeople(draft, people) {
	const selected = suggestedPersonIds(draft, people);
	return {
		...draft,
		selected,
		percents: {
			...draft.percents,
			...equalPercentMap(selected)
		}
	};
}
function parseAmount(raw) {
	const cleaned = raw.trim().replace(/[$\s]/g, "").replace(",", ".");
	if (!cleaned) return null;
	if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
	const value = Number(cleaned);
	if (!Number.isFinite(value) || value > 1e9) return null;
	return Math.round(value * 100) / 100;
}
function parseDays(raw) {
	const cleaned = raw.trim();
	if (!/^\d+$/.test(cleaned)) return null;
	const value = Number(cleaned);
	if (!Number.isInteger(value) || value < 1 || value > 366) return null;
	return value;
}
function cruiseDestinations(draft) {
	const names = draft.destinations.map((item) => item.trim()).filter(Boolean);
	const pending = draft.destinationDraft.trim();
	if (pending && !names.some((item) => item.toLowerCase() === pending.toLowerCase())) names.push(pending);
	return names;
}
function parsePercent(raw) {
	const cleaned = raw.trim().replace("%", "").replace(",", ".");
	if (!cleaned) return null;
	if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
	const value = Number(cleaned);
	if (!Number.isFinite(value) || value < 0 || value > 100) return null;
	return Math.round(value * 100) / 100;
}
var AMOUNT_HINT = "Escribe un número, por ejemplo 85 o 85.50. Sin símbolos ni separador de miles.";
function validateQuote(draft) {
	const errors = {};
	if (draft.category === "vuelos") {
		if (!draft.date) errors.date = draft.flightType === "idayvuelta" ? "Indica la fecha de ida." : "Indica la fecha del vuelo.";
		if (!draft.departureAirport.trim()) errors.departureAirport = "Indica el aeropuerto de salida.";
		if (!draft.arrivalAirport.trim()) errors.arrivalAirport = "Indica el aeropuerto de llegada.";
		if (!draft.departureTime) errors.departureTime = draft.flightType === "idayvuelta" ? "Indica la hora de ida." : "Indica la hora del vuelo.";
		if (!draft.flightNumber.trim()) errors.flightNumber = "Indica el número de vuelo.";
		if (draft.flightType === "idayvuelta") {
			if (!draft.dateEnd) errors.dateEnd = "Indica la fecha de vuelta.";
			if (!draft.flightReturnTime) errors.flightReturnTime = "Indica la hora de vuelta.";
			if (draft.date && draft.dateEnd && draft.departureTime && draft.flightReturnTime) {
				const start = `${draft.date}T${draft.departureTime}`;
				if (`${draft.dateEnd}T${draft.flightReturnTime}` <= start) errors.dateEnd = "La vuelta tiene que ser después de la ida.";
			}
		}
		if (parseAmount(draft.amount) == null) errors.amount = `Indica el precio del vuelo. ${AMOUNT_HINT}`;
	} else if (draft.category === "hospedaje") {
		if (!draft.hotelName.trim()) errors.hotelName = "Indica el nombre del hotel o alojamiento.";
		if (!draft.city.trim()) errors.city = "Indica la ciudad.";
		if (!draft.date || !draft.dateEnd) errors.date = "Indica la entrada y la salida para calcular las noches.";
		else if (nightsBetween(draft.date, draft.dateEnd) <= 0) errors.date = "La salida tiene que ser al menos un día después de la entrada.";
		if (parseAmount(draft.pricePerNight) == null) errors.pricePerNight = `Indica el precio por noche. ${AMOUNT_HINT}`;
	} else if (draft.category === "alimentacion") {
		if (!draft.restaurantName.trim()) errors.restaurantName = "Indica el nombre del restaurante o lugar.";
		if (!draft.cuisine.trim()) errors.cuisine = "Indica el tipo de comida, por ejemplo oaxaqueña o vegetariana.";
		if (!draft.city.trim()) errors.city = "Indica la ciudad.";
		if (!draft.priceTier) errors.priceTier = "Elige un rango: $, $$ o $$$.";
		if (draft.meals.length === 0) errors.meals = "Elige al menos un momento: desayuno, almuerzo, cena o postre.";
		if (parseAmount(draft.amount) == null) errors.amount = `Indica el monto estimado del grupo para poder repartirlo. El rango $, $$ o $$$ es solo una referencia. ${AMOUNT_HINT}`;
	} else if (draft.category === "cruceros") {
		if (!draft.cruiseLine.trim()) errors.cruiseLine = "Indica la empresa naviera.";
		if (cruiseDestinations(draft).length === 0) errors.destinations = "Agrega al menos un destino. Puedes sumar varios.";
		if (parseDays(draft.cruiseDays) == null) errors.cruiseDays = "Indica la duración en días enteros, por ejemplo 7.";
		if (!draft.date || !draft.dateEnd) errors.date = "Indica la fecha de salida y la de regreso.";
		else if (draft.dateEnd < draft.date) errors.date = "El regreso no puede ser anterior a la salida.";
		if (!draft.port.trim()) errors.port = "Indica el puerto de salida.";
		if (parseAmount(draft.amount) == null) errors.amount = `Indica el precio del crucero. ${AMOUNT_HINT}`;
	} else if (draft.category === "alquiler") {
		if (!draft.carCompany.trim()) errors.carCompany = "Indica la compañía de alquiler.";
		if (!draft.date) errors.date = "Indica la fecha de recogida.";
		if (!draft.pickupTime) errors.pickupTime = "Indica la hora de recogida.";
		if (!draft.dateEnd) errors.dateEnd = "Indica la fecha de devolución.";
		if (!draft.returnTime) errors.returnTime = "Indica la hora de devolución.";
		if (draft.date && draft.dateEnd && draft.pickupTime && draft.returnTime) {
			const start = `${draft.date}T${draft.pickupTime}`;
			if (`${draft.dateEnd}T${draft.returnTime}` <= start) errors.dateEnd = "La devolución tiene que ser después de la recogida.";
		}
		if (parseAmount(draft.amount) == null) errors.amount = `Indica el valor del alquiler. ${AMOUNT_HINT}`;
	} else {
		if (!draft.name.trim()) errors.name = "Indica el nombre. Es obligatorio para identificar la cotización.";
		if (parseAmount(draft.amount) == null) errors.amount = `Indica el precio. Si todavía no lo sabes, escribe 0. ${AMOUNT_HINT}`;
	}
	if (draft.selected.length === 0) errors.shares = "Elige al menos una persona para compartir esta cotización.";
	else if (draft.splitMode === "porcentaje") {
		let sum = 0;
		let bad = false;
		for (const id of draft.selected) {
			const value = parsePercent(draft.percents[id] ?? "");
			if (value == null) {
				bad = true;
				break;
			}
			sum += value;
		}
		if (bad) errors.shares = "Cada porcentaje debe ser un número entre 0 y 100, por ejemplo 25 o 33.33.";
		else if (Math.abs(sum - 100) > .05) errors.shares = `Los porcentajes suman ${Math.round(sum * 100) / 100}%. Tienen que sumar exactamente 100%.`;
	}
	return errors;
}
function draftToQuote(draft, id) {
	const selected = draft.selected;
	const percents = draft.splitMode === "igual" ? equalPercentMap(selected) : Object.fromEntries(selected.map((personId) => [personId, parsePercent(draft.percents[personId] ?? "") ?? 0]));
	const shares = selected.map((personId) => ({
		personId,
		percent: Number(percents[personId] ?? 0)
	}));
	const common = {
		id,
		payerId: draft.payerId || null,
		splitMode: draft.splitMode,
		shares,
		notes: draft.notes.trim(),
		date: draft.date,
		dateEnd: draft.category === "hospedaje" || draft.category === "cruceros" || draft.category === "alquiler" || draft.category === "vuelos" && draft.flightType === "idayvuelta" ? draft.dateEnd : ""
	};
	if (draft.category === "vuelos") return {
		...common,
		category: "vuelos",
		amount: parseAmount(draft.amount) ?? 0,
		flight: {
			departureAirport: draft.departureAirport.trim(),
			arrivalAirport: draft.arrivalAirport.trim(),
			departureTime: draft.departureTime,
			arrivalTime: draft.flightType === "oneway" ? "" : draft.arrivalTime,
			returnTime: draft.flightType === "idayvuelta" ? draft.flightReturnTime : "",
			flightNumber: draft.flightNumber.trim(),
			flightType: draft.flightType
		}
	};
	if (draft.category === "hospedaje") {
		const nightly = parseAmount(draft.pricePerNight) ?? 0;
		const nights = Math.max(nightsBetween(draft.date, draft.dateEnd) ?? 0, 0);
		return {
			...common,
			category: "hospedaje",
			amount: Math.round(nightly * nights * 100) / 100,
			lodging: {
				hotelName: draft.hotelName.trim(),
				city: draft.city.trim(),
				address: draft.address.trim(),
				website: draft.website.trim(),
				pricePerNight: nightly,
				parking: draft.parking,
				breakfast: draft.breakfast,
				kitchen: draft.kitchen
			}
		};
	}
	if (draft.category === "alimentacion") return {
		...common,
		category: "alimentacion",
		amount: parseAmount(draft.amount) ?? 0,
		food: {
			restaurantName: draft.restaurantName.trim(),
			cuisine: draft.cuisine.trim(),
			city: draft.city.trim(),
			address: draft.address.trim(),
			link: draft.link.trim(),
			priceTier: draft.priceTier || "$",
			meals: MEALS.map((meal) => meal.id).filter((meal) => draft.meals.includes(meal))
		}
	};
	if (draft.category === "cruceros") return {
		...common,
		category: "cruceros",
		amount: parseAmount(draft.amount) ?? 0,
		cruise: {
			line: draft.cruiseLine.trim(),
			destinations: cruiseDestinations(draft),
			days: parseDays(draft.cruiseDays) ?? 0,
			port: draft.port.trim()
		}
	};
	if (draft.category === "alquiler") return {
		...common,
		category: "alquiler",
		amount: parseAmount(draft.amount) ?? 0,
		car: {
			company: draft.carCompany.trim(),
			carType: draft.carType.trim(),
			pickupTime: draft.pickupTime,
			returnTime: draft.returnTime,
			insurance: draft.carInsurance
		}
	};
	return {
		...common,
		category: draft.category,
		amount: parseAmount(draft.amount) ?? 0,
		basic: {
			name: draft.name.trim(),
			description: draft.description.trim(),
			location: draft.location.trim()
		}
	};
}
function lodgingTotal(draft) {
	const nightly = parseAmount(draft.pricePerNight);
	const nights = nightsBetween(draft.date, draft.dateEnd);
	if (nightly == null || nights == null || nights <= 0) return null;
	return Math.round(nightly * nights * 100) / 100;
}
function PersonDialog({ open, person, onClose }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonForm, {
		person,
		onClose
	}, person?.id ?? "nueva");
}
function PersonForm({ person, onClose }) {
	const addPerson = useTripStore((state) => state.addPerson);
	const updatePerson = useTripStore((state) => state.updatePerson);
	const [draft, setDraft] = (0, import_react.useState)(() => person ? personToDraft(person) : emptyPersonDraft());
	const [errors, setErrors] = (0, import_react.useState)({});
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		open: true,
		layout: "sheet",
		onClose,
		title: person ? "Editar persona" : "Nueva persona",
		description: "Nombre obligatorio. Correo y teléfono son opcionales. La cobertura decide en qué cotizaciones entra por defecto.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex min-h-0 flex-1 flex-col",
			onSubmit: (event) => {
				event.preventDefault();
				save();
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid min-h-0 flex-1 content-start gap-4 overflow-y-auto px-4 py-4 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Los campos con * son obligatorios."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Nombre",
						required: true,
						error: errors.name,
						htmlFor: "person-name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "person-name",
							value: draft.name,
							"aria-invalid": Boolean(errors.name),
							autoComplete: "name",
							onChange: (event) => setDraft({
								...draft,
								name: event.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Correo",
						error: errors.email,
						htmlFor: "person-email",
						hint: "Opcional. Sirve para identificar a la persona, no se envía nada.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "person-email",
							inputMode: "email",
							autoComplete: "email",
							value: draft.email,
							"aria-invalid": Boolean(errors.email),
							onChange: (event) => setDraft({
								...draft,
								email: event.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Teléfono",
						error: errors.phone,
						htmlFor: "person-phone",
						hint: "Opcional.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "person-phone",
							inputMode: "tel",
							autoComplete: "tel",
							value: draft.phone,
							"aria-invalid": Boolean(errors.phone),
							onChange: (event) => setDraft({
								...draft,
								phone: event.target.value
							})
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "grid gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
								className: "text-sm font-medium text-ink",
								children: "Cobertura en el viaje *"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-pretty text-muted",
								children: "Todo el viaje entra en cualquier cotización. Una categoría limita, por ejemplo, a solo vuelos. Un tramo cubre únicamente las cotizaciones cuyas fechas caen entre el inicio y el fin. Siempre puedes corregir persona por persona dentro de cada cotización. Cambiar esto no reescribe las que ya guardaste."
							}),
							[
								["todo", "Todo el viaje"],
								["categoria", "Solo una categoría"],
								["tramo", "Un tramo de fechas"]
							].map(([value, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-11 items-center gap-3 rounded-xl border border-line bg-card px-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "scope",
									checked: draft.scopeType === value,
									onChange: () => setDraft({
										...draft,
										scopeType: value
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label })]
							}, value))
						]
					}),
					draft.scopeType === "categoria" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Categoría",
						required: true,
						htmlFor: "person-category",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectInput, {
							id: "person-category",
							value: draft.category,
							onChange: (event) => setDraft({
								...draft,
								category: event.target.value
							}),
							children: CATEGORIES.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: category.id,
								children: category.label
							}, category.id))
						})
					}) : null,
					draft.scopeType === "tramo" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-4 sm:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Desde",
								required: true,
								error: errors.tramo,
								htmlFor: "scope-from",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									id: "scope-from",
									type: "date",
									value: draft.from,
									"aria-invalid": Boolean(errors.tramo),
									onChange: (event) => setDraft({
										...draft,
										from: event.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Hasta",
								required: true,
								htmlFor: "scope-to",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									id: "scope-to",
									type: "date",
									value: draft.to,
									"aria-invalid": Boolean(errors.tramo),
									onChange: (event) => setDraft({
										...draft,
										to: event.target.value
									})
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "sm:col-span-2",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Nombre del tramo",
									htmlFor: "scope-label",
									hint: "Opcional. Por ejemplo: Llega el domingo.",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										id: "scope-label",
										value: draft.label,
										onChange: (event) => setDraft({
											...draft,
											label: event.target.value
										})
									})
								})
							})
						]
					}) : null,
					Object.keys(errors).length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Callout, {
						tone: "clay",
						children: "Revisa los campos marcados antes de guardar."
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 gap-2 border-t border-line bg-paper px-4 pt-3 pb-safe sm:bg-card sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "primary",
					className: "flex-1",
					children: "Guardar persona"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: onClose,
					children: "Cancelar"
				})]
			})]
		})
	});
}
function PrintReport() {
	const trip = useTripStore();
	const math = summarize(trip);
	const name = (id) => trip.people.find((person) => person.id === id)?.name ?? "—";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "print-only px-6 py-6 text-ink",
		"aria-hidden": true,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "eyebrow text-clay",
				children: "Travesía"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-3xl font-semibold",
				children: trip.name
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: [
				trip.destination,
				formatRange(trip.startDate, trip.endDate),
				trip.currency
			].filter(Boolean).join(" · ") }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
				"Total ",
				formatCents(math.totalCents, trip.currency),
				" · Asumido ",
				formatCents(math.paidCents, trip.currency),
				" · Pendiente ",
				formatCents(math.unpaidCents, trip.currency)
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Por categoría" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Categoría" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cotizaciones" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Total" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: CATEGORIES.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: category.label }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: math.byCategory[category.id].count }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatCents(math.byCategory[category.id].cents, trip.currency) })
			] }, category.id)) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Cotizaciones" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Categoría" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Concepto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Fecha" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Monto" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Asumió" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Reparto" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: sortQuotes(trip.quotes).map((quote) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: categoryLabel(quote.category) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: quoteTitle(quote) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: quote.date ? formatDay(quote.date) : "Sin fecha" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatMoney(quote.amount, trip.currency) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: quote.payerId ? name(quote.payerId) : "Nadie todavía" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: quote.splitMode === "igual" ? "Partes iguales" : quote.shares.map((share) => `${name(share.personId)} ${formatPercent(share.percent)}`).join(", ") })
			] }, quote.id)) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Personas" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Persona" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Cobertura" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Le corresponde" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Ha pagado" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Pendiente" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Saldo" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: trip.people.map((person) => {
				const row = math.people[person.id];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: person.name }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: scopeLabel(person.scope) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatCents(row?.assignedCents ?? 0, trip.currency) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatCents(row?.paidCents ?? 0, trip.currency) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatCents(row?.pendingCents ?? 0, trip.currency) }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatCents(row?.balanceCents ?? 0, trip.currency) })
				] }, person.id);
			}) })] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Para quedar a mano" }),
			math.transfers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "No hay pagos pendientes entre personas." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Quién paga" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "A quién" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { children: "Monto" })
			] }) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: math.transfers.map((transfer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: name(transfer.fromId) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: name(transfer.toId) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatCents(transfer.cents, trip.currency) })
			] }, `${transfer.fromId}-${transfer.toId}`)) })] }),
			trip.payments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: "Pagos realizados" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("table", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: trip.payments.map((payment) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: name(payment.fromId) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: name(payment.toId) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatMoney(payment.amount, trip.currency) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", { children: formatDay(payment.createdAt.slice(0, 10)) })
			] }, payment.id)) }) })] }) : null
		]
	});
}
var HELP = {
	vuelos: "One way: una fecha y una hora. Ida y vuelta: fecha y hora de ida y de vuelta. En ambos hacen falta los aeropuertos, el número de vuelo y el precio.",
	hospedaje: "Obligatorios: nombre, ciudad, precio por noche, entrada y salida. El total se calcula como precio por noche × noches. Dirección, sitio web y servicios son opcionales.",
	alimentacion: "Obligatorios: nombre, tipo de comida, ciudad, rango $, $$ o $$$, al menos un momento del día y el monto en dinero. Dirección e Instagram o sitio web son opcionales. El rango no se reparte: el cálculo usa el monto.",
	cruceros: "Obligatorios: empresa naviera, al menos un destino, duración en días, precio, fecha de salida, fecha de regreso y puerto de salida. Puedes agregar varios destinos.",
	alquiler: "Obligatorios: compañía, fecha y hora de recogida, fecha y hora de devolución, y valor. El tipo de carro es opcional. Elige si el valor incluye seguro.",
	actividades: "Obligatorios: nombre y precio. Opcionales: descripción, fecha, ubicación y notas. Sin fecha, la cotización no entra en filtros por día ni en los tramos de las personas.",
	movilizacion: "Obligatorios: nombre y precio. Opcionales: descripción, fecha, ubicación y notas. Sin fecha, la cotización no entra en filtros por día ni en los tramos de las personas.",
	otros: "Obligatorios: nombre y precio. Opcionales: descripción, fecha, ubicación y notas. Úsalo para seguros, visas, propinas o cualquier gasto que no encaje en las otras categorías."
};
function QuoteDialog({ open, quote, onClose }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteForm, {
		quote,
		onClose
	}, quote?.id ?? "nueva");
}
function QuoteForm({ quote, onClose }) {
	const people = useTripStore((state) => state.people);
	const currency = useTripStore((state) => state.currency);
	const addQuote = useTripStore((state) => state.addQuote);
	const updateQuote = useTripStore((state) => state.updateQuote);
	const [draft, setDraft] = (0, import_react.useState)(() => quote ? quoteToDraft(quote) : emptyQuoteDraft(people));
	const [errors, setErrors] = (0, import_react.useState)({});
	const [sharesTouched, setSharesTouched] = (0, import_react.useState)(Boolean(quote));
	function patch(partial, refreshShares = false) {
		setDraft((current) => {
			const next = {
				...current,
				...partial
			};
			if (refreshShares && !sharesTouched) return applySuggestedPeople(next, people);
			return next;
		});
	}
	function togglePerson(id) {
		setSharesTouched(true);
		setDraft((current) => {
			const already = current.selected.includes(id);
			const selected = already ? current.selected.filter((item) => item !== id) : [...current.selected, id];
			const percents = { ...current.percents };
			if (!already) percents[id] = current.splitMode === "porcentaje" ? "0" : equalPercentMap(selected)[id] ?? "0";
			return {
				...current,
				selected,
				percents
			};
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		open: true,
		layout: "sheet",
		onClose,
		title: quote ? "Editar cotización" : "Nueva cotización",
		description: "Los campos con asterisco son obligatorios. El reparto puede ser en partes iguales o en porcentajes que sumen 100%.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "flex min-h-0 flex-1 flex-col",
			onSubmit: (event) => {
				event.preventDefault();
				save();
			},
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid min-h-0 flex-1 content-start gap-5 overflow-y-auto px-4 py-4 sm:px-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
						className: "grid gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "text-sm font-medium text-ink",
							children: "Categoría *"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
							children: CATEGORIES.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								"aria-pressed": draft.category === category.id,
								onClick: () => patch({ category: category.id }, true),
								className: draft.category === category.id ? "min-h-11 rounded-xl bg-clay px-3 text-center text-sm leading-tight font-semibold text-on-clay" : "min-h-11 rounded-xl border border-line bg-card px-3 text-center text-sm leading-tight font-medium text-ink",
								children: category.label
							}, category.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Callout, { children: HELP[draft.category] }),
					draft.category === "vuelos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FlightFields, {
						draft,
						errors,
						patch
					}) : null,
					draft.category === "hospedaje" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LodgingFields, {
						draft,
						errors,
						patch,
						currency
					}) : null,
					draft.category === "alimentacion" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FoodFields, {
						draft,
						errors,
						patch
					}) : null,
					draft.category === "cruceros" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CruiseFields, {
						draft,
						errors,
						patch
					}) : null,
					draft.category === "alquiler" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CarFields, {
						draft,
						errors,
						patch
					}) : null,
					draft.category !== "vuelos" && draft.category !== "hospedaje" && draft.category !== "alimentacion" && draft.category !== "cruceros" && draft.category !== "alquiler" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BasicFields, {
						draft,
						errors,
						patch
					}) : null,
					draft.category !== "hospedaje" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: draft.category === "alimentacion" ? "Monto estimado del grupo" : draft.category === "alquiler" ? "Valor" : "Precio",
						required: true,
						error: errors.amount,
						htmlFor: "quote-amount",
						hint: draft.category === "alimentacion" ? "Este número es el que se reparte. El rango $, $$ o $$$ es solo una referencia visual." : draft.category === "cruceros" ? "Precio total del crucero, no la parte de cada persona." : draft.category === "alquiler" ? "Valor total del alquiler, no la parte de cada persona." : "Total de la reserva, no la parte de cada persona.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "quote-amount",
							inputMode: "decimal",
							value: draft.amount,
							"aria-invalid": Boolean(errors.amount),
							placeholder: "0",
							onChange: (event) => patch({ amount: event.target.value })
						})
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "¿Quién asumió este pago?",
						htmlFor: "quote-payerId",
						hint: "Quien ya lo pagó de su bolsillo. Si todavía nadie lo paga, déjalo en blanco: entra al costo de cada persona, pero no genera una deuda.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
							id: "quote-payerId",
							value: draft.payerId,
							onChange: (event) => patch({ payerId: event.target.value }),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "",
								children: "Nadie todavía"
							}), people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: person.id,
								children: person.name
							}, person.id))]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShareEditor, {
						draft,
						people,
						errors,
						currency,
						preview,
						percentSum,
						onToggle: togglePerson,
						onMode: (splitMode) => {
							setDraft((current) => {
								if (splitMode !== "porcentaje") return {
									...current,
									splitMode
								};
								const sum = current.selected.reduce((acc, id) => acc + (parsePercent(current.percents[id] ?? "") ?? 0), 0);
								return {
									...current,
									splitMode,
									percents: Math.abs(sum - 100) <= .05 ? current.percents : equalPercentMap(current.selected)
								};
							});
						},
						onPercent: (id, value) => {
							setSharesTouched(true);
							setDraft((current) => ({
								...current,
								percents: {
									...current.percents,
									[id]: value
								}
							}));
						},
						onEqualize: () => {
							setSharesTouched(true);
							setDraft((current) => ({
								...current,
								percents: equalPercentMap(current.selected)
							}));
						},
						onSuggest: () => {
							setSharesTouched(true);
							setDraft((current) => applySuggestedPeople(current, people));
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Notas",
						htmlFor: "quote-notes",
						hint: "Opcional.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
							id: "quote-notes",
							value: draft.notes,
							onChange: (event) => patch({ notes: event.target.value })
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex shrink-0 gap-2 border-t border-line bg-paper px-4 pt-3 pb-safe sm:bg-card sm:px-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					variant: "primary",
					className: "flex-1",
					children: "Guardar cotización"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: onClose,
					children: "Cancelar"
				})]
			})]
		})
	});
}
function FlightFields({ draft, errors, patch }) {
	const roundTrip = draft.flightType === "idayvuelta";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "grid gap-2 sm:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
					className: "text-sm font-medium text-ink",
					children: ["Tipo ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-clay",
						children: "*"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-2 gap-2",
					children: FLIGHT_TYPES.map((type) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": draft.flightType === type.id,
						onClick: () => patch(type.id === "oneway" ? {
							flightType: "oneway",
							dateEnd: "",
							flightReturnTime: ""
						} : { flightType: "idayvuelta" }, true),
						className: draft.flightType === type.id ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card" : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium",
						children: type.label
					}, type.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: roundTrip ? "Fecha de ida" : "Fecha",
				required: true,
				error: errors.date,
				htmlFor: "quote-date",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-date",
					type: "date",
					value: draft.date,
					"aria-invalid": Boolean(errors.date),
					onChange: (event) => patch({ date: event.target.value }, true)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: roundTrip ? "Hora de ida" : "Hora",
				required: true,
				error: errors.departureTime,
				htmlFor: "quote-departureTime",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-departureTime",
					type: "time",
					value: draft.departureTime,
					"aria-invalid": Boolean(errors.departureTime),
					onChange: (event) => patch({ departureTime: event.target.value })
				})
			}),
			roundTrip ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Fecha de vuelta",
				required: true,
				error: errors.dateEnd,
				htmlFor: "quote-dateEnd",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-dateEnd",
					type: "date",
					value: draft.dateEnd,
					"aria-invalid": Boolean(errors.dateEnd),
					onChange: (event) => patch({ dateEnd: event.target.value }, true)
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Hora de vuelta",
				required: true,
				error: errors.flightReturnTime,
				htmlFor: "quote-flightReturnTime",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-flightReturnTime",
					type: "time",
					value: draft.flightReturnTime,
					"aria-invalid": Boolean(errors.flightReturnTime),
					onChange: (event) => patch({ flightReturnTime: event.target.value })
				})
			})] }) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Aeropuerto de salida",
				required: true,
				error: errors.departureAirport,
				htmlFor: "quote-departureAirport",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-departureAirport",
					value: draft.departureAirport,
					placeholder: "GYE · Guayaquil",
					"aria-invalid": Boolean(errors.departureAirport),
					onChange: (event) => patch({ departureAirport: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Aeropuerto de llegada",
				required: true,
				error: errors.arrivalAirport,
				htmlFor: "quote-arrivalAirport",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-arrivalAirport",
					value: draft.arrivalAirport,
					placeholder: "UIO · Quito",
					"aria-invalid": Boolean(errors.arrivalAirport),
					onChange: (event) => patch({ arrivalAirport: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Número de vuelo",
				required: true,
				error: errors.flightNumber,
				htmlFor: "quote-flightNumber",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-flightNumber",
					value: draft.flightNumber,
					placeholder: "LA1440",
					"aria-invalid": Boolean(errors.flightNumber),
					onChange: (event) => patch({ flightNumber: event.target.value })
				})
			})
		]
	});
}
function LodgingFields({ draft, errors, patch, currency }) {
	const nights = draft.date && draft.dateEnd ? lodgingTotal(draft) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Nombre del hotel",
				required: true,
				error: errors.hotelName,
				htmlFor: "quote-hotelName",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-hotelName",
					value: draft.hotelName,
					"aria-invalid": Boolean(errors.hotelName),
					onChange: (event) => patch({ hotelName: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Ciudad",
				required: true,
				error: errors.city,
				htmlFor: "quote-city",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-city",
					value: draft.city,
					"aria-invalid": Boolean(errors.city),
					onChange: (event) => patch({ city: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Entrada",
				required: true,
				error: errors.date,
				htmlFor: "quote-date",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-date",
					type: "date",
					value: draft.date,
					"aria-invalid": Boolean(errors.date),
					onChange: (event) => patch({ date: event.target.value }, true)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Salida",
				required: true,
				htmlFor: "quote-dateEnd",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-dateEnd",
					type: "date",
					value: draft.dateEnd,
					"aria-invalid": Boolean(errors.date),
					onChange: (event) => patch({ dateEnd: event.target.value }, true)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Precio por noche",
				required: true,
				error: errors.pricePerNight,
				htmlFor: "quote-pricePerNight",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-pricePerNight",
					inputMode: "decimal",
					value: draft.pricePerNight,
					placeholder: "120",
					"aria-invalid": Boolean(errors.pricePerNight),
					onChange: (event) => patch({ pricePerNight: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex items-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-sm text-muted",
					children: [
						"Total de la estancia:",
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-semibold text-ink tabular-nums",
							children: nights == null ? "completa las fechas y el precio" : formatMoney(nights, currency)
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Dirección",
					htmlFor: "quote-address",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-address",
						value: draft.address,
						onChange: (event) => patch({ address: event.target.value })
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Sitio web",
					htmlFor: "quote-website",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-website",
						inputMode: "url",
						value: draft.website,
						placeholder: "https://",
						onChange: (event) => patch({ website: event.target.value })
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:col-span-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						checked: draft.parking,
						onChange: (parking) => patch({ parking }),
						label: "Tiene parqueo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						checked: draft.breakfast,
						onChange: (breakfast) => patch({ breakfast }),
						label: "Incluye desayuno"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
						checked: draft.kitchen,
						onChange: (kitchen) => patch({ kitchen }),
						label: "Tiene cocina"
					})
				]
			})
		]
	});
}
function CruiseFields({ draft, errors, patch }) {
	function addDestination() {
		const value = draft.destinationDraft.trim();
		if (!value) return;
		patch({
			destinations: draft.destinations.some((item) => item.toLowerCase() === value.toLowerCase()) ? draft.destinations : [...draft.destinations, value],
			destinationDraft: ""
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Empresa naviera",
				required: true,
				error: errors.cruiseLine,
				htmlFor: "quote-cruiseLine",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-cruiseLine",
					value: draft.cruiseLine,
					placeholder: "Celebrity Cruises",
					"aria-invalid": Boolean(errors.cruiseLine),
					onChange: (event) => patch({ cruiseLine: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Puerto de salida",
				required: true,
				error: errors.port,
				htmlFor: "quote-port",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-port",
					value: draft.port,
					placeholder: "Baltra, Galápagos",
					"aria-invalid": Boolean(errors.port),
					onChange: (event) => patch({ port: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-2 sm:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Destinos",
					required: true,
					error: errors.destinations,
					htmlFor: "quote-destinations",
					hint: "Uno o varios. Escribe un destino y pulsa Agregar.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "quote-destinations",
							value: draft.destinationDraft,
							placeholder: "Isla Santa Cruz",
							"aria-invalid": Boolean(errors.destinations),
							onChange: (event) => patch({ destinationDraft: event.target.value }),
							onKeyDown: (event) => {
								if (event.key === "Enter") {
									event.preventDefault();
									addDestination();
								}
							}
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: addDestination,
							children: "Agregar"
						})]
					})
				}), draft.destinations.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "flex flex-wrap gap-2",
					children: draft.destinations.map((destination) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "inline-flex min-h-9 items-center gap-2 rounded-full border border-line bg-card px-3 text-sm",
						onClick: () => patch({ destinations: draft.destinations.filter((item) => item !== destination) }),
						children: [destination, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-muted",
							children: "Quitar"
						})]
					}) }, destination))
				}) : null]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:col-span-2 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Duración",
						required: true,
						error: errors.cruiseDays,
						htmlFor: "quote-cruiseDays",
						hint: "Días enteros, por ejemplo 7.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "quote-cruiseDays",
							inputMode: "numeric",
							value: draft.cruiseDays,
							placeholder: "7",
							"aria-invalid": Boolean(errors.cruiseDays),
							onChange: (event) => patch({ cruiseDays: event.target.value })
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Salida",
						required: true,
						error: errors.date,
						htmlFor: "quote-date",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "quote-date",
							type: "date",
							value: draft.date,
							"aria-invalid": Boolean(errors.date),
							onChange: (event) => patch({ date: event.target.value }, true)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Regreso",
						required: true,
						htmlFor: "quote-dateEnd",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "quote-dateEnd",
							type: "date",
							value: draft.dateEnd,
							"aria-invalid": Boolean(errors.date),
							onChange: (event) => patch({ dateEnd: event.target.value }, true)
						})
					})
				]
			})
		]
	});
}
function CarFields({ draft, errors, patch }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Compañía",
				required: true,
				error: errors.carCompany,
				htmlFor: "quote-carCompany",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-carCompany",
					value: draft.carCompany,
					placeholder: "Avis",
					"aria-invalid": Boolean(errors.carCompany),
					onChange: (event) => patch({ carCompany: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tipo de carro",
				htmlFor: "quote-carType",
				hint: "Opcional. Por ejemplo SUV o económico.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-carType",
					value: draft.carType,
					onChange: (event) => patch({ carType: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Fecha de recogida",
				required: true,
				error: errors.date,
				htmlFor: "quote-date",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-date",
					type: "date",
					value: draft.date,
					"aria-invalid": Boolean(errors.date),
					onChange: (event) => patch({ date: event.target.value }, true)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Hora de recogida",
				required: true,
				error: errors.pickupTime,
				htmlFor: "quote-pickupTime",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-pickupTime",
					type: "time",
					value: draft.pickupTime,
					"aria-invalid": Boolean(errors.pickupTime),
					onChange: (event) => patch({ pickupTime: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Fecha de devolución",
				required: true,
				error: errors.dateEnd,
				htmlFor: "quote-dateEnd",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-dateEnd",
					type: "date",
					value: draft.dateEnd,
					"aria-invalid": Boolean(errors.dateEnd),
					onChange: (event) => patch({ dateEnd: event.target.value }, true)
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Hora de devolución",
				required: true,
				error: errors.returnTime,
				htmlFor: "quote-returnTime",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-returnTime",
					type: "time",
					value: draft.returnTime,
					"aria-invalid": Boolean(errors.returnTime),
					onChange: (event) => patch({ returnTime: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "grid gap-2 sm:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "text-sm font-medium text-ink",
					children: "¿El valor incluye seguro?"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": !draft.carInsurance,
						onClick: () => patch({ carInsurance: false }),
						className: !draft.carInsurance ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card" : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium",
						children: "No"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						"aria-pressed": draft.carInsurance,
						onClick: () => patch({ carInsurance: true }),
						className: draft.carInsurance ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card" : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium",
						children: "Sí"
					})]
				})]
			})
		]
	});
}
function FoodFields({ draft, errors, patch }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4 sm:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Nombre del restaurante",
				required: true,
				error: errors.restaurantName,
				htmlFor: "quote-restaurantName",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-restaurantName",
					value: draft.restaurantName,
					"aria-invalid": Boolean(errors.restaurantName),
					onChange: (event) => patch({ restaurantName: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Tipo de comida",
				required: true,
				error: errors.cuisine,
				htmlFor: "quote-cuisine",
				hint: "Por ejemplo: rápida, americana, china, vegetariana, oaxaqueña.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-cuisine",
					value: draft.cuisine,
					"aria-invalid": Boolean(errors.cuisine),
					onChange: (event) => patch({ cuisine: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Ciudad",
				required: true,
				error: errors.city,
				htmlFor: "quote-city",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-city",
					value: draft.city,
					"aria-invalid": Boolean(errors.city),
					onChange: (event) => patch({ city: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Rango de precio",
				required: true,
				error: errors.priceTier,
				htmlFor: "quote-priceTier",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
					id: "quote-priceTier",
					value: draft.priceTier,
					"aria-invalid": Boolean(errors.priceTier),
					onChange: (event) => patch({ priceTier: event.target.value }),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Elegir"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "$",
							children: "$ · económico"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "$$",
							children: "$$ · medio"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "$$$",
							children: "$$$ · más caro"
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Dirección",
					htmlFor: "quote-address",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-address",
						value: draft.address,
						onChange: (event) => patch({ address: event.target.value })
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Instagram o sitio web",
					htmlFor: "quote-link",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-link",
						value: draft.link,
						placeholder: "@lugar o https://",
						onChange: (event) => patch({ link: event.target.value })
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "sm:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Fecha",
					htmlFor: "quote-date",
					hint: "Opcional. Ayuda a filtrar y a cruzar con los tramos.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-date",
						type: "date",
						value: draft.date,
						onChange: (event) => patch({ date: event.target.value }, true)
					})
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
				className: "grid gap-2 sm:col-span-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
						className: "text-sm font-medium text-ink",
						children: ["Horario ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-clay",
							children: "*"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Puedes marcar más de uno."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-2 gap-2",
						children: MEALS.map((meal) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckRow, {
							checked: draft.meals.includes(meal.id),
							label: meal.label,
							onChange: (checked) => {
								patch({ meals: checked ? [...draft.meals, meal.id] : draft.meals.filter((item) => item !== meal.id) });
							}
						}, meal.id))
					}),
					errors.meals ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						id: "quote-meals",
						tabIndex: -1,
						role: "alert",
						className: "text-sm text-clay-deep",
						children: errors.meals
					}) : null
				]
			})
		]
	});
}
function BasicFields({ draft, errors, patch }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Nombre",
				required: true,
				error: errors.name,
				htmlFor: "quote-name",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
					id: "quote-name",
					value: draft.name,
					"aria-invalid": Boolean(errors.name),
					onChange: (event) => patch({ name: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
				label: "Descripción",
				htmlFor: "quote-description",
				hint: "Opcional.",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextArea, {
					id: "quote-description",
					value: draft.description,
					onChange: (event) => patch({ description: event.target.value })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 sm:grid-cols-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Fecha",
					htmlFor: "quote-date",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-date",
						type: "date",
						value: draft.date,
						onChange: (event) => patch({ date: event.target.value }, true)
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Ubicación",
					htmlFor: "quote-location",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "quote-location",
						value: draft.location,
						onChange: (event) => patch({ location: event.target.value })
					})
				})]
			})
		]
	});
}
function CheckRow({ checked, onChange, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex min-h-11 items-center gap-3 rounded-xl border border-line bg-card px-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "checkbox",
			checked,
			onChange: (event) => onChange(event.target.checked)
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm",
			children: label
		})]
	});
}
function ShareEditor({ draft, people, errors, currency, preview, percentSum, onToggle, onMode, onPercent, onEqualize, onSuggest }) {
	const percentOk = Math.abs(percentSum - 100) <= .05;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", {
		className: "grid gap-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("legend", {
				className: "text-sm font-medium text-ink",
				children: ["¿Quién comparte esta cotización? ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-clay",
					children: "*"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty text-muted",
				children: "Por defecto entran las personas cuya cobertura incluye esta categoría y estas fechas. Puedes sumar o quitar a quien quieras. Partes iguales divide el total. Porcentajes personalizados tienen que sumar 100%."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": draft.splitMode === "igual",
					onClick: () => onMode("igual"),
					className: draft.splitMode === "igual" ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card" : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium",
					children: "Partes iguales"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-pressed": draft.splitMode === "porcentaje",
					onClick: () => onMode("porcentaje"),
					className: draft.splitMode === "porcentaje" ? "min-h-11 rounded-xl bg-ink px-3 text-sm font-semibold text-card" : "min-h-11 rounded-xl border border-line bg-card px-3 text-sm font-medium",
					children: "Porcentajes"
				})]
			}),
			people.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Callout, {
				tone: "clay",
				children: "Todavía no hay personas. Agrégalas en la pestaña Personas y vuelve a esta cotización."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-2",
				children: people.map((person) => {
					const checked = draft.selected.includes(person.id);
					const covers = personCovers(person, draft);
					const part = preview?.find((item) => item.personId === person.id);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-xl border border-line bg-card px-3 py-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex min-h-11 items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "checkbox",
									checked,
									onChange: () => onToggle(person.id)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block font-medium",
										children: person.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block text-sm text-muted",
										children: covers ? "Dentro de su cobertura" : "Fuera de su cobertura · la puedes incluir a mano"
									})]
								})]
							}),
							checked && draft.splitMode === "porcentaje" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-1 flex items-center gap-2 pb-1 pl-7",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "sr-only",
										htmlFor: `pct-${person.id}`,
										children: ["Porcentaje de ", person.name]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
										id: `pct-${person.id}`,
										inputMode: "decimal",
										className: "max-w-28",
										value: draft.percents[person.id] ?? "",
										onChange: (event) => onPercent(person.id, event.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-sm text-muted",
										children: "%"
									}),
									part ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "ml-auto text-sm font-medium tabular-nums",
										children: formatMoney(part.cents / 100, currency)
									}) : null
								]
							}) : null,
							checked && draft.splitMode === "igual" && part ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "pb-1 pl-7 text-sm font-medium tabular-nums",
								children: formatMoney(part.cents / 100, currency)
							}) : null
						]
					}, person.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: onSuggest,
					children: "Usar cobertura sugerida"
				}), draft.splitMode === "porcentaje" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: onEqualize,
					children: "Igualar porcentajes"
				}) : null]
			}),
			draft.splitMode === "porcentaje" && draft.selected.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: percentOk ? "text-sm font-medium text-pine" : "text-sm font-medium text-clay-deep",
				role: "status",
				children: [
					"Suma: ",
					formatPercent(percentSum),
					percentOk ? " · listo, suma 100%." : " · tiene que sumar 100%."
				]
			}) : null,
			draft.splitMode === "igual" && preview && preview.length > 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: "Si el total no divide exacto, la diferencia de centavos queda en las primeras personas de la lista."
			}) : null,
			errors.shares ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				id: "quote-shares",
				tabIndex: -1,
				role: "alert",
				className: "text-sm text-clay-deep",
				children: errors.shares
			}) : null
		]
	});
}
function previewParts(draft) {
	if (draft.selected.length === 0) return null;
	if (draft.splitMode === "porcentaje") {
		for (const id of draft.selected) if (parsePercent(draft.percents[id] ?? "") == null) return null;
	}
	const probe = draftToQuote(draft, "preview");
	if (draft.category === "hospedaje" && lodgingTotal(draft) == null) return null;
	if (draft.category !== "hospedaje" && parseAmount(draft.amount) == null) return null;
	const allocation = allocate(probe);
	return allocation.ok ? allocation.parts : null;
}
var NAV = [
	{
		id: "tablero",
		label: "Tablero",
		icon: LayoutGrid
	},
	{
		id: "calendario",
		label: "Calendario",
		icon: CalendarDays
	},
	{
		id: "cotizaciones",
		label: "Cotizaciones",
		icon: ClipboardList
	},
	{
		id: "personas",
		label: "Personas",
		icon: Users
	},
	{
		id: "saldos",
		label: "Saldos",
		icon: Scale
	}
];
var CHUBB_TRAVEL_URL = "https://studio-la.chubb.com/ec-chubb-travel?utm_source=travesia&utm_medium=referral&utm_campaign=seguro_viaje_ec&utm_content=tablero";
var ICONS = {
	vuelos: Plane,
	hospedaje: BedDouble,
	cruceros: Ship,
	alimentacion: UtensilsCrossed,
	actividades: Ticket,
	movilizacion: Car,
	alquiler: CarFront,
	otros: Package
};
function useMath() {
	const trip = useTripStore();
	return {
		trip,
		math: summarize(trip)
	};
}
function DashboardView({ onCategory, onOpenQuotes, onEdit }) {
	const { trip, math } = useMath();
	const peak = Math.max(1, ...CATEGORIES.map((category) => math.byCategory[category.id].cents));
	const upcoming = sortQuotes(trip.quotes).slice(0, 4);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Total del viaje",
						value: formatCents(math.totalCents, trip.currency),
						detail: `${trip.quotes.length} cotizaciones`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Ya asumido",
						value: formatCents(math.paidCents, trip.currency),
						detail: "Alguien ya lo pagó"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Stat, {
						label: "Por saldar",
						value: formatCents(math.transfers.reduce((sum, transfer) => sum + transfer.cents, 0), trip.currency),
						detail: math.transfers.length === 0 ? "Nadie le debe a nadie" : `${math.transfers.length} pagos pendientes`
					})
				]
			}),
			math.invalidQuoteIds.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Callout, {
				tone: "clay",
				children: [
					"Hay ",
					math.invalidQuoteIds.length,
					" ",
					math.invalidQuoteIds.length === 1 ? "cotización" : "cotizaciones",
					" con el reparto incompleto. No entran al saldo hasta que tengan personas y, si usan porcentajes, sumen 100%."
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
				href: CHUBB_TRAVEL_URL,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "flex flex-col gap-3 rounded-2xl border border-pine/20 bg-pine-soft px-4 py-3 text-ink no-underline sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-10 shrink-0 place-items-center rounded-xl bg-card text-pine",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shield, {
							className: "size-5",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block font-semibold",
						children: "¿Van cubiertos?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-0.5 block text-sm text-pretty text-muted",
						children: "Seguro de viaje Chubb para salidas desde Ecuador. La cotización se abre en su sitio."
					})] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-pine px-4 text-sm font-semibold text-on-pine",
					children: "Cotizar seguro"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl font-semibold",
				children: "Por categoría"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
				children: CATEGORIES.map((category) => {
					const row = math.byCategory[category.id];
					const Icon = ICONS[category.id];
					const width = Math.round(row.cents / peak * 100);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => onCategory(category.id),
						className: "rounded-2xl border border-line bg-card p-4 text-left hover:border-clay",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-11 place-items-center rounded-xl bg-clay-soft text-clay-deep",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block font-semibold",
									children: category.label
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm text-muted",
									children: category.blurb
								})] })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-4 block font-display text-2xl tabular-nums",
								children: formatCents(row.cents, trip.currency)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "mt-1 block text-sm text-muted",
								children: [
									row.count,
									" ",
									row.count === 1 ? "cotización" : "cotizaciones"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-3 block h-1.5 overflow-hidden rounded-full bg-paper-deep",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block h-full rounded-full bg-clay",
									style: { width: `${width}%` }
								})
							})
						]
					}, category.id);
				})
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl font-semibold",
					children: "Cotizaciones"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					onClick: onOpenQuotes,
					children: "Ver todas"
				})]
			}), upcoming.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-muted",
				children: "Cuando agregues vuelos, hotel o comidas, aparecerán aquí."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 grid gap-3",
				children: upcoming.map((quote) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteCard, {
					quote,
					currency: trip.currency,
					people: trip.people,
					onEdit,
					compact: true
				}) }, quote.id))
			})] })
		]
	});
}
function Stat({ label, value, detail }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-line bg-card px-4 py-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 font-display text-3xl font-semibold tabular-nums",
				children: value
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: detail
			})
		]
	});
}
function QuotesView({ filters, onFilters, onCreate, onEdit, onDelete }) {
	const { trip } = useMath();
	const visible = sortQuotes(trip.quotes).filter((quote) => quoteMatches(quote, filters));
	const undatedHidden = filters.from || filters.to ? trip.quotes.filter((quote) => !quote.date && quoteMatches(quote, {
		...filters,
		from: "",
		to: ""
	})).length : 0;
	const active = filters.category !== "todas" || filters.personId !== "todas" || filters.from || filters.to;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl font-semibold",
					children: "Cotizaciones"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "primary",
					onClick: onCreate,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Nueva cotización"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 rounded-2xl border border-line bg-card p-3 sm:grid-cols-2 lg:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm font-medium",
						htmlFor: "filter-category",
						children: ["Categoría", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
							id: "filter-category",
							value: filters.category,
							onChange: (event) => onFilters({
								...filters,
								category: event.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "todas",
								children: "Todas"
							}), CATEGORIES.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: category.id,
								children: category.label
							}, category.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm font-medium",
						htmlFor: "filter-person",
						children: ["Persona", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectInput, {
							id: "filter-person",
							value: filters.personId,
							onChange: (event) => onFilters({
								...filters,
								personId: event.target.value
							}),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "todas",
								children: "Todas"
							}), trip.people.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: person.id,
								children: person.name
							}, person.id))]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm font-medium",
						htmlFor: "filter-from",
						children: ["Desde", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "filter-from",
							type: "date",
							value: filters.from,
							onChange: (event) => onFilters({
								...filters,
								from: event.target.value
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "grid gap-1 text-sm font-medium",
						htmlFor: "filter-to",
						children: ["Hasta", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "filter-to",
							type: "date",
							value: filters.to,
							onChange: (event) => onFilters({
								...filters,
								to: event.target.value
							})
						})]
					}),
					active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2 lg:col-span-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => onFilters(EMPTY_FILTERS),
							children: "Quitar filtros"
						})
					}) : null
				]
			}),
			undatedHidden > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted",
				children: undatedHidden === 1 ? "1 cotización sin fecha no aparece en este rango." : `${undatedHidden} cotizaciones sin fecha no aparecen en este rango.`
			}) : null,
			trip.quotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Todavía no hay cotizaciones",
				body: "Agrega un vuelo, el hotel o una comida. Después eliges quién la comparte y si el reparto es igual o por porcentajes."
			}) : visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Nada coincide con esos filtros",
				body: "Prueba con otra persona, categoría o quita las fechas."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3",
				children: visible.map((quote) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteCard, {
					quote,
					currency: trip.currency,
					people: trip.people,
					onEdit,
					onDelete
				}) }, quote.id))
			})
		]
	});
}
function QuoteCard({ quote, currency, people, onEdit, onDelete, compact = false }) {
	const Icon = ICONS[quote.category];
	const issue = allocationIssue(quote);
	const payer = people.find((person) => person.id === quote.payerId);
	const names = quote.shares.map((share) => people.find((person) => person.id === share.personId)).filter((person) => Boolean(person));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "rounded-2xl border border-line bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-11 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-semibold text-muted",
								children: categoryLabel(quote.category)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-xl leading-tight font-semibold",
								children: quoteTitle(quote)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "shrink-0 text-right font-semibold tabular-nums",
							children: formatMoney(quote.amount, currency)
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-2 grid gap-0.5 text-sm text-muted",
						children: quoteMeta(quote).map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-pretty",
							children: line
						}, line))
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex -space-x-2",
					children: names.slice(0, 4).map((person, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						title: person.name,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
							name: person.name,
							tone: index % 2 ? "pine" : "clay"
						})
					}, person.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "min-w-0 text-sm text-muted",
					children: [
						payer ? `Asumió ${payer.name}` : "Nadie lo ha pagado",
						" · ",
						quote.splitMode === "igual" ? `Partes iguales · ${names.length}` : names.map((person) => {
							const share = quote.shares.find((item) => item.personId === person.id);
							return `${person.name.split(" ")[0]} ${formatPercent(share?.percent ?? 0)}`;
						}).join(" · ")
					]
				})]
			}),
			quote.notes ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-pretty text-muted",
				children: quote.notes
			}) : null,
			issue ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-3 flex items-start gap-2 text-sm text-clay-deep",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, { className: "mt-0.5 size-4 shrink-0" }), issue]
			}) : null,
			compact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => onEdit(quote),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-4" }), "Editar"]
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => onEdit(quote),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-4" }), "Editar"]
				}), onDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "danger",
					onClick: () => onDelete(quote),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), "Eliminar"]
				}) : null]
			})
		]
	});
}
var WEEKDAYS = [
	"Lun",
	"Mar",
	"Mié",
	"Jue",
	"Vie",
	"Sáb",
	"Dom"
];
var MONTH_TITLE = [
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
	"diciembre"
];
var MARK = {
	vuelos: "bg-clay",
	hospedaje: "bg-pine",
	cruceros: "bg-pine-deep",
	alimentacion: "bg-clay-deep",
	actividades: "bg-ink",
	movilizacion: "bg-muted",
	alquiler: "bg-clay-deep",
	otros: "bg-ink/40"
};
function toIso(date) {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}
function quoteRange(quote) {
	if (!quote.date) return null;
	const end = quote.dateEnd && quote.dateEnd >= quote.date ? quote.dateEnd : quote.date;
	return {
		start: quote.date,
		end
	};
}
function quotesOnDay(quotes, iso) {
	return quotes.filter((quote) => quoteCoversDay(quote, iso));
}
function quoteCoversDay(quote, iso) {
	if (!quote.date) return false;
	if (quote.category === "vuelos") {
		if (quote.date === iso) return true;
		return quote.flight.flightType === "idayvuelta" && quote.dateEnd === iso;
	}
	const end = quote.dateEnd && quote.dateEnd >= quote.date ? quote.dateEnd : quote.date;
	return quote.date <= iso && iso <= end;
}
function monthCells(year, month) {
	const offset = (new Date(year, month, 1).getDay() + 6) % 7;
	const start = new Date(year, month, 1 - offset);
	return Array.from({ length: 42 }, (_, index) => {
		const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
		return {
			iso: toIso(date),
			inMonth: date.getMonth() === month
		};
	});
}
function anchorIso(trip) {
	if (trip.startDate) return trip.startDate;
	const dated = sortQuotes(trip.quotes).find((quote) => quote.date);
	if (dated?.date) return dated.date;
	return toIso(/* @__PURE__ */ new Date());
}
function dayRole(quote, iso) {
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
function CalendarView({ onEdit }) {
	const { trip } = useMath();
	const anchor = anchorIso(trip);
	const [cursor, setCursor] = (0, import_react.useState)(() => {
		const date = /* @__PURE__ */ new Date(anchor.slice(0, 4) + "-" + anchor.slice(5, 7) + "-01T12:00:00");
		return {
			year: date.getFullYear(),
			month: date.getMonth()
		};
	});
	const [selected, setSelected] = (0, import_react.useState)(anchor);
	const cells = monthCells(cursor.year, cursor.month);
	const monthPrefix = `${cursor.year}-${String(cursor.month + 1).padStart(2, "0")}`;
	const inMonth = cells.filter((cell) => cell.inMonth);
	const selectedInView = selected.startsWith(monthPrefix) ? selected : inMonth[0]?.iso ?? selected;
	const dayQuotes = quotesOnDay(trip.quotes, selectedInView);
	const undated = trip.quotes.filter((quote) => !quote.date);
	const usedCategories = CATEGORIES.filter((category) => trip.quotes.some((quote) => quote.category === category.id && quoteRange(quote)));
	function go(delta) {
		const next = new Date(cursor.year, cursor.month + delta, 1);
		const year = next.getFullYear();
		const month = next.getMonth();
		setCursor({
			year,
			month
		});
		const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
		const firstBusy = monthCells(year, month).find((cell) => cell.inMonth && quotesOnDay(trip.quotes, cell.iso).length > 0);
		setSelected(firstBusy?.iso ?? `${prefix}-01`);
	}
	function jump(iso) {
		if (!iso) return;
		const date = /* @__PURE__ */ new Date(`${iso.slice(0, 7)}-01T12:00:00`);
		setCursor({
			year: date.getFullYear(),
			month: date.getMonth()
		});
		setSelected(iso);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
					className: "font-display text-2xl font-semibold capitalize",
					children: [
						MONTH_TITLE[cursor.month],
						" ",
						cursor.year
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "Cada punto es una cotización. Hotel, crucero y alquiler de auto ocupan todos los días entre el inicio y el fin."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap gap-2",
					children: [
						trip.startDate ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => jump(trip.startDate),
							children: "Ir al viaje"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => go(-1),
							"aria-label": "Mes anterior",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							onClick: () => go(1),
							"aria-label": "Mes siguiente",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-4" })
						})
					]
				})]
			}),
			usedCategories.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-x-4 gap-y-2 text-sm text-muted",
				children: usedCategories.map((category) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `size-2 rounded-full ${MARK[category.id]}` }), category.label]
				}, category.id))
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "overflow-hidden rounded-2xl border border-line bg-card",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7 border-b border-line bg-paper",
					children: WEEKDAYS.map((day) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "px-1 py-2 text-center text-[11px] font-semibold text-muted",
						children: day
					}, day))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-7",
					children: cells.map((cell) => {
						const hits = cell.inMonth ? quotesOnDay(trip.quotes, cell.iso) : [];
						const active = cell.iso === selectedInView;
						const inTrip = cell.inMonth && trip.startDate && cell.iso >= trip.startDate && (!trip.endDate || cell.iso <= trip.endDate);
						const dayNumber = Number(cell.iso.slice(8));
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !cell.inMonth,
							"aria-pressed": active,
							"aria-label": cell.inMonth ? `${formatDay(cell.iso)}${hits.length ? `, ${hits.length} cotizaciones` : ", sin cotizaciones"}` : void 0,
							onClick: () => cell.inMonth && setSelected(cell.iso),
							className: !cell.inMonth ? "min-h-16 border-t border-r border-line/60 bg-paper" : active ? "min-h-16 border-t border-r border-line bg-clay-soft text-left" : inTrip ? "min-h-16 border-t border-r border-line bg-paper text-left hover:bg-paper-deep" : "min-h-16 border-t border-r border-line bg-card text-left hover:bg-paper",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex h-full flex-col px-1.5 py-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cell.inMonth ? "text-sm font-medium tabular-nums" : "text-sm text-transparent",
									children: dayNumber
								}), hits.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-auto flex items-center gap-0.5 pt-1",
									children: [hits.slice(0, 3).map((quote) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `size-1.5 rounded-full ${MARK[quote.category]}` }, quote.id)), hits.length > 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "text-[10px] font-semibold text-muted",
										children: ["+", hits.length - 3]
									}) : null]
								}) : null]
							})
						}, cell.iso);
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl font-semibold",
					children: formatDay(selectedInView)
				}), dayQuotes.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-muted",
					children: "Nada anotado este día."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-2",
					children: dayQuotes.map((quote) => {
						const Icon = ICONS[quote.category];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onEdit(quote),
							className: "flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left hover:border-clay",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "grid size-10 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 flex-1",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "block text-xs font-semibold text-muted",
											children: [
												categoryLabel(quote.category),
												" · ",
												dayRole(quote, selectedInView)
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block truncate font-semibold",
											children: quoteTitle(quote)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "block text-sm text-muted",
											children: quote.date === (quote.dateEnd || quote.date) ? formatDayShort(quote.date) : `${formatDayShort(quote.date)} – ${formatDayShort(quote.dateEnd)}`
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "shrink-0 text-sm font-semibold tabular-nums",
									children: formatMoney(quote.amount, trip.currency)
								})
							]
						}) }, quote.id);
					})
				})]
			}),
			undated.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl font-semibold",
					children: "Sin fecha"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted",
					children: "No entran al mes hasta que les pongas un día."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-2",
					children: undated.map((quote) => {
						const Icon = ICONS[quote.category];
						return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onEdit(quote),
							className: "flex w-full items-center gap-3 rounded-2xl border border-line bg-card px-3 py-3 text-left hover:border-clay",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-10 shrink-0 place-items-center rounded-xl bg-clay-soft text-clay-deep",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs font-semibold text-muted",
									children: categoryLabel(quote.category)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block truncate font-semibold",
									children: quoteTitle(quote)
								})]
							})]
						}) }, quote.id);
					})
				})]
			}) : null
		]
	});
}
function PeopleView({ onCreate, onEdit, onDelete }) {
	const { trip, math } = useMath();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl font-semibold",
				children: "Personas"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-pretty text-muted",
				children: "Cada quien puede ir a todo el viaje, solo a una categoría o a un tramo de fechas."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "primary",
				onClick: onCreate,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), "Agregar persona"]
			})]
		}), trip.people.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
			title: "Nadie en el viaje todavía",
			body: "Agrega a quienes viajan. El nombre es obligatorio; correo y teléfono no."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-3",
			children: trip.people.map((person, index) => {
				const row = math.people[person.id];
				const contact = [person.email, person.phone].filter(Boolean).join(" · ");
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-line bg-card p-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
								name: person.name,
								tone: index % 2 ? "pine" : "clay"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-xl font-semibold",
										children: person.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-muted",
										children: scopeLabel(person.scope)
									}),
									contact ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm text-muted",
										children: contact
									}) : null
								]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-sm",
							children: [
								"Le corresponden",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-semibold tabular-nums",
									children: formatCents(row?.assignedCents ?? 0, trip.currency)
								}),
								row && row.pendingCents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-muted",
									children: [
										" ",
										"· ",
										formatCents(row.pendingCents, trip.currency),
										" todavía sin quien pague"
									]
								}) : null
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => onEdit(person),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "size-4" }), "Editar"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "danger",
								onClick: () => onDelete(person),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), "Eliminar"]
							})]
						})
					]
				}, person.id);
			})
		})]
	});
}
function BalancesView({ onMarkPaid, onUndo }) {
	const { trip, math } = useMath();
	const name = (id) => trip.people.find((person) => person.id === id)?.name ?? "Alguien";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid gap-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl font-semibold",
				children: "Saldos"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-2xl text-sm text-pretty text-muted",
				children: "A cada persona le corresponde su parte de las cotizaciones. El saldo compara eso con lo que ya pagó de su bolsillo. Si el saldo es positivo, el grupo le debe. Si es negativo, debe. Las cotizaciones que nadie ha pagado aparecen como pendientes y no generan deuda hasta que marques quién las asumió."
			})] }),
			math.unassignedCents > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Callout, {
				tone: "clay",
				children: [
					"Hay ",
					formatCents(math.unassignedCents, trip.currency),
					" sin repartir porque faltan personas o los porcentajes no suman 100%."
				]
			}) : null,
			trip.people.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Empty, {
				title: "Sin personas no hay saldos",
				body: "Agrega a quienes viajan para ver cuánto le toca a cada una."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "grid gap-3",
				children: trip.people.map((person, index) => {
					const row = math.people[person.id];
					const balance = row?.balanceCents ?? 0;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-line bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Avatar, {
								name: person.name,
								tone: index % 2 ? "pine" : "clay"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-semibold",
								children: person.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted",
								children: scopeLabel(person.scope)
							})] })]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
							className: "mt-3 grid grid-cols-2 gap-3 text-sm",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyItem, {
									label: "Le corresponde",
									value: formatCents(row?.assignedCents ?? 0, trip.currency)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyItem, {
									label: "Ha pagado",
									value: formatCents(row?.paidCents ?? 0, trip.currency)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyItem, {
									label: "Pendiente de asumir",
									value: formatCents(row?.pendingCents ?? 0, trip.currency)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MoneyItem, {
									label: "Saldo",
									value: balance > 0 ? `Le deben ${formatCents(balance, trip.currency)}` : balance < 0 ? `Debe ${formatCents(-balance, trip.currency)}` : "En cero",
									tone: balance > 0 ? "pine" : balance < 0 ? "clay" : "muted"
								})
							]
						})]
					}, person.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl font-semibold",
					children: "Para quedar a mano"
				}), math.transfers.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Callout, {
					tone: "pine",
					children: trip.quotes.length === 0 ? "Cuando haya cotizaciones pagadas, aquí verás quién le paga a quién." : "No hay deudas entre personas. Si falta dinero por asumir, márcalo en la cotización."
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-3",
					children: math.transfers.map((transfer) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-col gap-3 rounded-2xl border border-line bg-card p-4 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "font-medium",
								children: [
									name(transfer.fromId),
									" le paga a ",
									name(transfer.toId)
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "font-display text-2xl font-semibold tabular-nums",
								children: formatCents(transfer.cents, trip.currency)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "pine",
							onClick: () => onMarkPaid(transfer.fromId, transfer.toId, transfer.cents / 100),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }), "Marcar como realizado"]
						})]
					}, `${transfer.fromId}-${transfer.toId}-${transfer.cents}`))
				})]
			}),
			trip.payments.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "grid gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-xl font-semibold",
					children: "Pagos ya realizados"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-2",
					children: [...trip.payments].reverse().map((payment) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex flex-col gap-2 rounded-2xl border border-line bg-card px-4 py-3 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "min-w-0 flex-1 text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "font-medium",
								children: [
									name(payment.fromId),
									" → ",
									name(payment.toId)
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-muted",
								children: [
									" ",
									"· ",
									formatMoney(payment.amount, trip.currency),
									" · ",
									formatDay(payment.createdAt.slice(0, 10))
								]
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							onClick: () => onUndo(payment.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Undo2, { className: "size-4" }), "Deshacer"]
						})]
					}, payment.id))
				})]
			}) : null
		]
	});
}
function MoneyItem({ label, value, tone = "ink" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
		className: "text-muted",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
		className: `font-semibold tabular-nums ${tone === "pine" ? "text-pine" : tone === "clay" ? "text-clay-deep" : tone === "muted" ? "text-muted" : "text-ink"}`,
		children: value
	})] });
}
function Empty({ title, body }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-dashed border-line bg-card px-4 py-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "font-display text-xl font-semibold",
			children: title
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 max-w-md text-sm text-pretty text-muted",
			children: body
		})]
	});
}
function TripApp() {
	const trip = useTripStore();
	const [view, setView] = (0, import_react.useState)("tablero");
	const [filters, setFilters] = (0, import_react.useState)(EMPTY_FILTERS);
	const [personOpen, setPersonOpen] = (0, import_react.useState)(false);
	const [editingPerson, setEditingPerson] = (0, import_react.useState)(null);
	const [quoteOpen, setQuoteOpen] = (0, import_react.useState)(false);
	const [editingQuote, setEditingQuote] = (0, import_react.useState)(null);
	const [tripOpen, setTripOpen] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)(null);
	const [hideExample, setHideExample] = (0, import_react.useState)(false);
	const [confirm, setConfirm] = (0, import_react.useState)(null);
	const [importError, setImportError] = (0, import_react.useState)(null);
	const fileRef = (0, import_react.useRef)(null);
	function notify(message) {
		setNotice(message);
		window.setTimeout(() => {
			setNotice((current) => current === message ? null : current);
		}, 2800);
	}
	function openPerson(person) {
		setEditingPerson(person);
		setPersonOpen(true);
	}
	function openQuote(quote) {
		if (!quote && trip.people.length === 0) {
			setView("personas");
			openPerson(null);
			notify("Primero agrega a quien viaja.");
			return;
		}
		setEditingQuote(quote);
		setQuoteOpen(true);
	}
	function openCategory(id) {
		setFilters({
			...EMPTY_FILTERS,
			category: id
		});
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
	function onImportFile(event) {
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
					}
				});
			} catch (error) {
				setImportError(error instanceof TripCsvError || error instanceof Error ? error.message : "No se pudo leer el archivo.");
			}
		};
		reader.readAsText(file);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh bg-paper text-ink",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "no-print",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "fixed inset-y-0 left-0 z-30 hidden w-56 flex-col border-r border-line bg-card md:flex",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "px-5 pt-6 pb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "eyebrow text-clay",
									children: "Travesía"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 font-display text-2xl font-semibold",
									children: "El viaje"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								className: "grid gap-1 px-3",
								"aria-label": "Secciones",
								children: NAV.map((item) => {
									const Icon = item.icon;
									const active = view === item.id;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										type: "button",
										onClick: () => setView(item.id),
										className: active ? "flex min-h-11 items-center gap-3 rounded-xl bg-clay-soft px-3 text-sm font-semibold text-clay-deep" : "flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-ink hover:bg-paper",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" }), item.label]
									}, item.id);
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-auto px-5 py-5 text-sm text-pretty text-muted",
								children: "Los viajes de tu cuenta se ven en cualquier dispositivo. El CSV sigue sirviendo para compartir una copia."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "md:pl-56",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
							className: "border-b border-line px-4 py-5 md:px-8",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-auto flex max-w-5xl flex-col gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-wrap items-start justify-between gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "min-w-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "eyebrow text-clay md:hidden",
												children: "Travesía"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
												className: "font-display text-4xl font-semibold",
												children: trip.name
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-1 text-muted",
												children: [trip.destination || "Destino por definir", formatRange(trip.startDate, trip.endDate)].join(" · ")
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm text-muted",
												children: ["Montos en ", trip.currency]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudLine, {})
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AccountBar, { onNotify: notify }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												onClick: () => setTripOpen(true),
												children: "Editar viaje"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												onClick: () => fileRef.current?.click(),
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }), "Importar"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												onClick: downloadCsv,
												title: "Descarga un CSV que otra persona puede importar",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), "CSV"]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												ref: fileRef,
												type: "file",
												accept: ".csv,text/csv",
												className: "hidden",
												onChange: onImportFile
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												onClick: () => window.print(),
												title: "Abre la impresión para guardarlo como PDF",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Printer, { className: "size-4" }), "PDF"]
											})
										]
									})]
								}), trip.example && !hideExample ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Callout, { children: ["Este es un viaje de ejemplo para ver el reparto. Puedes editarlo, o empezar el tuyo desde cero.", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-3 flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "primary",
										onClick: () => {
											trip.startFresh();
											setFilters(EMPTY_FILTERS);
											setView("tablero");
											setTripOpen(true);
										},
										children: "Empezar el mío"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										onClick: () => setHideExample(true),
										children: "Seguir con el ejemplo"
									})]
								})] }) : null]
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
							className: "mx-auto max-w-5xl px-4 py-6 pb-28 md:px-8 md:pb-16",
							children: [
								view === "tablero" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DashboardView, {
									onCategory: openCategory,
									onOpenQuotes: () => setView("cotizaciones"),
									onEdit: openQuote
								}) : null,
								view === "calendario" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarView, { onEdit: openQuote }) : null,
								view === "cotizaciones" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuotesView, {
									filters,
									onFilters: setFilters,
									onCreate: () => openQuote(null),
									onEdit: openQuote,
									onDelete: (quote) => setConfirm({
										title: "Eliminar cotización",
										body: `Se quitará “${quoteTitle(quote)}” del viaje. No se puede deshacer.`,
										confirmLabel: "Eliminar",
										onYes: () => {
											trip.removeQuote(quote.id);
											notify("Cotización eliminada.");
										}
									})
								}) : null,
								view === "personas" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PeopleView, {
									onCreate: () => openPerson(null),
									onEdit: openPerson,
									onDelete: (person) => setConfirm({
										title: "Eliminar persona",
										body: `${person.name} saldrá del viaje, de las cotizaciones y de los pagos registrados.`,
										confirmLabel: "Eliminar",
										onYes: () => {
											trip.removePerson(person.id);
											if (filters.personId === person.id) setFilters({
												...filters,
												personId: "todas"
											});
											notify("Persona eliminada.");
										}
									})
								}) : null,
								view === "saldos" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BalancesView, {
									onMarkPaid: (fromId, toId, amount) => {
										trip.markTransferPaid(fromId, toId, amount);
										notify("Pago marcado como realizado.");
									},
									onUndo: (id) => {
										trip.removePayment(id);
										notify("Pago deshecho.");
									}
								}) : null,
								!trip.example ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-10 flex flex-wrap gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										onClick: () => setConfirm({
											title: "Empezar de cero",
											body: "Se borrarán las personas, cotizaciones y pagos de este navegador.",
											confirmLabel: "Borrar viaje",
											onYes: () => {
												trip.startFresh();
												setFilters(EMPTY_FILTERS);
												setView("tablero");
												setTripOpen(true);
											}
										}),
										children: "Vaciar viaje"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "ghost",
										onClick: () => setConfirm({
											title: "Restaurar el ejemplo",
											body: "Se reemplaza el viaje actual por Quito con amigos.",
											confirmLabel: "Restaurar",
											onYes: () => {
												trip.restoreExample();
												setHideExample(false);
												setFilters(EMPTY_FILTERS);
												notify("Ejemplo restaurado.");
											}
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "size-4" }), "Ver el ejemplo"]
									})]
								}) : null
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-line bg-card md:hidden",
						"aria-label": "Secciones",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid grid-cols-5",
							children: NAV.map((item) => {
								const Icon = item.icon;
								const active = view === item.id;
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setView(item.id),
									className: active ? "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-semibold text-clay-deep" : "flex min-h-16 w-full flex-col items-center justify-center gap-1 px-0.5 text-center text-[11px] leading-tight font-medium text-muted",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-5" }), item.label]
								}) }, item.id);
							})
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PrintReport, {}),
			notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: "status",
				className: "no-print fixed top-4 left-1/2 z-50 -translate-x-1/2 rounded-full border border-line bg-card px-4 py-2 text-sm shadow-lift",
				children: notice
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PersonDialog, {
				open: personOpen,
				person: editingPerson,
				onClose: () => setPersonOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuoteDialog, {
				open: quoteOpen,
				quote: editingQuote,
				onClose: () => setQuoteOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripDialog, {
				open: tripOpen,
				onClose: () => setTripOpen(false)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				open: Boolean(confirm),
				onClose: () => setConfirm(null),
				title: confirm?.title ?? "",
				description: confirm?.body,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2 px-4 py-4 sm:px-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "primary",
						className: "flex-1",
						onClick: () => {
							confirm?.onYes();
							setConfirm(null);
						},
						children: confirm?.confirmLabel
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						onClick: () => setConfirm(null),
						children: "Cancelar"
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
				open: Boolean(importError),
				onClose: () => setImportError(null),
				title: "No se pudo importar",
				description: importError ?? "",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-4 py-4 sm:px-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "primary",
						onClick: () => setImportError(null),
						children: "Entendido"
					})
				})
			})
		]
	});
}
function TripDialog({ open, onClose }) {
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripForm, { onClose });
}
function TripForm({ onClose }) {
	const trip = useTripStore();
	const [name, setName] = (0, import_react.useState)(trip.name);
	const [destination, setDestination] = (0, import_react.useState)(trip.destination);
	const [startDate, setStartDate] = (0, import_react.useState)(trip.startDate);
	const [endDate, setEndDate] = (0, import_react.useState)(trip.endDate);
	const [currency, setCurrency] = (0, import_react.useState)(trip.currency);
	const [error, setError] = (0, import_react.useState)("");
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
			currency
		});
		onClose();
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Modal, {
		open: true,
		onClose,
		title: "Datos del viaje",
		description: "El nombre es obligatorio. Cambiar la moneda solo cambia cómo se muestran los montos: no los convierte.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			className: "grid gap-4 px-4 py-4 sm:px-6",
			onSubmit: (event) => {
				event.preventDefault();
				save();
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Nombre",
					required: true,
					error: error && !name.trim() ? error : void 0,
					htmlFor: "trip-name",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "trip-name",
						value: name,
						onChange: (event) => setName(event.target.value)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Destino",
					htmlFor: "trip-destination",
					hint: "Opcional.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
						id: "trip-destination",
						value: destination,
						onChange: (event) => setDestination(event.target.value)
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Salida",
						htmlFor: "trip-start",
						hint: "Opcional.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "trip-start",
							type: "date",
							value: startDate,
							onChange: (event) => setStartDate(event.target.value)
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Regreso",
						htmlFor: "trip-end",
						hint: "Opcional.",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
							id: "trip-end",
							type: "date",
							value: endDate,
							onChange: (event) => setEndDate(event.target.value)
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
					label: "Moneda",
					htmlFor: "trip-currency",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectInput, {
						id: "trip-currency",
						value: currency,
						onChange: (event) => setCurrency(event.target.value),
						children: CURRENCIES.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: item.code,
							children: item.label
						}, item.code))
					})
				}),
				error && name.trim() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-clay-deep",
					children: error
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						variant: "primary",
						className: "flex-1",
						children: "Guardar viaje"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: onClose,
						children: "Cancelar"
					})]
				})
			]
		})
	});
}
function Home() {
	(0, import_react.useEffect)(() => {
		useTripStore.persist.rehydrate();
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TripApp, {});
}
//#endregion
export { Home as component };
