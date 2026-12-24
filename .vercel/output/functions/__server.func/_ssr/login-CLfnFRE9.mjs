import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Navigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as require_jsx_runtime } from "../_libs/radix-ui__react-context+react.mjs";
import { r as signIn, t as authClient } from "./client-1vAx-gM_.mjs";
import { t as GROK_PROVIDERS } from "./server-7pHxghxQ.mjs";
import { c as TextInput, i as Field, n as Button, u as useCurrentUserState } from "./ui-CRWDnEuJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-CLfnFRE9.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function LoginPage() {
	const { user, isPending } = useCurrentUserState();
	const [mode, setMode] = (0, import_react.useState)("entrar");
	const [name, setName] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)(null);
	const [pending, setPending] = (0, import_react.useState)(false);
	if (!isPending && user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: "/" });
	async function submitEmail(event) {
		event.preventDefault();
		setError(null);
		setPending(true);
		try {
			const result = mode === "crear" ? await authClient.signUp.email({
				name: name.trim(),
				email: email.trim(),
				password
			}) : await authClient.signIn.email({
				email: email.trim(),
				password
			});
			if (result.error) {
				setError(authMessage(result.error.message, result.error.code));
				return;
			}
			const token = result.data?.token;
			if (token) window.sessionStorage.setItem("grok-auth.bearer-token", token);
			window.location.assign("/");
		} catch {
			setError("No se pudo entrar. Inténtalo otra vez.");
		} finally {
			setPending(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "grid min-h-dvh place-items-center bg-paper px-4 py-10 text-ink",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid w-full max-w-md gap-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "eyebrow text-clay",
						children: "Travesía"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-2 font-display text-4xl font-semibold",
						children: "Entra a tu cuenta"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-pretty text-muted",
						children: "Tus viajes se guardan con tu cuenta. Los abres en este celular o en otro dispositivo."
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid gap-2",
						children: GROK_PROVIDERS.map((provider) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "primary",
							onClick: () => void signIn(provider.providerId, { callbackURL: "/" }),
							children: ["Continuar con ", provider.label]
						}, provider.providerId))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-center text-sm text-muted",
						children: "o con correo"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "grid gap-4",
						onSubmit: (event) => void submitEmail(event),
						children: [
							mode === "crear" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Nombre",
								required: true,
								htmlFor: "login-name",
								error: void 0,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									id: "login-name",
									autoComplete: "name",
									value: name,
									onChange: (event) => setName(event.target.value),
									required: true
								})
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Correo",
								required: true,
								htmlFor: "login-email",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									id: "login-email",
									type: "email",
									autoComplete: "email",
									value: email,
									onChange: (event) => setEmail(event.target.value),
									required: true
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Contraseña",
								required: true,
								htmlFor: "login-password",
								hint: "Al menos 8 caracteres.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TextInput, {
									id: "login-password",
									type: "password",
									autoComplete: mode === "crear" ? "new-password" : "current-password",
									value: password,
									minLength: 8,
									onChange: (event) => setPassword(event.target.value),
									required: true
								})
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "text-sm text-clay-deep",
								children: error
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								variant: "pine",
								disabled: pending,
								children: pending ? "Espera…" : mode === "crear" ? "Crear cuenta" : "Entrar"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "text-sm font-medium text-clay-deep",
						onClick: () => {
							setMode(mode === "entrar" ? "crear" : "entrar");
							setError(null);
						},
						children: mode === "entrar" ? "¿No tienes cuenta? Créala" : "Ya tengo cuenta"
					})
				] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					className: "text-sm text-muted",
					children: "Volver al viaje"
				})
			]
		})
	});
}
function authMessage(message, code) {
	const text = `${code ?? ""} ${message ?? ""}`.toLowerCase();
	if (text.includes("already") || text.includes("exist")) return "Ya hay una cuenta con ese correo. Entra con la contraseña.";
	if (text.includes("password") && text.includes("short")) return "La contraseña necesita al menos 8 caracteres.";
	if (text.includes("invalid") || text.includes("credential")) return "Correo o contraseña incorrectos.";
	if (text.includes("email")) return "El correo no parece válido.";
	return "No se pudo entrar. Revisa el correo y la contraseña.";
}
//#endregion
export { LoginPage as component };
