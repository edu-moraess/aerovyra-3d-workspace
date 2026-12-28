import { useState } from "react";

type RadarScenario = "air" | "maritime" | "unmanned";
type Contact = { id: string; label: string; x: number; y: number; kind: "track" | "ownship" | "unknown" };

export const RADAR_SCENARIOS: Record<RadarScenario, { title: string; subtitle: string; range: string; contacts: Contact[] }> = {
  air: {
    title: "AIR SURVEILLANCE",
    subtitle: "Synthetic air picture · training scenario",
    range: "120 NM",
    contacts: [
      { id: "A-021", label: "A-021", x: 0.26, y: 0.31, kind: "track" },
      { id: "A-034", label: "A-034", x: 0.68, y: 0.24, kind: "unknown" },
      { id: "A-018", label: "A-018", x: 0.77, y: 0.63, kind: "track" },
      { id: "A-042", label: "A-042", x: 0.36, y: 0.72, kind: "unknown" },
      { id: "A-011", label: "A-011", x: 0.53, y: 0.43, kind: "track" },
    ],
  },
  maritime: {
    title: "MARITIME SURVEILLANCE",
    subtitle: "Synthetic surface picture · training scenario",
    range: "48 NM",
    contacts: [
      { id: "S-104", label: "S-104", x: 0.2, y: 0.36, kind: "track" },
      { id: "S-212", label: "S-212", x: 0.72, y: 0.29, kind: "unknown" },
      { id: "S-087", label: "S-087", x: 0.65, y: 0.72, kind: "track" },
      { id: "S-331", label: "S-331", x: 0.37, y: 0.58, kind: "unknown" },
    ],
  },
  unmanned: {
    title: "UNCREWED SYSTEMS",
    subtitle: "Synthetic cooperative tracks · training scenario",
    range: "24 NM",
    contacts: [
      { id: "U-01", label: "U-01", x: 0.24, y: 0.25, kind: "track" },
      { id: "U-02", label: "U-02", x: 0.73, y: 0.27, kind: "track" },
      { id: "U-03", label: "U-03", x: 0.72, y: 0.7, kind: "unknown" },
      { id: "U-04", label: "U-04", x: 0.3, y: 0.72, kind: "track" },
      { id: "U-05", label: "U-05", x: 0.52, y: 0.47, kind: "unknown" },
    ],
  },
};

const polar = (angle: number, radius: number) => {
  const radians = (angle - 90) * Math.PI / 180;
  return { x: 210 + Math.cos(radians) * radius, y: 210 + Math.sin(radians) * radius };
};

