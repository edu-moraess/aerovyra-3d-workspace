import { useEffect, useState } from "react";
import LayerManager from "./panels/LayerManager";
import {
  Activity, Anchor, Box, Command, Compass, Layers3, Menu, Moon, Pause,
  Plane, Play, RadioTower, ScanEye, Settings2, Ship, SlidersHorizontal,
  Sun, Waves, X, Maximize2, RotateCcw
} from "lucide-react";
import Scene from "../core/Scene";
import EngineeringWorkbench from "./EngineeringWorkbench";
import AssemblyTree from "./AssemblyTree";
import { useWorkspaceStore, type Platform, type View } from "../store/workspaceStore";

const assets: { id: Platform; code: string; name: string; desc: string; icon: any; domain: string }[] = [
  { id: "aircraft", code: "FX-01", name: "Multirole Aircraft", desc: "Manned aerial platform", icon: Plane, domain: "AIR DOMAIN" },
  { id: "uav", code: "UAV-02", name: "Aerial Drone", desc: "Unmanned aerial system", icon: ScanEye, domain: "UAS DOMAIN" },
  { id: "vessel", code: "NV-01", name: "Surface Vessel", desc: "Multi-purpose maritime platform", icon: Ship, domain: "MARITIME DOMAIN" },
  { id: "usv", code: "USV-03", name: "Uncrewed Surface Vessel", desc: "Autonomous surface craft", icon: Waves, domain: "USV DOMAIN" },
];

const portfolioProjects = [
  {
    code: "01", name: "AEROVYRA", description: "3D engineering and simulation workspace",
    type: "3D VISUALIZATION", status: "IN DEVELOPMENT",
    summary: "A browser-based 3D workspace for exploring conceptual air and maritime platforms through interactive geometry, scene layers and visual simulation.",
    focus: ["Procedural 3D modeling", "Scene composition and camera controls", "Layer-based visualization", "Interactive component inspection"],
    technologies: "React · TypeScript · Three.js · React Three Fiber",
  },
  {
    code: "02", name: "VYRA ECOSYSTEM", description: "Federated multimodal intelligence research",
    type: "AI / SYSTEMS", status: "RESEARCH",
    summary: "An ongoing systems research initiative exploring modular multimodal intelligence, provenance-aware artifacts and coordination across specialized components.",
    focus: ["Multimodal AI systems", "Federated architecture concepts", "Artifact and provenance models", "Intelligent routing"],
    technologies: "Python · Machine Learning · Data Engineering · Distributed Systems",
  },
  {
    code: "03", name: "AGRI-INTEL", description: "Geospatial analytics and applied GeoAI",
    type: "GEOAI / COMPUTER VISION", status: "IN DEVELOPMENT",
    summary: "An applied research platform combining computer vision, geospatial data and environmental context for agricultural intelligence.",
    focus: ["Multispectral imagery", "Semantic segmentation", "Geospatial analysis", "Agricultural monitoring"],
    technologies: "Python · PyTorch · Computer Vision · Geospatial Data",
  },
];

const views: { id: View; label: string }[] = [
  { id: "iso", label: "ISO" }, { id: "top", label: "TOP" }, { id: "front", label: "FRONT" },
  { id: "right", label: "RIGHT" }, { id: "left", label: "LEFT" }, { id: "back", label: "REAR" },
  { id: "bottom", label: "BOTTOM" },
];

