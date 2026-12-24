import {
  CATEGORIES,
  MEALS,
  nightsBetween,
  personCovers,
  type CategoryId,
  type FlightType,
  type MealId,
  type Person,
  type Quote,
  type Scope,
  type SplitMode,
} from "@/lib/trip-model";

export type FieldErrors = Record<string, string>;

export interface PersonDraft {
  name: string;
  email: string;
  phone: string;
  scopeType: Scope["type"];
  category: CategoryId;
  from: string;
  to: string;
  label: string;
}

export interface QuoteDraft {
  category: CategoryId;
  amount: string;
  payerId: string;
  splitMode: SplitMode;
  selected: string[];
  percents: Record<string, string>;
  notes: string;
  date: string;
  dateEnd: string;
  departureAirport: string;
  arrivalAirport: string;
  departureTime: string;
  arrivalTime: string;
  flightNumber: string;
  flightType: FlightType;
  flightReturnTime: string;
  hotelName: string;
  city: string;
  address: string;
  website: string;
  pricePerNight: string;
  parking: boolean;
  breakfast: boolean;
  kitchen: boolean;
  restaurantName: string;
  cuisine: string;
  link: string;
  priceTier: "" | "$" | "$$" | "$$$";
  meals: MealId[];
  name: string;
  description: string;
  location: string;
  cruiseLine: string;
  destinations: string[];
  destinationDraft: string;
  cruiseDays: string;
  port: string;
  carCompany: string;
  carType: string;
  pickupTime: string;
  returnTime: string;
  carInsurance: boolean;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emptyPersonDraft(): PersonDraft {
  return {
    name: "",
    email: "",
    phone: "",
    scopeType: "todo",
    category: "vuelos",
    from: "",
    to: "",
    label: "",
  };
}

export function personToDraft(person: Person): PersonDraft {
  return {
    name: person.name,
    email: person.email,
    phone: person.phone,
    scopeType: person.scope.type,
    category: person.scope.type === "categoria" ? person.scope.category : "vuelos",
    from: person.scope.type === "tramo" ? person.scope.from : "",
    to: person.scope.type === "tramo" ? person.scope.to : "",
    label: person.scope.type === "tramo" ? person.scope.label : "",
  };
}

export function validatePerson(draft: PersonDraft): FieldErrors {
  const errors: FieldErrors = {};
  if (!draft.name.trim()) errors.name = "Escribe el nombre de la persona.";
  else if (draft.name.trim().length > 80) errors.name = "El nombre es demasiado largo.";

  const email = draft.email.trim();
  if (email && !EMAIL.test(email)) errors.email = "El correo no parece válido. Revisa que tenga @ y un dominio.";

  const phone = draft.phone.trim();
  const digits = phone.replace(/\D/g, "");
  if (phone && digits.length < 7) {
    errors.phone = "El teléfono parece incompleto. Incluye al menos 7 dígitos, o déjalo vacío.";
  }

  if (draft.scopeType === "tramo") {
    if (!draft.from || !draft.to) {
      errors.tramo = "Indica desde qué día y hasta qué día participa.";
    } else if (draft.to < draft.from) {
      errors.tramo = "La fecha final del tramo no puede ser anterior a la inicial.";
    }
  }

  return errors;
}

export function draftToPerson(draft: PersonDraft, id: string): Person {
  let scope: Scope = { type: "todo" };
  if (draft.scopeType === "categoria") scope = { type: "categoria", category: draft.category };
  if (draft.scopeType === "tramo") {
    scope = { type: "tramo", from: draft.from, to: draft.to, label: draft.label.trim() };
  }
  return {
    id,
    name: draft.name.trim(),
    email: draft.email.trim(),
    phone: draft.phone.trim(),
    scope,
  };
}

export function emptyQuoteDraft(people: Person[], category: CategoryId = "vuelos"): QuoteDraft {
  const draft: QuoteDraft = {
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
    carInsurance: false,
  };
  return applySuggestedPeople(draft, people);
}

export function quoteToDraft(quote: Quote): QuoteDraft {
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

export function suggestedPersonIds(draft: Pick<QuoteDraft, "category" | "date" | "dateEnd">, people: Person[]) {
  return people
    .filter((person) => personCovers(person, draft))
    .map((person) => person.id);
}

export function equalPercentMap(ids: string[]): Record<string, string> {
  if (ids.length === 0) return {};
  const each = Math.floor(10000 / ids.length);
  const extra = 10000 - each * ids.length;
  const map: Record<string, string> = {};
  ids.forEach((id, index) => {
    map[id] = trimNumber((each + (index < extra ? 1 : 0)) / 100);
  });
  return map;
}

function trimNumber(value: number): string {
  return String(Math.round(value * 100) / 100);
}

export function applySuggestedPeople(draft: QuoteDraft, people: Person[]): QuoteDraft {
  const selected = suggestedPersonIds(draft, people);
  return { ...draft, selected, percents: { ...draft.percents, ...equalPercentMap(selected) } };
}

export function parseAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(/[$\s]/g, "").replace(",", ".");
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value > 1_000_000_000) return null;
  return Math.round(value * 100) / 100;
}