export default function RadarScope() {
  const [scenario, setScenario] = useState<RadarScenario>("air");
  const [selectedContact, setSelectedContact] = useState<string | null>(null);
  const active = RADAR_SCENARIOS[scenario];
  const rings = [42, 84, 126, 168];
  const spokes = Array.from({ length: 12 }, (_, index) => index * 30);

  return (
    <section className="radar-workspace" aria-label="Radar scenario visualization">
      <div className="radar-screen-wrap">
        <div className="radar-screen-heading">
          <span><i className="radar-live-dot" /> {active.title}</span>
          <span>RANGE {active.range}</span>
        </div>
        <svg className="radar-screen" viewBox="0 0 420 420" role="img" aria-label={`Radar scope with concentric range rings and ${active.contacts.length} synthetic contacts`}>
          <defs>
            <clipPath id="radar-clip"><circle cx="210" cy="210" r="168" /></clipPath>
            <radialGradient id="radar-bg"><stop offset="0%" stopColor="#0b302b" /><stop offset="100%" stopColor="#061713" /></radialGradient>
            <linearGradient id="radar-sweep" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#55ffb0" stopOpacity="0" />
              <stop offset="100%" stopColor="#55ffb0" stopOpacity=".32" />
            </linearGradient>
          </defs>
          <circle cx="210" cy="210" r="174" fill="#071b17" stroke="#285c4b" strokeWidth="1.5" />
          <circle cx="210" cy="210" r="168" fill="url(#radar-bg)" />
          <g clipPath="url(#radar-clip)">
            {rings.map((radius) => <circle key={radius} cx="210" cy="210" r={radius} fill="none" stroke="#28624f" strokeWidth="1" opacity=".8" />)}
            {spokes.map((angle) => {
              const end = polar(angle, 168);
              return <line key={angle} x1="210" y1="210" x2={end.x} y2={end.y} stroke="#28624f" strokeWidth="1" opacity=".65" />;
            })}
            <line x1="42" y1="210" x2="378" y2="210" stroke="#347a60" opacity=".55" />
            <line x1="210" y1="42" x2="210" y2="378" stroke="#347a60" opacity=".55" />
            <g className="radar-sweep">
              <path d="M210 210 L210 42 A168 168 0 0 1 355.5 126 Z" fill="url(#radar-sweep)" />
              <line x1="210" y1="210" x2="210" y2="42" stroke="#8affc2" strokeWidth="2" />
            </g>
            {active.contacts.map((contact) => {
              const x = 42 + contact.x * 336;
              const y = 42 + contact.y * 336;
              const selected = selectedContact === contact.id;
              return <g key={contact.id} className="radar-contact" onClick={() => setSelectedContact(contact.id)} role="button" tabIndex={0} aria-label={`Select synthetic contact ${contact.id}`} onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") setSelectedContact(contact.id); }}>
                {selected && <circle cx={x} cy={y} r="12" fill="none" stroke="#d7ffe8" strokeWidth="1.5" />}
                <circle cx={x} cy={y} r="4.5" fill={contact.kind === "unknown" ? "#f4c66a" : "#7dffbd"} stroke="#d9ffec" strokeWidth=".8" />
                <text x={x + 8} y={y - 7} fill="#c4f6df" fontSize="9" fontFamily="monospace">{contact.label}</text>
              </g>;
            })}
            <path d="M210 198 L221 218 L199 218 Z" fill="#d9fff0" stroke="#67dba5" strokeWidth="1" />
          </g>
          <g fill="#83bfa4" fontSize="10" fontFamily="monospace" textAnchor="middle">
            <text x="210" y="22">000°</text><text x="398" y="213">090°</text><text x="210" y="407">180°</text><text x="22" y="213">270°</text>
          </g>
          <g fill="#70a88f" fontSize="8" fontFamily="monospace">
            <text x="218" y="172">25%</text><text x="218" y="130">50%</text><text x="218" y="88">75%</text>
          </g>
        </svg>
        <div className="radar-footline"><span>AZIMUTH / RANGE GRID</span><span>SWEEP · SIMULATED</span></div>
      </div>
      <aside className="radar-side-panel">
        <div className="radar-scenario-label">SCENARIO PROFILE</div>
        <div className="radar-scenario-buttons">
          <button className={scenario === "air" ? "active" : ""} onClick={() => { setScenario("air"); setSelectedContact(null); }}>AIR</button>
          <button className={scenario === "maritime" ? "active" : ""} onClick={() => { setScenario("maritime"); setSelectedContact(null); }}>MARITIME</button>
          <button className={scenario === "unmanned" ? "active" : ""} onClick={() => { setScenario("unmanned"); setSelectedContact(null); }}>UNCREWED</button>
        </div>
        <div className="radar-scenario-title">{active.title}</div>
        <p className="radar-scenario-subtitle">{active.subtitle}</p>
        <div className="radar-stat-grid">
          <div><small>CONTACTS</small><strong>{active.contacts.length}</strong></div>
          <div><small>RANGE</small><strong>{active.range}</strong></div>
          <div><small>TRACKED</small><strong>{active.contacts.filter((item) => item.kind === "track").length}</strong></div>
        </div>
        <div className="radar-contact-list">
          <div className="radar-scenario-label">CONTACT REGISTER</div>
          {active.contacts.map((contact) => <button key={contact.id} className={selectedContact === contact.id ? "selected" : ""} onClick={() => setSelectedContact(contact.id)}>
            <span className={contact.kind === "unknown" ? "radar-key unknown" : "radar-key"} />{contact.label}<small>{contact.kind === "unknown" ? "UNCLASSIFIED" : "TRACK"}</small>
          </button>)}
        </div>
        <div className="radar-data-note">DEMONSTRATION DATA · NOT A LIVE RADAR FEED</div>
      </aside>
    </section>
  );
}
