import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type PointerEvent } from "react";

import { Button } from "@/components/ui/button";

const SCENES = [
  {
    id: "problem",
    kicker: "Deployment",
    title: "Bytecode alone does not name a publisher.",
    body: "Anyone can deploy a contract. The address and the runtime do not say which release a publisher endorses.",
  },
  {
    id: "path",
    kicker: "Record",
    title: "The publisher writes one release.",
    body: "Wallet, registry, release, and deployment address are stored together. The website is not the record.",
  },
  {
    id: "checks",
    kicker: "Comparison",
    title: "The check reads the chain.",
    body: "Network, registry, publisher, address, fingerprint, and endorsement are separate results. A bytecode match is not an audit.",
  },
  {
    id: "address",
    kicker: "Address",
    title: "The same runtime can still be the wrong deployment.",
    body: "Two contracts can share a runtime hash. Endorsement names one address. The other is rejected. This diagram is not a transaction.",
  },
  {
    id: "revoke",
    kicker: "Endorsement",
    title: "Revocation withdraws the endorsement.",
    body: "The publisher can mark the release revoked. The contract keeps running. The earlier publication stays readable.",
  },
  {
    id: "work",
    kicker: "Workflow",
    title: "Verify the deployment. Publish from the wallet.",
    body: "Anyone can open a verification link. A connected publisher registers a project and publishes on the selected network.",
  },
] as const;

const SHIELD =
  "M240 48c62 22 104 74 104 142 0 86-50 158-104 210C186 348 136 276 136 190 136 122 178 70 240 48z";

