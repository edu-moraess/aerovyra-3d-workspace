# AEROVYRA — 3D Engineering Workspace
Fase 1: fundação de um visualizador 3D CAD responsivo com React, TypeScript strict, Vite, Three.js e React Three Fiber.

## Incluído
- Caça genérico monomotor procedural, com malha por componente selecionável.
- Órbita, zoom e pan pelo OrbitControls.
- Grade e eixos XYZ.
- Câmeras perspectiva e ortográfica.
- Vistas ISO, topo, base, frente, traseira e laterais.
- Alternância inicial entre sólido e wireframe (em evolução).
- Interface adaptável com gavetas móveis.
- Deploy automático no GitHub Pages.

## Desenvolvimento
Node.js 22+
```bash
npm install
npm run build
npm test
npm run dev
```

## Publicação
O workflow em `.github/workflows/deploy.yml` publica o diretório `dist` no GitHub Pages. Em Settings → Pages, selecione GitHub Actions como fonte. URL esperada: https://edu-moraess.github.io/aerovyra-3d-workspace/

## Controles
Um dedo / botão esquerdo: orbitar. Dois dedos: pan/gesto combinado padrão do OrbitControls. Pinça/roda: zoom. Toque ou clique em componente: seleciona. Use os atalhos para vistas padrão.

## Limites desta fase
O modelo é visual e genérico, não representa uma aeronave real nem possui fidelidade aerodinâmica. Medições CAD, destaque visual robusto, gizmo 3D completo, modos de corte e simulação estão fora do escopo da Fase 1. A física não está implementada.
