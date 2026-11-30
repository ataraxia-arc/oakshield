import { S as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/releases._id-Ctz_t3WS.js
var import_jsx_runtime = require_jsx_runtime();
function ReleasePage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main",
		className: "mx-auto max-w-xl px-5 py-16",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-xl font-medium tracking-tight",
				children: "Use a verification link"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm text-muted",
				children: "Release records are read from the selected registry. This address is not a chain verification link."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/verify",
				search: { q: "" },
				className: "mt-6 inline-flex h-11 items-center text-sm",
				children: "Verify a release"
			})
		]
	});
}
//#endregion
export { ReleasePage as component };
