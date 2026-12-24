import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { Button, Field, TextInput } from "@/components/ui";
import { authClient, authEnabled, GROK_PROVIDERS, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const [mode, setMode] = useState<"entrar" | "crear">("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  if (!isPending && user) return <Navigate to="/" />;

  async function submitEmail(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setPending(true);
    try {
      const result =
        mode === "crear"
          ? await authClient.signUp.email({ name: name.trim(), email: email.trim(), password })
          : await authClient.signIn.email({ email: email.trim(), password });
      if (result.error) {
        setError(authMessage(result.error.message, result.error.code));
        return;
      }
      const token = (result.data as { token?: string } | null)?.token;
      if (token) window.sessionStorage.setItem("grok-auth.bearer-token", token);
      window.location.assign("/");
    } catch {
      setError("No se pudo entrar. Inténtalo otra vez.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink">
      <div className="grid w-full max-w-md gap-6">
        <div>
          <p className="eyebrow text-clay">Travesía</p>
          <h1 className="mt-2 font-display text-4xl font-semibold">Entra a tu cuenta</h1>
          <p className="mt-2 text-pretty text-muted">
            Tus viajes se guardan con tu cuenta. Los abres en este celular o en otro dispositivo.
          </p>
        </div>

        {authEnabled ? (
          <>
            <div className="grid gap-2">
              {GROK_PROVIDERS.map((provider) => (
                <Button
                  key={provider.providerId}
                  variant="primary"
                  onClick={() => void signIn(provider.providerId, { callbackURL: "/" })}
                >
                  Continuar con {provider.label}
                </Button>
              ))}
            </div>

            <p className="text-center text-sm text-muted">o con correo</p>

            <form className="grid gap-4" onSubmit={(event) => void submitEmail(event)}>
              {mode === "crear" ? (
                <Field label="Nombre" required htmlFor="login-name" error={undefined}>
                  <TextInput
                    id="login-name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                </Field>
              ) : null}
              <Field label="Correo" required htmlFor="login-email">
                <TextInput
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </Field>
              <Field label="Contraseña" required htmlFor="login-password" hint="Al menos 8 caracteres.">
                <TextInput
                  id="login-password"
                  type="password"
                  autoComplete={mode === "crear" ? "new-password" : "current-password"}
                  value={password}
                  minLength={8}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </Field>
              {error ? (
                <p role="alert" className="text-sm text-clay-deep">
                  {error}
                </p>
              ) : null}
              <Button type="submit" variant="pine" disabled={pending}>
                {pending ? "Espera…" : mode === "crear" ? "Crear cuenta" : "Entrar"}
              </Button>
            </form>

            <button
              type="button"
              className="text-sm font-medium text-clay-deep"
              onClick={() => {
                setMode(mode === "entrar" ? "crear" : "entrar");
                setError(null);
              }}
            >
              {mode === "entrar" ? "¿No tienes cuenta? Créala" : "Ya tengo cuenta"}
            </button>
          </>
        ) : (
          <p className="text-sm text-muted">El inicio de sesión no está disponible.</p>
        )}

        <Link to="/" className="text-sm text-muted">
          Volver al viaje
        </Link>
      </div>
    </main>
  );
}

function authMessage(message: string | undefined, code: string | undefined): string {
  const text = `${code ?? ""} ${message ?? ""}`.toLowerCase();
  if (text.includes("already") || text.includes("exist")) {
    return "Ya hay una cuenta con ese correo. Entra con la contraseña.";
  }
  if (text.includes("password") && text.includes("short")) return "La contraseña necesita al menos 8 caracteres.";
  if (text.includes("invalid") || text.includes("credential")) return "Correo o contraseña incorrectos.";
  if (text.includes("email")) return "El correo no parece válido.";
  return "No se pudo entrar. Revisa el correo y la contraseña.";
}