export function parseDays(raw: string): number | null {
  const cleaned = raw.trim();
  if (!/^\d+$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isInteger(value) || value < 1 || value > 366) return null;
  return value;
}

function cruiseDestinations(draft: QuoteDraft): string[] {
  const names = draft.destinations.map((item) => item.trim()).filter(Boolean);
  const pending = draft.destinationDraft.trim();
  if (pending && !names.some((item) => item.toLowerCase() === pending.toLowerCase())) names.push(pending);
  return names;
}

export function parsePercent(raw: string): number | null {
  const cleaned = raw.trim().replace("%", "").replace(",", ".");
  if (!cleaned) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const value = Number(cleaned);
  if (!Number.isFinite(value) || value < 0 || value > 100) return null;
  return Math.round(value * 100) / 100;
}

const AMOUNT_HINT = "Escribe un número, por ejemplo 85 o 85.50. Sin símbolos ni separador de miles.";

export function validateQuote(draft: QuoteDraft): FieldErrors {
  const errors: FieldErrors = {};

  if (draft.category === "vuelos") {
    if (!draft.date) errors.date = draft.flightType === "idayvuelta" ? "Indica la fecha de ida." : "Indica la fecha del vuelo.";
    if (!draft.departureAirport.trim()) errors.departureAirport = "Indica el aeropuerto de salida.";
    if (!draft.arrivalAirport.trim()) errors.arrivalAirport = "Indica el aeropuerto de llegada.";
    if (!draft.departureTime) {
      errors.departureTime = draft.flightType === "idayvuelta" ? "Indica la hora de ida." : "Indica la hora del vuelo.";
    }
    if (!draft.flightNumber.trim()) errors.flightNumber = "Indica el número de vuelo.";
    if (draft.flightType === "idayvuelta") {
      if (!draft.dateEnd) errors.dateEnd = "Indica la fecha de vuelta.";
      if (!draft.flightReturnTime) errors.flightReturnTime = "Indica la hora de vuelta.";
      if (draft.date && draft.dateEnd && draft.departureTime && draft.flightReturnTime) {
        const start = `${draft.date}T${draft.departureTime}`;
        const end = `${draft.dateEnd}T${draft.flightReturnTime}`;
        if (end <= start) errors.dateEnd = "La vuelta tiene que ser después de la ida.";
      }
    }
    const amount = parseAmount(draft.amount);
    if (amount == null) errors.amount = `Indica el precio del vuelo. ${AMOUNT_HINT}`;
  } else if (draft.category === "hospedaje") {
    if (!draft.hotelName.trim()) errors.hotelName = "Indica el nombre del hotel o alojamiento.";
    if (!draft.city.trim()) errors.city = "Indica la ciudad.";
    if (!draft.date || !draft.dateEnd) {
      errors.date = "Indica la entrada y la salida para calcular las noches.";
    } else if (nightsBetween(draft.date, draft.dateEnd)! <= 0) {
      errors.date = "La salida tiene que ser al menos un día después de la entrada.";
    }
    const nightly = parseAmount(draft.pricePerNight);
    if (nightly == null) errors.pricePerNight = `Indica el precio por noche. ${AMOUNT_HINT}`;
  } else if (draft.category === "alimentacion") {
    if (!draft.restaurantName.trim()) errors.restaurantName = "Indica el nombre del restaurante o lugar.";
    if (!draft.cuisine.trim()) errors.cuisine = "Indica el tipo de comida, por ejemplo oaxaqueña o vegetariana.";
    if (!draft.city.trim()) errors.city = "Indica la ciudad.";
    if (!draft.priceTier) errors.priceTier = "Elige un rango: $, $$ o $$$.";
    if (draft.meals.length === 0) errors.meals = "Elige al menos un momento: desayuno, almuerzo, cena o postre.";
    const amount = parseAmount(draft.amount);
    if (amount == null) {
      errors.amount = `Indica el monto estimado del grupo para poder repartirlo. El rango $, $$ o $$$ es solo una referencia. ${AMOUNT_HINT}`;
    }
  } else if (draft.category === "cruceros") {
    if (!draft.cruiseLine.trim()) errors.cruiseLine = "Indica la empresa naviera.";
    if (cruiseDestinations(draft).length === 0) {
      errors.destinations = "Agrega al menos un destino. Puedes sumar varios.";
    }
    if (parseDays(draft.cruiseDays) == null) {
      errors.cruiseDays = "Indica la duración en días enteros, por ejemplo 7.";
    }
    if (!draft.date || !draft.dateEnd) {
      errors.date = "Indica la fecha de salida y la de regreso.";
    } else if (draft.dateEnd < draft.date) {
      errors.date = "El regreso no puede ser anterior a la salida.";
    }
    if (!draft.port.trim()) errors.port = "Indica el puerto de salida.";
    const amount = parseAmount(draft.amount);
    if (amount == null) errors.amount = `Indica el precio del crucero. ${AMOUNT_HINT}`;
  } else if (draft.category === "alquiler") {
    if (!draft.carCompany.trim()) errors.carCompany = "Indica la compañía de alquiler.";
    if (!draft.date) errors.date = "Indica la fecha de recogida.";
    if (!draft.pickupTime) errors.pickupTime = "Indica la hora de recogida.";
    if (!draft.dateEnd) errors.dateEnd = "Indica la fecha de devolución.";
    if (!draft.returnTime) errors.returnTime = "Indica la hora de devolución.";
    if (draft.date && draft.dateEnd && draft.pickupTime && draft.returnTime) {
      const start = `${draft.date}T${draft.pickupTime}`;
      const end = `${draft.dateEnd}T${draft.returnTime}`;
      if (end <= start) errors.dateEnd = "La devolución tiene que ser después de la recogida.";
    }
    const amount = parseAmount(draft.amount);
    if (amount == null) errors.amount = `Indica el valor del alquiler. ${AMOUNT_HINT}`;
  } else {
    if (!draft.name.trim()) errors.name = "Indica el nombre. Es obligatorio para identificar la cotización.";
    const amount = parseAmount(draft.amount);
    if (amount == null) errors.amount = `Indica el precio. Si todavía no lo sabes, escribe 0. ${AMOUNT_HINT}`;
  }

  if (draft.selected.length === 0) {
    errors.shares = "Elige al menos una persona para compartir esta cotización.";
  } else if (draft.splitMode === "porcentaje") {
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
    if (bad) {
      errors.shares = "Cada porcentaje debe ser un número entre 0 y 100, por ejemplo 25 o 33.33.";
    } else if (Math.abs(sum - 100) > 0.05) {
      const shown = Math.round(sum * 100) / 100;
      errors.shares = `Los porcentajes suman ${shown}%. Tienen que sumar exactamente 100%.`;
    }
  }

  return errors;
}

