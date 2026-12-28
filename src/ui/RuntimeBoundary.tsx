import { Component, type ErrorInfo, type ReactNode } from "react";

type RuntimeBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
  title?: string;
};

type RuntimeBoundaryState = {
  hasError: boolean;
};

export class RuntimeBoundary extends Component<RuntimeBoundaryProps, RuntimeBoundaryState> {
  state: RuntimeBoundaryState = { hasError: false };

  static getDerivedStateFromError(): RuntimeBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error("[AEROVYRA] Unhandled application rendering error", error, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.hasError) return this.props.children;
    if (this.props.fallback) return this.props.fallback;

    return (
      <main className="runtime-fallback" role="alert">
        <section className="runtime-fallback__panel">
          <span className="runtime-fallback__eyebrow">AEROVYRA · RUNTIME GUARD</span>
          <h1>{this.props.title ?? "Não foi possível renderizar o workspace."}</h1>
          <p>O ambiente encontrou uma falha inesperada. O restante da aplicação foi isolado para evitar uma tela vazia.</p>
          <button type="button" onClick={() => window.location.reload()}>Recarregar workspace</button>
        </section>
      </main>
    );
  }
}

export function WebGLUnavailable() {
  return (
    <main className="runtime-fallback" role="alert">
      <section className="runtime-fallback__panel">
        <span className="runtime-fallback__eyebrow">AEROVYRA · GRAPHICS CAPABILITY</span>
        <h1>WebGL não está disponível neste ambiente.</h1>
        <p>O navegador ou dispositivo não disponibilizou um contexto gráfico compatível. A visualização 3D foi desativada para evitar uma viewport em branco.</p>
        <ul>
          <li>Atualize o navegador e tente novamente.</li>
          <li>Verifique se a aceleração de hardware está habilitada.</li>
          <li>Teste em um navegador com suporte a WebGL.</li>
        </ul>
        <button type="button" onClick={() => window.location.reload()}>Verificar novamente</button>
      </section>
    </main>
  );
}
