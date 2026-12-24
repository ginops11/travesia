import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  blankTrip,
  exampleTrip,
  looksLikeTrip,
  normalizeTrip,
  uid,
  type Payment,
  type Person,
  type Quote,
  type TripData,
} from "@/lib/trip-model";

interface TripStore extends TripData {
  cloudId: string | null;
  revision: number;
  savedRevision: number;
  updateTrip: (patch: Partial<Pick<TripData, "name" | "destination" | "startDate" | "endDate" | "currency">>) => void;
  addPerson: (person: Person) => void;
  updatePerson: (person: Person) => void;
  removePerson: (id: string) => void;
  addQuote: (quote: Quote) => void;
  updateQuote: (quote: Quote) => void;
  removeQuote: (id: string) => void;
  markTransferPaid: (fromId: string, toId: string, amount: number) => void;
  removePayment: (id: string) => void;
  startFresh: () => void;
  restoreExample: () => void;
  loadTrip: (trip: TripData) => void;
  openCloudTrip: (id: string, trip: TripData) => void;
  markSaved: (id: string, revision: number) => void;
}

function edited(state: { revision: number }, patch: Partial<TripData>) {
  return { ...patch, example: false as const, revision: state.revision + 1 };
}

const cloudReset = { cloudId: null as string | null, revision: 0, savedRevision: 0 };

export const useTripStore = create<TripStore>()(
  persist(
    (set) => ({
      ...exampleTrip(),
      ...cloudReset,
      updateTrip: (patch) => set((state) => edited(state, patch)),
      addPerson: (person) =>
        set((state) => edited(state, { people: [...state.people, person] })),
      updatePerson: (person) =>
        set((state) =>
          edited(state, {
            people: state.people.map((item) => (item.id === person.id ? person : item)),
          }),
        ),
      removePerson: (id) =>
        set((state) =>
          edited(state, {
            people: state.people.filter((person) => person.id !== id),
            quotes: state.quotes.map((quote) => ({
              ...quote,
              payerId: quote.payerId === id ? null : quote.payerId,
              shares: quote.shares.filter((share) => share.personId !== id),
            })),
            payments: state.payments.filter((payment) => payment.fromId !== id && payment.toId !== id),
          }),
        ),
      addQuote: (quote) => set((state) => edited(state, { quotes: [...state.quotes, quote] })),
      updateQuote: (quote) =>
        set((state) =>
          edited(state, {
            quotes: state.quotes.map((item) => (item.id === quote.id ? quote : item)),
          }),
        ),
      removeQuote: (id) =>
        set((state) => edited(state, { quotes: state.quotes.filter((quote) => quote.id !== id) })),
      markTransferPaid: (fromId, toId, amount) =>
        set((state) => {
          const payment: Payment = {
            id: uid(),
            fromId,
            toId,
            amount,
            note: "Marcado como realizado",
            createdAt: new Date().toISOString(),
          };
          return edited(state, { payments: [...state.payments, payment] });
        }),
      removePayment: (id) =>
        set((state) => edited(state, { payments: state.payments.filter((payment) => payment.id !== id) })),
      startFresh: () => set({ ...blankTrip(), ...cloudReset }),
      restoreExample: () => set({ ...exampleTrip(), ...cloudReset }),
      loadTrip: (trip) =>
        set({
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
          savedRevision: 0,
        }),
      openCloudTrip: (id, trip) =>
        set({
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
          savedRevision: 1,
        }),
      markSaved: (id, revision) =>
        set((state) => ({
          cloudId: id,
          example: false,
          savedRevision: state.revision === revision ? revision : state.savedRevision,
        })),
    }),
    {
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
        savedRevision: state.savedRevision,
      }),
      merge: (persisted, current) => {
        if (!looksLikeTrip(persisted)) return current;
        if (persisted.example) return current;
        const extra = persisted as { cloudId?: unknown; revision?: unknown; savedRevision?: unknown };
        return {
          ...current,
          ...normalizeTrip(persisted),
          cloudId: typeof extra.cloudId === "string" ? extra.cloudId : null,
          revision: typeof extra.revision === "number" ? extra.revision : 1,
          savedRevision: typeof extra.savedRevision === "number" ? extra.savedRevision : 0,
        };
      },
    },
  ),
);
