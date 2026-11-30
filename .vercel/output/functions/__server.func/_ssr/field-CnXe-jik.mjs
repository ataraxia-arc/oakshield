import { S as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as cn } from "./button-DAi0LVeJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/field-CnXe-jik.js
var import_jsx_runtime = require_jsx_runtime();
function Label({ htmlFor, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
		htmlFor,
		className: "text-sm font-medium text-foreground",
		children
	});
}
function FieldError({ children }) {
	if (!children) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		role: "alert",
		className: "text-sm text-danger",
		children
	});
}
var control = "h-11 w-full rounded-md border border-border bg-surface px-3 text-sm text-foreground outline-none placeholder:text-subtle";
function TextField({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
		className: cn(control, className),
		...props
	});
}
//#endregion
export { Label as n, TextField as r, FieldError as t };
