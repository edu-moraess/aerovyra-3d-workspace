import type { TelemetrySample } from "../../store/workspaceStore";

function formatTimestamp(value: string): string {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "INVALID TIMESTAMP" : date.toISOString();
}

export default function ProvenanceDisclosure({ sample }: { sample: TelemetrySample }) {
  const provenance = sample.provenance;
  return (
    <details className="metric-provenance">
      <summary>
        <span className={`origin-badge ${sample.origin}`}>{sample.origin}</span>
        <span>DATA PROVENANCE</span>
        <span className="provenance-validation">{provenance.validationStatus}</span>
      </summary>
      <div className="metric-provenance-grid">
        <span>Source ID</span><strong>{provenance.sourceId}</strong>
        <span>Source type</span><strong>{provenance.sourceType}</strong>
        <span>Schema</span><strong>{sample.schemaVersion}</strong>
        <span>Sequence</span><strong>{sample.sequence}</strong>
        <span>Created</span><strong>{formatTimestamp(provenance.createdAt)}</strong>
        <span>Received</span><strong>{formatTimestamp(provenance.receivedAt)}</strong>
        {provenance.description && <p>{provenance.description}</p>}
      </div>
    </details>
  );
}