export default function App() {
  const [drawer, setDrawer] = useState<"library" | "inspector" | null>(null);
  const [selected, setSelected] = useState("Select a subsystem");
  const [fps, setFps] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [activeProject, setActiveProject] = useState<(typeof portfolioProjects)[number] | null>(null);
  const platform = useWorkspaceStore((s) => s.platform);
  const domain = useWorkspaceStore((s) => s.domain);
  const setDomain = useWorkspaceStore((s) => s.setDomain);
  const setSelectedPart = useWorkspaceStore((s) => s.setSelectedPart);
  const selectedPart = useWorkspaceStore((s) => s.selectedPart);
  const setPlatform = useWorkspaceStore((s) => s.setPlatform);
  const camera = useWorkspaceStore((s) => s.camera);
  const setCamera = useWorkspaceStore((s) => s.setCamera);
  const display = useWorkspaceStore((s) => s.display);
  const setDisplay = useWorkspaceStore((s) => s.setDisplay);
  const view = useWorkspaceStore((s) => s.view);
  const setView = useWorkspaceStore((s) => s.setView);
  const simulation = useWorkspaceStore((s) => s.simulation);
  const setSimulation = useWorkspaceStore((s) => s.setSimulation);
  const night = useWorkspaceStore((s) => s.night);
  const setNight = useWorkspaceStore((s) => s.setNight);
  const asset = assets.find((item) => item.id === platform)!;

  useEffect(() => {
    let start = performance.now();
    let frames = 0;
    let frameId = 0;
    const measure = (now: number) => {
      frames += 1;
      if (now - start > 1000) {
        setFps(Math.round((frames * 1000) / (now - start)));
        frames = 0;
        start = now;
      }
      frameId = requestAnimationFrame(measure);
    };
    frameId = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frameId);
  }, []);

  useEffect(() => {
    if (!simulation) return;
    const intervalId = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => clearInterval(intervalId);
  }, [simulation]);

  useEffect(() => {
    if (!activeProject) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [activeProject]);

  const time = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  const choose = (next: Platform) => {
    setPlatform(next);
    setSelected("Select a subsystem");
    setSelectedPart(null);
    setDrawer(null);
  };
  const chooseDomain = (next: "aerial" | "maritime" | "model") => {
    if (next === "aerial") choose("aircraft");
    else if (next === "maritime") choose("vessel");
    else { setPlatform("aircraft"); setDomain("model"); setDrawer(null); }
  };

  return (
    <main className="lab">
      <header className="mast">
        <div className="brand">
          <div className="brandmark"><Command size={21} /></div>
          <div><b>AEROVYRA</b><small>ADVANCED SYSTEMS · SIMULATION LAB</small></div>
        </div>
        <nav className="domain-tabs" aria-label="Simulation domain">
          <button className={domain === "aerial" ? "active" : ""} onClick={() => chooseDomain("aerial")}>AERIAL</button>
          <button className={domain === "maritime" ? "active" : ""} onClick={() => chooseDomain("maritime")}>MARITIME</button>
          <button className={domain === "model" ? "active" : ""} onClick={() => chooseDomain("model")}>MODEL SPACE</button>
        </nav>
        <div className="headstate"><i /> {simulation ? "SCENARIO RUNNING" : "LAB ENVIRONMENT READY"} <em>BUILD 0.5</em></div>
        <div className="headtools"><button onClick={() => setNight(!night)} aria-label="Toggle lighting">{night ? <Sun size={16} /> : <Moon size={16} />}</button></div>
      </header>

      <div className="layout">
        <aside className="panel library">
          <section className="student-portfolio">
            <div className="portfolio-kicker"><span>STUDENT PROJECT PORTFOLIO</span><small>2026—2027</small></div>
            <h2>Engineering<br />in progress.</h2>
            <p className="portfolio-intro">A collection of academic and independent engineering projects focused on intelligent systems, 3D visualization and applied AI.</p>
            <div className="portfolio-projects">
              {portfolioProjects.map((project) => (
                <button className="portfolio-project" key={project.code} type="button" onClick={() => setActiveProject(project)}>
                  <span className="project-topline"><span>PROJECT {project.code}</span><i /></span>
                  <b>{project.name}</b>
                  <span className="project-description">{project.description}</span>
                  <span className="project-meta"><span>{project.type}</span><small>{project.status}</small></span>
                  <span className="project-open">EXPLORE PROJECT ↗</span>
                </button>
              ))}
            </div>
          </section>

          <div className="registry-heading"><span><Layers3 size={13} /> PLATFORM REGISTRY</span><small>04 ASSETS</small></div>
          <label>AVAILABLE SYSTEMS</label>
          {assets.map((item) => {
            const Icon = item.icon;
            return (
              <button className={"asset " + (platform === item.id ? "active" : "")} key={item.id} onClick={() => choose(item.id)}>
                <span className="asseticon"><Icon size={17} /></span>
                <span><b>{item.code}</b><small>{item.name}</small><em>{item.domain}</em></span>
                <i />
              </button>
            );
          })}
          <AssemblyTree />
          <div className="modules">
            <label>LAB MODULES</label>
            <p><Activity /> Scenario engine <b>READY</b></p>
            <p><RadioTower /> Sensor fusion <b>DEMO</b></p>
            <p><Compass /> Spatial navigation <b>READY</b></p>
            <p><Anchor /> Maritime domain <b>READY</b></p>
          </div>
          <footer>ACADEMIC PORTFOLIO · AEROVYRA LAB</footer>
        </aside>

        <section className="center">
          <div className="command">
            <span>WORKSPACE / <b>{asset.code}</b> <i>● NOMINAL</i></span>
            <div>
              <button className={camera === "perspective" ? "on" : ""} onClick={() => setCamera("perspective")}>PERSPECTIVE</button>
              <button className={camera === "orthographic" ? "on" : ""} onClick={() => setCamera("orthographic")}>ORTHO</button>
              <button onClick={() => setDisplay(display === "solid" ? "wireframe" : "solid")}>{display === "solid" ? "WIREFRAME" : "SOLID"}</button>
              <button className="reset-view" onClick={() => { setView("iso"); setCamera("perspective"); }} title="Reset camera view"><RotateCcw size={12} /> RESET VIEW</button>
            </div>
          </div>
          <div className="viewport">
            <Scene onSelect={(part) => { setSelected(part); setSelectedPart(part); }} />
            <div className="hud"><b>{asset.domain}</b><strong>{asset.name}</strong><small>{asset.desc}</small></div>
            <div className="orient">
              <button onClick={() => setView("top")}>TOP</button>
              <div><button onClick={() => setView("front")}>FRONT</button><button onClick={() => setView("right")}>RIGHT</button></div>
            </div>
            <LayerManager />
            <EngineeringWorkbench />
            {simulation && (
              <div className="telemetry">
                <b><i /> LIVE SCENARIO TELEMETRY <span>{time}</span></b>
                <div>
                  <p>PLATFORM STATE<strong>NOMINAL</strong></p>
                  <p>LINK QUALITY<strong>98.4%</strong></p>
                  <p>MISSION PHASE<strong>{platform === "vessel" || platform === "usv" ? "TRANSIT DEMO" : "PATROL DEMO"}</strong></p>
                </div>
                <small>Synthetic data · non-operational simulation</small>
              </div>
            )}
            <div className="presets">{views.map((item) => <button key={item.id} className={view === item.id ? "on" : ""} onClick={() => setView(item.id)}>{item.label}</button>)}</div>
          </div>
          <div className="status"><span>● SCENE GRAPH ACTIVE</span><span>{asset.code} · {asset.domain}</span><span>METERS</span><span>{fps} FPS</span></div>
        </section>

        <aside className="panel inspector">
          <div className="paneltitle"><span><SlidersHorizontal size={14} /> SYSTEM INSPECTOR</span><small>LIVE</small></div>
          <div className="profile"><Box size={22} /><span><b>{asset.code}</b><small>{asset.name}</small></span></div>
          <label>SELECTED COMPONENT</label><p className="selected">{selectedPart ?? selected}</p>
          <label>PLATFORM PROFILE</label>
          <p className="prop">DOMAIN <b>{asset.domain}</b></p>
          <p className="prop">RENDER <b>{display.toUpperCase()}</b></p>
          <p className="prop">CAMERA <b>{camera.toUpperCase()}</b></p>
          <p className="prop">SIMULATION <b>{simulation ? "RUNNING" : "STANDBY"}</b></p>
          <label>COMPONENT INSPECTION · CONCEPTUAL</label>
          <p className="prop">MATERIAL <b>PBR ALLOY / COMPOSITE</b></p>
          <p className="prop">MASS <b>NOT SPECIFIED</b></p>
          <p className="prop">REFERENCE ENVELOPE <b>{domain === "maritime" ? "34.0 × 7.6 m" : "13.2 × 12.5 m"}</b></p>
          <p className="prop">PROPULSION <b>VISUAL DEMO</b></p>
          <p className="prop">SENSOR STATE <b>ILLUSTRATIVE</b></p>
          <label>LAB STATUS</label>
          <p className="disclaimer">Student portfolio demonstrator. Synthetic telemetry and visual-only scenarios. Not connected to operational systems.</p>
        </aside>
      </div>

      <div className="simdock">
        <span className={simulation ? "pulse" : ""} />
        <div><b>{simulation ? "SCENARIO ACTIVE" : "SIMULATION CONTROL"}</b><small>{simulation ? "VISUAL SCENARIO · " + time : "READY TO INITIALIZE"}</small></div>
        <button className={simulation ? "pause" : ""} onClick={() => { setSimulation(!simulation); if (!simulation) setSeconds(0); }}>
          {simulation ? <Pause size={16} /> : <Play size={16} />} {simulation ? "PAUSE SCENARIO" : "INITIALIZE SIMULATION"}
        </button>
        <em>TRAINING ENVIRONMENT · NON-OPERATIONAL</em>
      </div>

      <nav className="mobilenav">
        <button onClick={() => setDrawer("library")}><Menu />Portfolio</button>
        <button onClick={() => setDrawer(null)}><Maximize2 />Viewport</button>
        <button onClick={() => setDrawer("inspector")}><Settings2 />Inspector</button>
      </nav>
      {activeProject && (
        <div className="project-overlay" onClick={() => setActiveProject(null)}>
          <section className="project-dialog" role="dialog" aria-modal="true" aria-labelledby="project-dialog-title" onClick={(event) => event.stopPropagation()}>
            <div className="project-dialog-top">
              <span>STUDENT PROJECT PORTFOLIO / PROJECT {activeProject.code}</span>
              <button type="button" onClick={() => setActiveProject(null)} aria-label="Close project details"><X size={17} /></button>
            </div>
            <div className="project-dialog-heading">
              <div><small>{activeProject.type}</small><h2 id="project-dialog-title">{activeProject.name}</h2></div>
              <span className="project-status">{activeProject.status}</span>
            </div>
            <p className="project-summary">{activeProject.summary}</p>
            <div className="project-dialog-grid">
              <div><label>RESEARCH & ENGINEERING FOCUS</label>{activeProject.focus.map((item) => <p className="focus-item" key={item}><i />{item}</p>)}</div>
              <div><label>TECHNOLOGY AREAS</label><p className="technology-list">{activeProject.technologies}</p><label>PORTFOLIO NOTE</label><p className="technology-list">Academic and independent work in progress. Scope and implementation evolve as the project develops.</p></div>
            </div>
            <div className="project-dialog-footer"><span>ACADEMIC & INDEPENDENT ENGINEERING</span><button type="button" onClick={() => setActiveProject(null)}>BACK TO WORKSPACE</button></div>
          </section>
        </div>
      )}
      {drawer && (
        <div className="shade" onClick={() => setDrawer(null)}>
          <div className="drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawhead">{drawer === "library" ? "Student portfolio & platform registry" : "System inspector"}<button onClick={() => setDrawer(null)}><X /></button></div>
            {drawer === "library" ? (
              <>
                <div className="drawer-section">STUDENT PROJECTS</div>
                {portfolioProjects.map((project) => (
                  <button className="drawproject" key={project.code} type="button" onClick={() => { setDrawer(null); setActiveProject(project); }}>
                    <span><b>{project.name}</b><small>{project.description}</small></span><em>VIEW ↗</em>
                  </button>
                ))}
                <div className="drawer-section">PLATFORM REGISTRY</div>
                {assets.map((item) => {
                  const Icon = item.icon;
                  return <button className="drawasset" key={item.id} onClick={() => choose(item.id)}><Icon /><span><b>{item.code}</b><small>{item.name}</small></span></button>;
                })}
                <AssemblyTree />
              </>
            ) : <><b>{asset.code} · {asset.name}</b><p>{selectedPart ?? selected}</p></>}
          </div>
        </div>
      )}
    </main>
  );
}