export function HomePage() {
  const reduced = usePrefersReducedMotion();

  return (
    <main id="main">
      <section className="hero">
        <div className="hero-copy">
          <p className="text-sm text-muted">QIE Mainnet</p>
          <h1 className="mt-4 max-w-xl text-5xl font-medium tracking-tight sm:text-7xl">
            Trust the origin.
            <span className="mt-2 block">Verify the release.</span>
          </h1>
          <p className="mt-6 max-w-md text-base text-muted">
            Oakshield connects a publisher wallet, one deployment address, and the Keccak-256 hash of its runtime.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/verify" search={{ q: "" }}>
                Verify a release
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/app">Open app</Link>
            </Button>
          </div>
          <Link to="/docs" className="mt-4 inline-flex h-11 items-center text-sm text-muted">
            Developer documentation
          </Link>
        </div>
        <ShieldMark />
      </section>

      {reduced ? <StaticStory /> : <ScrollStory />}

      <section className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-5 px-5 py-24">
          <h2 className="max-w-lg text-4xl font-medium tracking-tight">Mainnet is the production network.</h2>
          <p className="max-w-md text-sm text-muted">
            Mainnet registry not yet deployed. Verification and publication on mainnet open when that registry is configured.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link to="/verify" search={{ q: "" }}>
                Verify a release
              </Link>
            </Button>
            <Button asChild variant="secondary">
              <Link to="/docs">Developer documentation</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}

function ScrollStory() {
  const rail = useRef<HTMLElement>(null);
  const [scene, setScene] = useState(0);
  const [local, setLocal] = useState(0);

  useEffect(() => {
    const node = rail.current;
    if (!node) return;
    let frame = 0;
    const measure = () => {
      const rect = node.getBoundingClientRect();
      const total = node.offsetHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      const progress = total > 0 ? (scrolled / total) * (SCENES.length - 0.001) : 0;
      const nextScene = Math.min(SCENES.length - 1, Math.floor(progress));
      setScene((current) => (current === nextScene ? current : nextScene));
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

  function jump(index: number) {
    const node = rail.current;
    if (!node) return;
    const total = node.offsetHeight - window.innerHeight;
    const top = node.getBoundingClientRect().top + window.scrollY + (total * index) / (SCENES.length - 0.001);
    window.scrollTo({ top, behavior: "smooth" });
  }

  return (
    <section className="story-rail" ref={rail} aria-label="How a release is checked">
      <div className="story-sticky">
        <div>
          <div className="rail-copy">
            {SCENES.map((item, index) => (
              <article key={item.id} className="rail-card" data-on={scene === index ? "true" : "false"} aria-hidden={scene !== index}>
                <p className="text-sm text-accent">{item.kicker}</p>
                <h2 className="mt-3 max-w-md text-3xl font-medium tracking-tight sm:text-4xl">{item.title}</h2>
                <p className="mt-4 max-w-md text-sm text-muted sm:text-base">{item.body}</p>
                {item.id === "work" ? <WorkLinks /> : null}
              </article>
            ))}
          </div>
          <ol className="story-dots">
            {SCENES.map((item, index) => (
              <li key={item.id}>
                <button
                  type="button"
                  aria-label={item.title}
                  aria-current={scene === index ? "true" : undefined}
                  data-on={scene === index ? "true" : "false"}
                  onClick={() => jump(index)}
                />
              </li>
            ))}
          </ol>
        </div>
        <StageVisual scene={scene} local={local} />
      </div>
    </section>
  );
}

function StaticStory() {
  return (
    <section className="story-static" aria-label="How a release is checked">
      {SCENES.map((item, index) => (
        <article key={item.id} className="story-static-scene">
          <div>
            <p className="text-sm text-accent">{item.kicker}</p>
            <h2 className="mt-3 max-w-md text-3xl font-medium tracking-tight">{item.title}</h2>
            <p className="mt-4 max-w-md text-sm text-muted sm:text-base">{item.body}</p>
            {item.id === "work" ? <WorkLinks /> : null}
          </div>
          <StageVisual scene={index} local={1} />
        </article>
      ))}
    </section>
  );
}

function WorkLinks() {
  return (
    <div className="mt-6 flex flex-col items-start gap-1">
      <Link to="/verify" search={{ q: "" }} className="inline-flex h-11 items-center text-sm">
        Verify a release
      </Link>
      <Link to="/app" className="inline-flex h-11 items-center text-sm">
        Open app
      </Link>
      <Link to="/docs" className="inline-flex h-11 items-center text-sm">
        Developer documentation
      </Link>
    </div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(media.matches);
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, []);
  return reduced;
}

function ShieldMark() {
  function move(event: PointerEvent<HTMLDivElement>) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    event.currentTarget.style.setProperty("--px", x.toFixed(3));
    event.currentTarget.style.setProperty("--py", y.toFixed(3));
  }

  return (
    <div
      className="shield"
      aria-hidden="true"
      onPointerMove={move}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty("--px", "0");
        event.currentTarget.style.setProperty("--py", "0");
      }}
    >
      <div className="shield-rig">
        <svg className="shield-layer shield-back" viewBox="0 0 480 560">
          <path d={SHIELD} />
        </svg>
        <svg className="shield-layer shield-mid" viewBox="0 0 480 560">
          <path d="M240 118c42 16 70 52 70 96 0 58-34 108-70 146-36-38-70-88-70-146 0-44 28-80 70-96z" />
          <circle cx="240" cy="214" r="54" />
        </svg>
        <svg className="shield-layer shield-front" viewBox="0 0 480 560">
          {Array.from({ length: 9 }, (_, index) => (
            <rect key={index} x={176 + index * 14} y={188 + ((index * 17) % 5) * 4} width="6" height={28 + ((index * 13) % 4) * 8} rx="2" />
          ))}
          <text x="240" y="430" textAnchor="middle">
            Publisher · Address · Runtime
          </text>
        </svg>
      </div>
    </div>
  );
}

function StageVisual({ scene, local }: { scene: number; local: number }) {
  const blend = scene < SCENES.length - 1 && local > 0.8 ? (local - 0.8) / 0.2 : 0;
  const settled = Math.min(local / 0.8, 1);
  return (
    <div className="diagram" aria-hidden="true">
      <svg viewBox="0 0 640 640" className="diagram-svg">
        <SceneArt index={scene} local={settled} opacity={1 - blend} />
        {blend > 0 ? <SceneArt index={scene + 1} local={0} opacity={blend} /> : null}
      </svg>
    </div>
  );
}

function SceneArt({ index, local, opacity }: { index: number; local: number; opacity: number }) {
  return (
    <g opacity={opacity}>
      {index === 0 ? <ProblemArt local={local} /> : null}
      {index === 1 ? <PathArt local={local} /> : null}
      {index === 2 ? <CheckArt local={local} /> : null}
      {index === 3 ? <AddressArt local={local} /> : null}
      {index === 4 ? <RevokeArt local={local} /> : null}
      {index === 5 ? <WorkArt local={local} /> : null}
    </g>
  );
}

function ProblemArt({ local }: { local: number }) {
  const parts = [
    { label: "Identity", note: "No publisher" },
    { label: "Address", note: "Not an endorsement" },
    { label: "Runtime", note: "Bytecode only" },
  ];
  return (
    <g>
      <path
        className="diagram-plate"
        transform={`translate(${-36 * local} 0)`}
        d="M230 168c48 18 80 58 80 110 0 68-38 124-80 164-42-40-80-96-80-164 0-52 32-92 80-110z"
      />
      {parts.map((part, index) => (
        <g key={part.label} opacity={0.2 + local * 0.8} transform={`translate(${70 * local} 0)`}>
          <rect x="360" y={150 + index * 140} width="210" height="100" rx="22" className="diagram-card" />
          <text x="465" y={192 + index * 140} textAnchor="middle" className="diagram-label" fontSize="24">
            {part.label}
          </text>
          <text x="465" y={220 + index * 140} textAnchor="middle" className="diagram-note" fontSize="16">
            {part.note}
          </text>
        </g>
      ))}
    </g>
  );
}

function PathArt({ local }: { local: number }) {
  const nodes = ["Publisher", "Registry", "Release", "Deployment"];
  return (
    <g>
      <line x1="210" y1="120" x2="210" y2="500" className="diagram-spine" strokeDasharray="380" strokeDashoffset={380 * (1 - local)} />
      {nodes.map((label, index) => {
        const on = local > index / nodes.length ? 1 : 0.2;
        const y = 120 + index * 126;
        return (
          <g key={label} opacity={on}>
            <circle cx="210" cy={y} r="8" className="diagram-node" />
            <text x="240" y={y + 6} className="diagram-label" fontSize="28">
              {label}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function CheckArt({ local }: { local: number }) {
  const shift = (1 - local) * 36;
  return (
    <g>
      <Caption x={180} y={120} text="Recorded" show={1} />
      <Caption x={460} y={120} text="Observed" show={1} />
      <g transform={`translate(${-shift} 0)`}>
        <Bars x={110} y={180} reveal={1} />
      </g>
      <g transform={`translate(${shift} 0)`}>
        <Bars x={390} y={180} reveal={local} />
      </g>
      <text x="320" y="470" textAnchor="middle" className="diagram-note" fontSize="18">
        Separate results. Not an audit.
      </text>
    </g>
  );
}

function AddressArt({ local }: { local: number }) {
  const judged = local > 0.45;
  return (
    <g>
      <DeploymentCard x={70} title="Address A" rejected={false} judged={judged} />
      <DeploymentCard x={350} title="Address B" rejected judged={judged} />
      <text x="320" y="560" textAnchor="middle" className="diagram-note" fontSize="18">
        Same runtime. Different address.
      </text>
    </g>
  );
}

function RevokeArt({ local }: { local: number }) {
  return (
    <g>
      <rect x="170" y="250" width="300" height="150" rx="24" className="diagram-card" />
      <text x="320" y="335" textAnchor="middle" className="diagram-label" fontSize="26">
        Deployment remains
      </text>
      <g transform={`translate(0 ${-local * 120})`}>
        <rect x="190" y="150" width="260" height="78" rx="18" className={local > 0.55 ? "diagram-card diagram-card-warn" : "diagram-card"} />
        <text x="320" y="196" textAnchor="middle" className="diagram-label" fontSize="22">
          {local > 0.55 ? "Endorsement withdrawn" : "Endorsement"}
        </text>
      </g>
    </g>
  );
}

function WorkArt({ local }: { local: number }) {
  const words = ["Verify", "Publish", "Revoke"];
  return (
    <g>
      {words.map((word, index) => (
        <text key={word} x="90" y={200 + index * 120} className="diagram-word" fontSize="64" opacity={local > index / words.length ? 1 : 0.25}>
          {word}
        </text>
      ))}
      <circle cx="500" cy="320" r="70" className="diagram-ring" opacity={local} />
      <text x="500" y="326" textAnchor="middle" className="diagram-note" fontSize="18">
        Registry
      </text>
    </g>
  );
}

function Bars({ x, y, reveal }: { x: number; y: number; reveal: number }) {
  const heights = [18, 34, 14, 42, 26, 38, 16, 30, 44, 20];
  return (
    <g>
      {heights.map((height, index) => (
        <rect
          key={index}
          x={x + index * 14}
          y={y + (44 - height) * (index < heights.length * reveal ? 0 : 1)}
          width="7"
          height={index < heights.length * reveal ? height : 4}
          rx="2"
          className="diagram-bar"
        />
      ))}
    </g>
  );
}

function Caption({ x, y, text, show }: { x: number; y: number; text: string; show: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" className="diagram-note" fontSize="18" opacity={show}>
      {text}
    </text>
  );
}

function DeploymentCard({ x, title, rejected, judged }: { x: number; title: string; rejected: boolean; judged: boolean }) {
  const tone = !judged ? "diagram-card" : rejected ? "diagram-card diagram-card-danger" : "diagram-card diagram-card-ok";
  return (
    <g>
      <rect x={x} y="150" width="220" height="320" rx="28" className={tone} />
      <Bars x={x + 40} y={210} reveal={1} />
      <text x={x + 110} y="430" textAnchor="middle" className="diagram-label" fontSize="22">
        {title}
      </text>
      <text x={x + 110} y="458" textAnchor="middle" className="diagram-note" fontSize="16">
        {!judged ? "Same runtime" : rejected ? "Rejected" : "Endorsed"}
      </text>
    </g>
  );
}
