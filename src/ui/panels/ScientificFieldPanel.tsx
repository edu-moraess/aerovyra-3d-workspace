import { useState } from "react";
import { useScientificFieldStore } from "../../store/scientificFieldStore";
import { parseScientificFieldFile } from "../../data/scientificField/scientificFieldImport";

export default function ScientificFieldPanel() {
  const dataset = useScientificFieldStore((state) => state.dataset);
  const setDataset = useScientificFieldStore((state) => state.setDataset);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const handleFile = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    setMessage("");
    try {
      const parsed = await parseScientificFieldFile(await file.text(), file.name);
      setDataset(parsed);
      setMessage("Checksum verified. Scientific field imported into this browser session.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Scientific field import failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="scientific-field-panel" aria-label="Scientific field import">
      <div className="scientific-field-import">
        <div>
          <strong>SCIENTIFIC FIELD IMPORT</strong>
          <small>JSON envelope · SHA-256 verified · session-only</small>
        </div>
        <label className="scientific-field-upload">
          {busy ? "VALIDATING…" : "IMPORT JSON"}
          <input
            type="file"
            accept=".json,application/json"
            disabled={busy}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              void handleFile(file);
              event.currentTarget.value = "";
            }}
          />
        </label>
      </div>
      {dataset ? (
        <div className="scientific-field-details">
          <div><small>FIELD</small><strong>{dataset.fieldName}</strong></div>
          <div><small>TYPE</small><strong>{dataset.valueType.toUpperCase()} · {dataset.association.toUpperCase()}</strong></div>
          <div><small>ENTITIES</small><strong>{dataset.entityCount.toLocaleString()}</strong></div>
          <div><small>UNITS</small><strong>{dataset.unit}</strong></div>
          <div><small>MESH NODE</small><strong>{dataset.meshId}</strong></div>
          <div><small>SOLVER</small><strong>{dataset.solver} {dataset.solverVersion}</strong></div>
          <div><small>ORIGIN</small><strong>{dataset.provenance.origin.toUpperCase()}</strong></div>
          <div><small>FRAME</small><strong>{dataset.coordinateFrame}</strong></div>
          <p>SHA-256 verified for the canonical values payload. {dataset.association === "vertex" ? "Vertex data can be visualized when mesh node and vertex count match the active model." : "Cell-associated data is validated and retained, but cell-to-face rendering is not enabled yet."}</p>
          <button type="button" onClick={() => { setDataset(null); setMessage("Imported field cleared from this session."); }}>CLEAR FIELD</button>
        </div>
      ) : (
        <p className="scientific-field-empty">No scientific field loaded. Import a supported JSON envelope to inspect its metadata and, when mesh compatibility permits, render a scalar field.</p>
      )}
      {message && <p className="scientific-field-message" role="status">{message}</p>}
      <p className="scientific-field-disclaimer">Imported values are not independently certified. A successful checksum confirms payload integrity, not solver validity or engineering accuracy.</p>
    </section>
  );
}
