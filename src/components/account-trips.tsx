import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { deleteCloudTrip, fetchCloudTrip, listCloudTrips, saveCloudTrip, type TripSummary } from "@/lib/trips.functions";
import { formatRange, uid } from "@/lib/trip-model";
import { useTripStore } from "@/lib/trip-store";
import { Button, Modal } from "@/components/ui";

export async function saveCurrentTrip(): Promise<void> {
  const state = useTripStore.getState();
  if (!state.name.trim()) throw new Error("Ponle un nombre al viaje antes de guardarlo.");
  const id = state.cloudId ?? uid();
  const revision = state.revision;
  await saveCloudTrip({
    data: {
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
        payments: state.payments,
      },
    },
  });
  useTripStore.getState().markSaved(id, revision);
}

export function AccountBar({ onNotify }: { onNotify: (message: string) => void }) {
  const { user, isPending } = useCurrentUserState();
  const cloudId = useTripStore((state) => state.cloudId);
  const revision = useTripStore((state) => state.revision);
  const savedRevision = useTripStore((state) => state.savedRevision);
  const example = useTripStore((state) => state.example);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isPending || !user || !cloudId || example || revision === savedRevision) return;
    const timer = window.setTimeout(() => {
      setSaving(true);
      void saveCurrentTrip()
        .then(() => setError(null))
        .catch((cause: unknown) => setError(cause instanceof Error ? cause.message : "No se pudo guardar."))
        .finally(() => setSaving(false));
    }, 900);
    return () => window.clearTimeout(timer);
  }, [user?.id, cloudId, revision, savedRevision, example, isPending]);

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

  if (isPending) {
    return <div className="h-11 w-28 animate-pulse rounded-full bg-paper-deep" aria-hidden />;
  }

  if (!user) {
    return (
      <Link
        to="/login"
        className="inline-flex min-h-11 items-center justify-center rounded-full bg-clay px-4 text-sm font-semibold text-on-clay"
      >
        Entrar
      </Link>
    );
  }

  const dirty = revision !== savedRevision;
  return (
    <div className="flex flex-wrap items-center gap-2">
      <UserButton />
      {!cloudId ? (
        <Button variant="primary" onClick={() => void saveNow()} disabled={saving}>
          {saving ? "Guardando…" : "Guardar en mi cuenta"}
        </Button>
      ) : null}
      <Button onClick={() => setOpen(true)}>Mis viajes</Button>
      <TripsDialog
        open={open}
        onClose={() => setOpen(false)}
        onNotify={onNotify}
        saving={saving}
        dirty={dirty}
        error={error}
        onSave={() => void saveNow()}
      />
    </div>
  );
}

export function CloudLine() {
  const { user, isPending } = useCurrentUserState();
  const cloudId = useTripStore((state) => state.cloudId);
  const revision = useTripStore((state) => state.revision);
  const savedRevision = useTripStore((state) => state.savedRevision);
  if (isPending) return <p className="min-h-5 text-sm text-muted"> </p>;
  if (!user) {
    return (
      <p className="text-sm text-pretty text-muted">
        Este viaje está solo en este navegador.{" "}
        <Link to="/login" className="font-semibold text-clay-deep">
          Entra
        </Link>{" "}
        para guardarlo en tu cuenta y abrirlo en otro dispositivo.
      </p>
    );
  }
  if (!cloudId) return <p className="text-sm text-muted">Todavía no está en tu cuenta.</p>;
  if (revision !== savedRevision) return <p className="text-sm text-muted">Guardando los cambios en tu cuenta…</p>;
  return <p className="text-sm text-pine">Guardado en tu cuenta. Entra con la misma cuenta en otro dispositivo para verlo.</p>;
}

function TripsDialog({
  open,
  onClose,
  onNotify,
  saving,
  dirty,
  error,
  onSave,
}: {
  open: boolean;
  onClose: () => void;
  onNotify: (message: string) => void;
  saving: boolean;
  dirty: boolean;
  error: string | null;
  onSave: () => void;
}) {
  const userId = useCurrentUserState().user?.id;
  const cloudId = useTripStore((state) => state.cloudId);
  const openCloudTrip = useTripStore((state) => state.openCloudTrip);
  const startFresh = useTripStore((state) => state.startFresh);
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || !userId) return;
    let cancel = false;
    setLoading(true);
    void listCloudTrips()
      .then((rows) => {
        if (!cancel) setTrips(rows);
      })
      .catch(() => {
        if (!cancel) setLocalError("No se pudieron cargar tus viajes.");
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [open, userId, cloudId, dirty]);

  async function openTrip(id: string) {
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

  async function remove(id: string, name: string) {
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

  return (
    <Modal open={open} onClose={onClose} title="Mis viajes" description="Los viajes de esta cuenta. El mismo listado aparece donde entres.">
      <div className="grid gap-4 px-4 py-4 sm:px-6">
        <div className="flex flex-wrap gap-2">
          <Button variant="primary" onClick={onSave} disabled={saving}>
            {saving ? "Guardando…" : cloudId ? "Guardar cambios" : "Guardar este viaje"}
          </Button>
          <Button
            onClick={() => {
              if (dirty && !window.confirm("Hay cambios sin guardar. ¿Empezar un viaje nuevo?")) return;
              startFresh();
              onClose();
            }}
          >
            Nuevo viaje
          </Button>
        </div>
        {error || localError ? <p className="text-sm text-clay-deep">{error || localError}</p> : null}
        {loading ? <p className="text-sm text-muted">Cargando…</p> : null}
        {!loading && trips.length === 0 ? (
          <p className="text-sm text-muted">Todavía no hay viajes en esta cuenta.</p>
        ) : (
          <ul className="grid gap-2">
            {trips.map((trip) => (
              <li key={trip.id} className="rounded-2xl border border-line bg-card p-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {trip.name}
                      {trip.id === cloudId ? <span className="ml-2 text-sm font-medium text-pine">Abierto</span> : null}
                    </p>
                    <p className="text-sm text-muted">
                      {[trip.destination || "Sin destino", formatRange(trip.startDate, trip.endDate)].join(" · ")}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button onClick={() => void openTrip(trip.id)}>Abrir</Button>
                    <Button variant="danger" onClick={() => void remove(trip.id, trip.name)}>
                      Eliminar
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Modal>
  );
}
