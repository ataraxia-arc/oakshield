import { S as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as Route } from "./router-CCLa-b4J.mjs";
import { r as parseChainVerificationLink } from "./links-BhQZKzTR.mjs";
import { t as ChainVerifyPanel } from "./verify-panel-DITi_APk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/verify._chainId._registry._releaseId-BAew5jiI.js
var import_jsx_runtime = require_jsx_runtime();
function ChainLinkPage() {
	const params = Route.useParams();
	const link = parseChainVerificationLink(`/verify/${params.chainId}/${params.registry}/${params.releaseId}`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		id: "main",
		className: "mx-auto max-w-3xl px-5 py-8",
		children: link ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChainVerifyPanel, { preset: link }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-danger",
			children: "This verification link is not in a supported form."
		})
	});
}
//#endregion
export { ChainLinkPage as component };
