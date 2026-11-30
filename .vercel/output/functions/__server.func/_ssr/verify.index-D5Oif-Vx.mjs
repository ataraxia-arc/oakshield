import { S as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { r as Route$2 } from "./router-CCLa-b4J.mjs";
import { t as ChainVerifyPanel } from "./verify-panel-DITi_APk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verify.index-D5Oif-Vx.js
var import_jsx_runtime = require_jsx_runtime();
function VerifyPage() {
	const search = Route$2.useSearch();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main",
		className: "mx-auto max-w-3xl px-5 py-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainVerifyPanel, { initialQuery: search.q })
	});
}
//#endregion
export { VerifyPage as component };
