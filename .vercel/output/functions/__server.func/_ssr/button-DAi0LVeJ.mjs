import { S as require_jsx_runtime, y as Slot } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as clsx, t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/button-DAi0LVeJ.js
var import_jsx_runtime = require_jsx_runtime();
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
var buttonVariants = cva("inline-flex items-center justify-center gap-2 rounded-md px-4 text-sm font-medium transition duration-150 active:translate-y-px disabled:pointer-events-none disabled:opacity-50", {
	variants: {
		variant: {
			primary: "bg-foreground text-background hover:opacity-90",
			secondary: "border border-border bg-surface text-foreground hover:bg-elevated",
			ghost: "text-foreground hover:bg-elevated",
			danger: "border border-border text-danger hover:bg-elevated"
		},
		size: {
			md: "h-11",
			icon: "size-11 px-0"
		}
	},
	defaultVariants: {
		variant: "primary",
		size: "md"
	}
});
function Button({ className, variant, size, asChild = false, type, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(asChild ? Slot : "button", {
		className: cn(buttonVariants({
			variant,
			size
		}), className),
		type: asChild ? void 0 : type ?? "button",
		...props
	});
}
//#endregion
export { cn as n, Button as t };
