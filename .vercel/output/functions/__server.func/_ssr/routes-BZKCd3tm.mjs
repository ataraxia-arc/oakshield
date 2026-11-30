import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, x as require_react } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Button } from "./button-DAi0LVeJ.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BZKCd3tm.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SCENES = [
	{
		id: "problem",
		kicker: "Deployment",
		title: "Bytecode alone does not name a publisher.",
		body: "Anyone can deploy a contract. The address and the runtime do not say which release a publisher endorses."
	},
	{
		id: "path",
		kicker: "Record",
		title: "The publisher writes one release.",
		body: "Wallet, registry, release, and deployment address are stored together. The website is not the record."
	},
	{
		id: "checks",
		kicker: "Comparison",
		title: "The check reads the chain.",
		body: "Network, registry, publisher, address, fingerprint, and endorsement are separate results. A bytecode match is not an audit."
	},
	{
		id: "address",
		kicker: "Address",
		title: "The same runtime can still be the wrong deployment.",
		body: "Two contracts can share a runtime hash. Endorsement names one address. The other is rejected. This diagram is not a transaction."
	},
	{
		id: "revoke",
		kicker: "Endorsement",
		title: "Revocation withdraws the endorsement.",
		body: "The publisher can mark the release revoked. The contract keeps running. The earlier publication stays readable."
	},
	{
		id: "work",
		kicker: "Workflow",
		title: "Verify the deployment. Publish from the wallet.",
		body: "Anyone can open a verification link. A connected publisher registers a project and publishes on the selected network."
	}
];
var SHIELD = "M240 48c62 22 104 74 104 142 0 86-50 158-104 210C186 348 136 276 136 190 136 122 178 70 240 48z";
function HomePage() {
	const reduced = usePrefersReducedMotion();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		id: "main",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "hero",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "hero-copy",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted",
							children: "QIE Mainnet"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-4 max-w-xl text-5xl font-medium tracking-tight sm:text-7xl",
							children: ["Trust the origin.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-2 block",
								children: "Verify the release."
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-6 max-w-md text-base text-muted",
							children: "Oakshield connects a publisher wallet, one deployment address, and the Keccak-256 hash of its runtime."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-8 flex flex-col gap-3 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/verify",
									search: { q: "" },
									children: "Verify a release"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "secondary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/app",
									children: "Open app"
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/docs",
							className: "mt-4 inline-flex h-11 items-center text-sm text-muted",
							children: "Developer documentation"
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldMark, {})]
			}),
			reduced ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StaticStory, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ScrollStory, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "border-t border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-6xl flex-col items-start gap-5 px-5 py-24",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "max-w-lg text-4xl font-medium tracking-tight",
							children: "Mainnet is the production network."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "max-w-md text-sm text-muted",
							children: "Mainnet registry not yet deployed. Verification and publication on mainnet open when that registry is configured."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col gap-3 sm:flex-row",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/verify",
									search: { q: "" },
									children: "Verify a release"
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "secondary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/docs",
									children: "Developer documentation"
								})
							})]
						})
					]
				})
			})
		]
	});
}
function ScrollStory() {
	const rail = (0, import_react.useRef)(null);
	const [scene, setScene] = (0, import_react.useState)(0);
	const [local, setLocal] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const node = rail.current;
		if (!node) return;
		let frame = 0;
		const measure = () => {
			const rect = node.getBoundingClientRect();
			const total = node.offsetHeight - window.innerHeight;
			const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
			const progress = total > 0 ? scrolled / total * (SCENES.length - .001) : 0;
			const nextScene = Math.min(SCENES.length - 1, Math.floor(progress));
			setScene((current) => current === nextScene ? current : nextScene);
			setLocal(progress - nextScene);
		};
		const onScroll = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(measure);
		};
		measure();
		window.addEventListener("scroll", onScroll, { passive: true });
		window.addEventListener("resize", onScroll);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener("scroll", onScroll);
			window.removeEventListener("resize", onScroll);
		};
	}, []);
	function jump(index) {
		const node = rail.current;
		if (!node) return;
		const total = node.offsetHeight - window.innerHeight;
		const top = node.getBoundingClientRect().top + window.scrollY + total * index / (SCENES.length - .001);
		window.scrollTo({
			top,
			behavior: "smooth"
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "story-rail",
		ref: rail,
		"aria-label": "How a release is checked",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "story-sticky",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "rail-copy",
				children: SCENES.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "rail-card",
					"data-on": scene === index ? "true" : "false",
					"aria-hidden": scene !== index,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-accent",
							children: item.kicker
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 max-w-md text-3xl font-medium tracking-tight sm:text-4xl",
							children: item.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-md text-sm text-muted sm:text-base",
							children: item.body
						}),
						item.id === "work" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkLinks, {}) : null
					]
				}, item.id))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "story-dots",
				children: SCENES.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": item.title,
					"aria-current": scene === index ? "true" : void 0,
					"data-on": scene === index ? "true" : "false",
					onClick: () => jump(index)
				}) }, item.id))
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageVisual, {
				scene,
				local
			})]
		})
	});
}
function StaticStory() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "story-static",
		"aria-label": "How a release is checked",
		children: SCENES.map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
			className: "story-static-scene",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-accent",
					children: item.kicker
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-3 max-w-md text-3xl font-medium tracking-tight",
					children: item.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 max-w-md text-sm text-muted sm:text-base",
					children: item.body
				}),
				item.id === "work" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkLinks, {}) : null
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StageVisual, {
				scene: index,
				local: 1
			})]
		}, item.id))
	});
}
function WorkLinks() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mt-6 flex flex-col items-start gap-1",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/verify",
				search: { q: "" },
				className: "inline-flex h-11 items-center text-sm",
				children: "Verify a release"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/app",
				className: "inline-flex h-11 items-center text-sm",
				children: "Open app"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/docs",
				className: "inline-flex h-11 items-center text-sm",
				children: "Developer documentation"
			})
		]
	});
}
function usePrefersReducedMotion() {
	const [reduced, setReduced] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const media = window.matchMedia("(prefers-reduced-motion: reduce)");
		const apply = () => setReduced(media.matches);
		apply();
		media.addEventListener("change", apply);
		return () => media.removeEventListener("change", apply);
	}, []);
	return reduced;
}
function ShieldMark() {
	function move(event) {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const bounds = event.currentTarget.getBoundingClientRect();
		const x = (event.clientX - bounds.left) / bounds.width - .5;
		const y = (event.clientY - bounds.top) / bounds.height - .5;
		event.currentTarget.style.setProperty("--px", x.toFixed(3));
		event.currentTarget.style.setProperty("--py", y.toFixed(3));
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "shield",
		"aria-hidden": "true",
		onPointerMove: move,
		onPointerLeave: (event) => {
			event.currentTarget.style.setProperty("--px", "0");
			event.currentTarget.style.setProperty("--py", "0");
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "shield-rig",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
					className: "shield-layer shield-back",
					viewBox: "0 0 480 560",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: SHIELD })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "shield-layer shield-mid",
					viewBox: "0 0 480 560",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M240 118c42 16 70 52 70 96 0 58-34 108-70 146-36-38-70-88-70-146 0-44 28-80 70-96z" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: "240",
						cy: "214",
						r: "54"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
					className: "shield-layer shield-front",
					viewBox: "0 0 480 560",
					children: [Array.from({ length: 9 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
						x: 176 + index * 14,
						y: 188 + index * 17 % 5 * 4,
						width: "6",
						height: 28 + index * 13 % 4 * 8,
						rx: "2"
					}, index)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
						x: "240",
						y: "430",
						textAnchor: "middle",
						children: "Publisher · Address · Runtime"
					})]
				})
			]
		})
	});
}
function StageVisual({ scene, local }) {
	const blend = scene < SCENES.length - 1 && local > .8 ? (local - .8) / .2 : 0;
	const settled = Math.min(local / .8, 1);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "diagram",
		"aria-hidden": "true",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			viewBox: "0 0 640 640",
			className: "diagram-svg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneArt, {
				index: scene,
				local: settled,
				opacity: 1 - blend
			}), blend > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SceneArt, {
				index: scene + 1,
				local: 0,
				opacity: blend
			}) : null]
		})
	});
}
function SceneArt({ index, local, opacity }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		opacity,
		children: [
			index === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProblemArt, { local }) : null,
			index === 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PathArt, { local }) : null,
			index === 2 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckArt, { local }) : null,
			index === 3 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AddressArt, { local }) : null,
			index === 4 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RevokeArt, { local }) : null,
			index === 5 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WorkArt, { local }) : null
		]
	});
}
function ProblemArt({ local }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
		className: "diagram-plate",
		transform: `translate(${-36 * local} 0)`,
		d: "M230 168c48 18 80 58 80 110 0 68-38 124-80 164-42-40-80-96-80-164 0-52 32-92 80-110z"
	}), [
		{
			label: "Identity",
			note: "No publisher"
		},
		{
			label: "Address",
			note: "Not an endorsement"
		},
		{
			label: "Runtime",
			note: "Bytecode only"
		}
	].map((part, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
		opacity: .2 + local * .8,
		transform: `translate(${70 * local} 0)`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "360",
				y: 150 + index * 140,
				width: "210",
				height: "100",
				rx: "22",
				className: "diagram-card"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "465",
				y: 192 + index * 140,
				textAnchor: "middle",
				className: "diagram-label",
				fontSize: "24",
				children: part.label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "465",
				y: 220 + index * 140,
				textAnchor: "middle",
				className: "diagram-note",
				fontSize: "16",
				children: part.note
			})
		]
	}, part.label))] });
}
function PathArt({ local }) {
	const nodes = [
		"Publisher",
		"Registry",
		"Release",
		"Deployment"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
		x1: "210",
		y1: "120",
		x2: "210",
		y2: "500",
		className: "diagram-spine",
		strokeDasharray: "380",
		strokeDashoffset: 380 * (1 - local)
	}), nodes.map((label, index) => {
		const on = local > index / nodes.length ? 1 : .2;
		const y = 120 + index * 126;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			opacity: on,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
				cx: "210",
				cy: y,
				r: "8",
				className: "diagram-node"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "240",
				y: y + 6,
				className: "diagram-label",
				fontSize: "28",
				children: label
			})]
		}, label);
	})] });
}
function CheckArt({ local }) {
	const shift = (1 - local) * 36;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Caption, {
			x: 180,
			y: 120,
			text: "Recorded",
			show: 1
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Caption, {
			x: 460,
			y: 120,
			text: "Observed",
			show: 1
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			transform: `translate(${-shift} 0)`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, {
				x: 110,
				y: 180,
				reveal: 1
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
			transform: `translate(${shift} 0)`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, {
				x: 390,
				y: 180,
				reveal: local
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "320",
			y: "470",
			textAnchor: "middle",
			className: "diagram-note",
			fontSize: "18",
			children: "Separate results. Not an audit."
		})
	] });
}
function AddressArt({ local }) {
	const judged = local > .45;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeploymentCard, {
			x: 70,
			title: "Address A",
			rejected: false,
			judged
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeploymentCard, {
			x: 350,
			title: "Address B",
			rejected: true,
			judged
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "320",
			y: "560",
			textAnchor: "middle",
			className: "diagram-note",
			fontSize: "18",
			children: "Same runtime. Different address."
		})
	] });
}
function RevokeArt({ local }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x: "170",
			y: "250",
			width: "300",
			height: "150",
			rx: "24",
			className: "diagram-card"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "320",
			y: "335",
			textAnchor: "middle",
			className: "diagram-label",
			fontSize: "26",
			children: "Deployment remains"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", {
			transform: `translate(0 ${-local * 120})`,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
				x: "190",
				y: "150",
				width: "260",
				height: "78",
				rx: "18",
				className: local > .55 ? "diagram-card diagram-card-warn" : "diagram-card"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
				x: "320",
				y: "196",
				textAnchor: "middle",
				className: "diagram-label",
				fontSize: "22",
				children: local > .55 ? "Endorsement withdrawn" : "Endorsement"
			})]
		})
	] });
}
function WorkArt({ local }) {
	const words = [
		"Verify",
		"Publish",
		"Revoke"
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		words.map((word, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "90",
			y: 200 + index * 120,
			className: "diagram-word",
			fontSize: "64",
			opacity: local > index / words.length ? 1 : .25,
			children: word
		}, word)),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "500",
			cy: "320",
			r: "70",
			className: "diagram-ring",
			opacity: local
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: "500",
			y: "326",
			textAnchor: "middle",
			className: "diagram-note",
			fontSize: "18",
			children: "Registry"
		})
	] });
}
function Bars({ x, y, reveal }) {
	const heights = [
		18,
		34,
		14,
		42,
		26,
		38,
		16,
		30,
		44,
		20
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", { children: heights.map((height, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
		x: x + index * 14,
		y: y + (44 - height) * (index < heights.length * reveal ? 0 : 1),
		width: "7",
		height: index < heights.length * reveal ? height : 4,
		rx: "2",
		className: "diagram-bar"
	}, index)) });
}
function Caption({ x, y, text, show }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
		x,
		y,
		textAnchor: "middle",
		className: "diagram-note",
		fontSize: "18",
		opacity: show,
		children: text
	});
}
function DeploymentCard({ x, title, rejected, judged }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("g", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("rect", {
			x,
			y: "150",
			width: "220",
			height: "320",
			rx: "28",
			className: !judged ? "diagram-card" : rejected ? "diagram-card diagram-card-danger" : "diagram-card diagram-card-ok"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bars, {
			x: x + 40,
			y: 210,
			reveal: 1
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: x + 110,
			y: "430",
			textAnchor: "middle",
			className: "diagram-label",
			fontSize: "22",
			children: title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("text", {
			x: x + 110,
			y: "458",
			textAnchor: "middle",
			className: "diagram-note",
			fontSize: "16",
			children: !judged ? "Same runtime" : rejected ? "Rejected" : "Endorsed"
		})
	] });
}
var SplitComponent = HomePage;
//#endregion
export { SplitComponent as component };