export function draftToQuote(draft: QuoteDraft, id: string): Quote {
  const selected = draft.selected;
  const percents =
    draft.splitMode === "igual"
      ? equalPercentMap(selected)
      : Object.fromEntries(selected.map((personId) => [personId, parsePercent(draft.percents[personId] ?? "") ?? 0]));

  const shares = selected.map((personId) => ({
    personId,
    percent: Number(percents[personId] ?? 0),
  }));

  const common = {
    id,
    payerId: draft.payerId || null,
    splitMode: draft.splitMode,
    shares,
    notes: draft.notes.trim(),
    date: draft.date,
    dateEnd:
      draft.category === "hospedaje" ||
      draft.category === "cruceros" ||
      draft.category === "alquiler" ||
      (draft.category === "vuelos" && draft.flightType === "idayvuelta")
        ? draft.dateEnd
        : "",
  };

  if (draft.category === "vuelos") {
    return {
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
        flightType: draft.flightType,
      },
    };
  }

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
        kitchen: draft.kitchen,
      },
    };
  }

  if (draft.category === "alimentacion") {
    return {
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
        meals: MEALS.map((meal) => meal.id).filter((meal) => draft.meals.includes(meal)),
      },
    };
  }

  if (draft.category === "cruceros") {
    return {
      ...common,
      category: "cruceros",
      amount: parseAmount(draft.amount) ?? 0,
      cruise: {
        line: draft.cruiseLine.trim(),
        destinations: cruiseDestinations(draft),
        days: parseDays(draft.cruiseDays) ?? 0,
        port: draft.port.trim(),
      },
    };
  }

  if (draft.category === "alquiler") {
    return {
      ...common,
      category: "alquiler",
      amount: parseAmount(draft.amount) ?? 0,
      car: {
        company: draft.carCompany.trim(),
        carType: draft.carType.trim(),
        pickupTime: draft.pickupTime,
        returnTime: draft.returnTime,
        insurance: draft.carInsurance,
      },
    };
  }

  return {
    ...common,
    category: draft.category,
    amount: parseAmount(draft.amount) ?? 0,
    basic: {
      name: draft.name.trim(),
      description: draft.description.trim(),
      location: draft.location.trim(),
    },
  };
}

export function lodgingTotal(draft: QuoteDraft): number | null {
  const nightly = parseAmount(draft.pricePerNight);
  const nights = nightsBetween(draft.date, draft.dateEnd);
  if (nightly == null || nights == null || nights <= 0) return null;
  return Math.round(nightly * nights * 100) / 100;
}

export function isKnownCategory(value: string): value is CategoryId {
  return CATEGORIES.some((category) => category.id === value);
}
