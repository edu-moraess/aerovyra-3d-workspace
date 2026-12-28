# AEROVYRA Defense & Maritime Simulation Lab
## Architecture Baseline 1.0

- **Status:** Baseline de arquitetura para implementação incremental
- **Data:** 2026-12-28
- **Versão:** 1.0
- **Repositório:** edu-moraess/aerovyra-3d-workspace
- **Branch:** main
- **Escopo:** visualização 3D, engenharia, dados científicos e simulação demonstrativa multidomínio

---

## 1. Propósito e autoridade

Este documento estabelece a arquitetura-alvo do AEROVYRA. Define fronteiras de domínio, camadas de visualização, contratos de dados, requisitos rastreáveis, estratégia de implementação, critérios de aceite e governança de mudanças.

A baseline é normativa para novas funcionalidades: uma entrega não deve introduzir um subsistema isolado que contradiga os contratos, a semântica dos dados ou os princípios de interação aqui definidos.

**Esta especificação não declara que todas as capacidades já estão implementadas.** A seção 3 registra a situação observada no repositório na data de referência. TRL 6–7 é uma direção de evolução, não uma classificação atualmente comprovada. A maturidade depende de integração representativa, verificação, validação e evidências em ambiente relevante.

### 1.1 Objetivos

1. Visualizar plataformas aeroespaciais e marítimas em 3D com hierarquia semântica.
2. Integrar geometria, metadados, estado temporal e resultados científicos.
3. Explicar origem, unidade, validade e limitações de cada dado.
4. Permitir inspeção técnica, reprodução de cenários sintéticos e comparação de configurações.
5. Demonstrar arquitetura de software, computação gráfica e visualização científica em portfólio acadêmico.

### 1.2 Não objetivos

- Não é sistema de comando e controle operacional.
- Não é sistema de direcionamento, seleção ou emprego de armamentos.
- Não calcula soluções de engajamento, envelopes de ameaça ou recomendações táticas.
- Não representa dados sintéticos como medições reais.
- Não substitui CAD profissional, FEA, CFD ou motor físico validado.
- Não declara desempenho de plataforma real sem fonte e validação.

---

## 2. Princípios arquiteturais

| ID | Princípio | Regra verificável |
|---|---|---|
| ARC-001 | Data before decoration | Toda métrica deve ter unidade, origem e estado de validação. |
| ARC-002 | One shared state | Viewport, HUD, inspector e timeline leem o mesmo estado de cenário. |
| ARC-003 | Domain separation | Domínio, adaptadores, renderização e UI permanecem desacoplados. |
| ARC-004 | Progressive disclosure | Informação essencial primeiro; detalhe técnico sob demanda. |
| ARC-005 | Honest fidelity | Geometria conceitual, dado ilustrativo e resultado validado são diferenciados. |
| ARC-006 | Graceful degradation | Falha de asset ou WebGL não pode resultar em tela branca sem recuperação. |
| ARC-007 | Mobile-aware | Controles, painéis e viewport permanecem utilizáveis em telas estreitas. |
| ARC-008 | Measurable performance | Otimizações são justificadas por profiling. |
| ARC-009 | Reproducibility | Cenários usam versão, seed, timestamp e configuração identificáveis. |
| ARC-010 | Traceability | Requisitos têm IDs, critérios de aceite e evidência de teste. |

---

## 3. Baseline do estado atual observado

A árvore e os arquivos da branch main foram consultados em 2026-12-28. O repositório contém React, TypeScript, Vite, Three.js/R3F, Zustand, geradores procedurais, contratos de plataforma, registry e validação básica.

### 3.1 Capacidades presentes no código

| Área | Evidência observada | Estado |
|---|---|---|
| Build frontend | Vite + TypeScript | Presente; build não executado nesta revisão |
| Renderização 3D | src/core/Scene.tsx | Implementação inicial |
| Aeronave procedural | src/models/generators/Fighter.tsx | Conceitual |
| Geradores adicionais | NavalVessel.tsx e PlatformModels.tsx | Presentes; fidelidade não validada |
| Carregamento GLB/GLTF | src/models/loaders/GLBModel.tsx | Adaptador presente |
| Estado de workspace | src/store/workspaceStore.ts | Inicial |
| Contratos | src/domain/platforms/contracts.ts | Presentes |
| Catálogo | src/domain/platforms/registry.ts | Quatro entradas conceituais |
| Validação | src/data/validation/platformValidation.ts | Validação inicial |
| Teste unitário | tests/measurement.test.ts | Arquivo presente; execução não confirmada |
| UI | src/ui/App.tsx e src/styles.css | Interface inicial |

### 3.2 Registry atual

- FX-01: demonstrador procedural de aeronave.
- UAV-02: demonstrador aéreo não tripulado.
- NV-01: demonstrador de embarcação de superfície.
- USV-03: demonstrador marítimo não tripulado.

As entradas observadas usam origem illustrative e fidelidade conceptual. Os sensores são placeholders; não há feed físico conectado. A presença de uma entrada no catálogo não comprova que o respectivo modelo tenha fidelidade visual, hierarquia completa ou comportamento validado.

### 3.3 Lacunas confirmadas

- Sem integração com motor externo de simulação física.
- Sem telemetria física ou sensor fusion real conectados.
- Sem evidência de resultados FEA/CFD integrados.
- Sem comprovação de timeline sincronizada de ponta a ponta.
- Sem comprovação de Explain Mode completo.
- Sem benchmark reproduzível de FPS, latência ou memória.
- Sem evidência de teste visual automatizado em dispositivos móveis.
- Sem evidência de que as quatro plataformas tenham geometria de qualidade de produção.

**Regra de comunicação:** “implementado” exige código existente e verificado; “parcial” indica implementação incompleta; “planejado” indica capacidade especificada; “validado” exige evidência de teste registrada.

---

## 4. Contexto e arquitetura lógica

### 4.1 Contexto

O AEROVYRA recebe definições de plataforma, assets 3D, dados de cenário e resultados de análise. Adaptadores normalizam essas fontes em contratos internos. O núcleo de domínio mantém identidade e semântica. O estado temporal alimenta as camadas de visualização. A UI permite selecionar, inspecionar e reproduzir conteúdo.

Fontes externas futuras devem ser isoladas atrás de adaptadores. O renderer não deve conhecer protocolos proprietários de sensores ou simuladores.

### 4.2 Camadas lógicas

1. **Presentation:** shell, HUD, painéis, controles e acessibilidade.
2. **Workspace orchestration:** seleção, layout, modos e comandos do usuário.
3. **Visualization:** geometria, estado dinâmico, contexto, sensores e explicabilidade.
4. **Domain model:** plataformas, componentes, sensores, cenários e unidades.
5. **Data services:** validação, provenance, timeline, cache e adapters.
6. **External integrations:** GLB/GLTF, fontes de cenário e motores externos autorizados.

### 4.3 Fluxo de dados

External source → Adapter → Schema validation → Domain state → Timeline/state store → Visualization layers → UI.

O fluxo inverso é restrito a comandos de apresentação e manipulação do workspace. A camada visual não altera silenciosamente a fonte de dados.

### 4.4 Separação de estado

- **Domain state:** definições estáticas de plataforma e componentes.
- **Scenario state:** cenário, relógio, eventos e condições sintéticas.
- **Telemetry state:** amostras temporais e qualidade.
- **View state:** câmera, seleção, visibilidade de camadas e painéis.
- **UI state:** menus, diálogos, tooltips e preferências temporárias.

Dados de alta frequência não devem provocar renderizações React globais em cada amostra. Usar buffers, selectors e atualização imperativa controlada do objeto 3D quando necessário.

---

## 5. Arquitetura de visualização multi-camada

Cada camada é independente, ativável e vinculada ao mesmo timestamp e referencial espacial.

### 5.1 L1 — Geometry & Structure

**Objetivo:** inspeção de geometria, componentes e relações de montagem.

- **VIS-GEO-001 (Must):** importar GLB/GLTF e preservar nomes de nós estáveis.
- **VIS-GEO-002 (Must):** mapear nós visuais a IDs semânticos do catálogo.
- **VIS-GEO-003 (Must):** selecionar, destacar, ocultar e restaurar componentes.
- **VIS-GEO-004 (Should):** LOD por tamanho projetado e distância.
- **VIS-GEO-005 (Should):** transparência seletiva e wireframe por componente.
- **VIS-GEO-006 (Could):** seção transversal e exploded view didática.

**Aceite:** todo componente principal deve ser selecionável; a seleção deve sobreviver à troca de modo; nós sem mapeamento aparecem como unmapped, não desaparecem silenciosamente.

### 5.2 L2 — Engineering & Scientific Results

**Objetivo:** associar propriedades físicas e resultados de análise à geometria.

- **VIS-ENG-001 (Must):** exibir propriedades com unidade, referencial, origem e validação.
- **VIS-ENG-002 (Must):** mostrar CG somente com dado válido; caso contrário, unavailable.
- **VIS-ENG-003 (Should):** importar resultados científicos com escala, unidade, timestamp e metadados de método.
- **VIS-ENG-004 (Should):** associar resultados a nós, regiões ou malhas de referência.
- **VIS-ENG-005 (Could):** visualização de malha, deslocamento e mapas escalares validados.

Não fabricar stress, strain, CFD, massa, CG ou propriedades materiais para preencher painéis. Dado demonstrativo deve estar marcado como illustrative.

### 5.3 L3 — Sensors & Observability

**Objetivo:** explicar sensores catalogados e estado dos dados de percepção.

- **VIS-SEN-001 (Must):** associar cada sensor a componente e referencial.
- **VIS-SEN-002 (Must):** exibir tipo, estado, timestamp, origem e qualidade.
- **VIS-SEN-003 (Should):** representar FOV/volume de cobertura apenas com parâmetros documentados ou explicitamente sintéticos.
- **VIS-SEN-004 (Should):** demonstrar oclusão geométrica em cenas didáticas.
- **VIS-SEN-005 (Could):** comparar fontes de observação em visualizações explicativas.

Esta camada é para visualização de sensores, observabilidade e qualidade de dados. Não incluir recomendações de emprego, aquisição de alvos ou cálculos de engajamento.

### 5.4 L4 — Kinematics & Time

**Objetivo:** reproduzir estados temporais de plataformas em cenários demonstrativos.

- **VIS-DYN-001 (Must):** distinguir posição, atitude, velocidade e taxa angular.
- **VIS-DYN-002 (Must):** mostrar unidade, referencial, timestamp e qualidade.
- **VIS-DYN-003 (Must):** sincronizar viewport, HUD, inspector e timeline.
- **VIS-DYN-004 (Should):** trilha histórica com janela temporal configurável.
- **VIS-DYN-005 (Could):** faixa de incerteza de estimativas científicas importadas, sem apresentar estimativa como certeza.

A baseline não define autopiloto, guidance, navegação de missão ou controle de plataforma.

### 5.5 L5 — Domain & Scenario Context

**Objetivo:** contextualizar plataformas em cenários aéreos, marítimos e não tripulados.

- **VIS-CTX-001 (Must):** identificar domínio e tipo da plataforma.
- **VIS-CTX-002 (Must):** apresentar ambiente e cenário com origem e timestamp.
- **VIS-CTX-003 (Should):** exibir múltiplas plataformas em cena com identificação e estado.
- **VIS-CTX-004 (Could):** camadas geoespaciais e condições ambientais importadas.

Elementos de cenário devem ser sintéticos ou dados abertos autorizados. Não representar zonas de engajamento, envelopes de ameaça ou instruções táticas.

### 5.6 L6 — Explainability & Annotation

**Objetivo:** tornar o modelo autoexplicativo e auditável.

- **VIS-XAI-001 (Must):** callouts ancorados a componentes com explicação curta.
- **VIS-XAI-002 (Must):** expor origem e limitações de cada métrica relevante.
- **VIS-XAI-003 (Must):** Explain Mode guiado por conteúdo versionado.
- **VIS-XAI-004 (Should):** anotações persistentes associadas a plataforma, componente e timestamp.
- **VIS-XAI-005 (Could):** exportação de relatório de inspeção.

Explicações de trade-off precisam de fonte de engenharia ou devem ser rotuladas como rationale conceitual.

---

## 6. HMI, navegação e interação

### 6.1 Layout responsivo

**Desktop:** registry e filtros à esquerda; viewport 3D central; inspector à direita; timeline inferior; HUD contextual sobre o viewport.

**Mobile:** viewport ocupa a maior área útil; ações primárias em barra dedicada e afastada dos controles de câmera; registry e inspector em drawers não simultâneos; timeline recolhível; alvos de toque com dimensão mínima recomendada de 44 CSS px; safe areas respeitadas. Nenhum botão flutuante pode cobrir navegação, câmera ou ação de inicialização.

### 6.2 Modos

- **Engineering:** geometria, componentes e propriedades.
- **Sensor & Data:** sensores, qualidade e proveniência.
- **Explain:** sequência pedagógica.
- **Comparative:** comparação de metadados e geometrias.
- **Scenario Playback:** reprodução de cenário sintético.

Os modos são presets de visibilidade e layout, não aplicações separadas.

### 6.3 Progressive disclosure

- **L1 Essential:** identidade, estado, timestamp e alertas de qualidade.
- **L2 Engineering:** propriedades, componentes e metadados.
- **L3 Scientific:** método, unidade, incerteza, proveniência e versão do schema.

### 6.4 Seleção e inspector

A seleção segue Plataforma → Sistema → Subsistema → Componente → Feature. Cada nó tem ID estável, parentId e vínculo explícito com meshNode. O inspector não deve inferir identidade pelo nome visual.

### 6.5 Acessibilidade e feedback

- Não usar cor como único indicador.
- Contraste de texto adequado.
- Navegação por teclado no desktop.
- Estados focus/selected/disabled claros.
- Respeitar prefers-reduced-motion.
- Animações curtas e funcionais.
- Mensagens de erro com ação de recuperação.

---

## 7. Design system

### 7.1 Tokens de cor

| Token | Valor | Uso |
|---|---|---|
| color.canvas | #0A1118 | Fundo principal |
| color.surface | #172630 | Painéis |
| color.surfaceRaised | #203642 | Superfície elevada |
| color.info | #54C5D8 | Informação e seleção |
| color.normal | #4BC69B | Estado normal |
| color.warning | #E8A94E | Atenção |
| color.critical | #E45F68 | Falha crítica |
| color.textPrimary | #E8F0F3 | Texto principal |
| color.textMuted | #9BAEB7 | Metadados |

### 7.2 Tipografia

- Inter: navegação, títulos, explicações e corpo.
- IBM Plex Mono: IDs, métricas, coordenadas, unidades e timestamps.
- Valores tabulares com alinhamento consistente.
- Metadados não devem competir com o nome da plataforma.

### 7.3 Movimento e profundidade

Glassmorphism limitado a HUD e overlays transitórios. Painéis permanentes mantêm opacidade suficiente para leitura. Edge lighting reservado à seleção e ao foco. Transições respeitam redução de movimento.

---

## 8. Contratos de dados

Os contratos atuais em src/domain/platforms/contracts.ts são a base da evolução. Compatibilidade deve ser mantida ou alterada por migração versionada.

### 8.1 Entidades principais

- **PlatformDefinition:** identidade, tipo, domínio, modelo, componentes, sensores, propriedades e proveniência.
- **ComponentDefinition:** identidade semântica, parentId, meshNode, categoria e propriedades.
- **SensorDefinition:** identidade, componente associado, tipo, pose, parâmetros declarados, estado e proveniência.
- **TelemetrySample:** amostra temporal, sequência, unidades, referencial, origem e qualidade.
- **ProvenanceRecord:** origem, fonte, timestamps, schemaVersion e validação.
- **ScenarioDefinition (a criar):** ID, versão, seed, duração, participantes, eventos e condições ambientais sintéticas.
- **TimelineEvent (a criar):** ID, timestamp, tipo, referência e descrição.
- **Annotation (a criar):** ID, autor, alvo semântico, timestamp e conteúdo.

### 8.2 Regras de schema

1. Todo payload externo é unknown até ser validado.
2. Todo timestamp documenta sua semântica: epoch ms ou ISO 8601 UTC.
3. Todo vetor declara referencial e unidade.
4. Ângulos declaram graus ou radianos.
5. Euler e quaternion são diferenciados por discriminador explícito.
6. Campos opcionais ausentes não são substituídos por zero.
7. Dado inválido não atualiza o último estado válido sem registrar a falha.
8. Mudanças de schema exigem versionamento e testes de migração.
9. IDs são estáveis; nomes são rótulos mutáveis.
10. Proveniência acompanha o dado até a UI e exportação.

### 8.3 Coordenadas

Documentar transformações entre:
- BODY: referencial local da plataforma.
- ENU: East-North-Up.
- NED: North-East-Down.
- WORLD: referencial da cena Three.js.

Transformações ficam centralizadas em módulo testado. Não realizar conversões implícitas dentro de componentes visuais. Orientação da câmera e convenção de eixos da cena são documentadas separadamente.

### 8.4 Proveniência e confiança

**origin:**
- measured: medido por fonte real identificada.
- simulated: produzido por motor ou processo de simulação identificado.
- illustrative: criado para demonstração visual ou de UI.

**validationStatus:**
- valid: passou validação definida.
- warning: utilizável com ressalvas explícitas.
- invalid: rejeitado.
- unavailable: dado não fornecido.

Confidence não é sinônimo de precisão. Deve haver definição de semântica e método antes de ser exibida como probabilidade.

---

## 9. Arquitetura de software e módulos

Estrutura-alvo incremental:

~~~text
src/
  app/
    App.tsx
    providers/
    routes/
  core/
    scene/
    camera/
    rendering/
    picking/
    performance/
  domain/
    platforms/
    components/
    sensors/
    scenarios/
    annotations/
  data/
    schemas/
    adapters/
    validation/
    provenance/
    streaming/
    cache/
  visualization/
    geometry/
    engineering/
    sensors/
    dynamics/
    context/
    explainability/
  simulation/
    scenario/
    timeline/
    playback/
  ui/
    shell/
    registry/
    hud/
    panels/
    inspector/
    timeline/
    controls/
  store/
    domainStore.ts
    scenarioStore.ts
    telemetryStore.ts
    viewStore.ts
  styles/
    tokens.css
    theme.css
tests/
  unit/
  integration/
  visual/
~~~

A reorganização será feita por extração incremental, não por migração massiva em uma única alteração.

### 9.1 Stack

- React 18 e TypeScript strict para interface e contratos.
- Vite para build e desenvolvimento.
- Three.js e React Three Fiber para renderização.
- Drei para utilitários de cena e controles.
- Zustand para estado de workspace e seleção.
- GLB/GLTF para assets.
- Vitest para testes unitários e integração.
- Playwright futuro para smoke tests visuais e responsivos.

Web Workers serão usados para parsing ou processamento que afete o thread principal. Instancing, GPU picking, occlusion culling e WebGPU só serão adotados após profiling demonstrar necessidade.

### 9.2 Responsabilidades

- UI não calcula física.
- Renderer não interpreta protocolo externo.
- Adapter não desenha componentes.
- Domain model não depende de React.
- Store não deve se tornar depósito de objetos Three.js não serializáveis.
- Assets não são a única fonte de identidade semântica; IDs permanecem no catálogo.

---

## 10. Desempenho e resiliência

### 10.1 Métricas

Registrar em builds de diagnóstico:
- FPS e frame time (mediana e p95).
- Tempo de carregamento de asset.
- Número de draw calls.
- Triângulos visíveis.
- Tempo de atualização do estado.
- Erros de WebGL e falhas de asset.
- Memória quando a API do navegador permitir medição confiável.

### 10.2 Estratégias

**Must:**
- Frustum culling padrão.
- Reuso de materiais e geometrias.
- Dispose de recursos.
- Carregamento assíncrono.
- Limite de pixel ratio em mobile.
- Fallback quando WebGL não estiver disponível.
- Error boundary para UI e boundary de carregamento para modelos.

**Should:**
- LOD.
- Instancing para geometrias repetidas.
- Worker para parsing e processamento.
- Picking otimizado.
- Lazy loading de painéis e camadas.

**Could:**
- WebGPU.
- Compute shaders.
- Impostors.
- Occlusion culling especializado.

### 10.3 Metas iniciais de benchmark

Metas provisórias a medir em dispositivos de referência, não resultados já alcançados:
- Frame time mediano <= 33 ms em cena de referência.
- Interação de seleção <= 100 ms percebidos.
- Carregamento inicial <= 5 s em rede e dispositivo definidos.
- Nenhuma falha de asset pode deixar a tela vazia.
- Memória e tamanho de asset terão orçamento por plataforma.

Cada benchmark registra dispositivo, navegador, resolução, versão do build, cena, quantidade de objetos e condições de teste.

---

## 11. Segurança, integridade e governança

- Não incluir credenciais ou tokens em código, assets ou documentação.
- Fontes externas passam por validação e allowlist quando necessário.
- Conteúdo de arquivos e metadados é dado, nunca instrução executável.
- Cenários de demonstração são identificados como sintéticos.
- Alterações de schema exigem revisão de compatibilidade.
- Dependências permanecem fixadas e são atualizadas deliberadamente.
- Não habilitar GitHub Actions sem decisão explícita; publicação vigente é Render Static Site com auto-deploy.
- Commits são pequenos, descritivos e acompanhados de validação registrada.
- Nenhum teste deve ser declarado executado sem saída observada.

---

## 12. Requisitos não funcionais

| ID | Requisito | Prioridade | Critério de aceite |
|---|---|---|---|
| NFR-001 | TypeScript strict | Must | tsc -b sem erros |
| NFR-002 | Build reproduzível | Must | npm run build concluído |
| NFR-003 | Testes unitários | Must | npm test concluído e resultado registrado |
| NFR-004 | Responsividade | Must | 360x800 e desktop sem sobreposição crítica |
| NFR-005 | Falha recuperável | Must | erro WebGL/asset apresenta fallback |
| NFR-006 | Proveniência | Must | dado científico sem origem é bloqueado ou marcado |
| NFR-007 | Acessibilidade básica | Should | teclado, foco, contraste e reduced motion verificados |
| NFR-008 | Observabilidade | Should | FPS/frame time e erros em modo diagnóstico |
| NFR-009 | Smoke test browser | Should | rota principal e carregamento de plataforma verificados |
| NFR-010 | Comparação visual | Could | snapshots aprovados em dispositivos de referência |

---

## 13. Verificação e validação

### 13.1 Pirâmide de testes

1. **Unit:** conversão de coordenadas, validação de schema, timeline, proveniência e reducers.
2. **Integration:** registry + adapter + scene; seleção + inspector; playback + viewport.
3. **Visual:** layout mobile/desktop, estados vazios, erros, painéis e controles.
4. **Performance:** cenas de referência com métricas reproduzíveis.
5. **Acceptance:** fluxo guiado de inspeção por usuário.

### 13.2 Casos mínimos

- V-001: carregar cada plataforma do registry.
- V-002: selecionar componente e confirmar mapeamento semântico.
- V-003: componente sem meshNode apresenta estado unmapped.
- V-004: dado illustrative é distinguível de measured.
- V-005: timestamp inválido é rejeitado.
- V-006: vetor sem unidade/referencial não alimenta camada científica.
- V-007: timeline mantém painéis no mesmo instante.
- V-008: falha de GLB apresenta erro recuperável.
- V-009: ausência de WebGL apresenta fallback.
- V-010: controles mobile não se sobrepõem à navegação ou câmera.
- V-011: ocultar/restaurar componente não altera identidade semântica.
- V-012: cenário reproduzido com mesma versão e seed mantém sequência determinística.

---

## 14. Roadmap e gates

### Phase 0 — Baseline & audit
**Objetivo:** congelar arquitetura, inventariar capacidades e estabelecer validação.

Gate:
- Baseline versionada.
- Matriz de requisitos.
- Build e testes executados.
- Estado do deploy identificado.

### Phase 1 — Workspace foundation
**Objetivo:** experiência de workspace profissional e resiliente.

Escopo:
- Layout desktop/mobile.
- Registry de plataformas.
- Viewport e controles.
- Seleção semântica.
- Inspector básico.
- Estados vazios, erro e fallback.

Gate:
- Fluxos essenciais funcionam em mobile e desktop.
- Nenhuma tela branca em falhas esperadas.
- Build e testes passam.

### Phase 2 — Geometry quality
**Objetivo:** qualidade de modelos e hierarquia.

Escopo:
- Melhorar assets procedurais e/ou importar GLB/GLTF de qualidade.
- Hierarquia semântica.
- Isolamento, transparência e LOD inicial.
- Validação de nós e materiais.

Gate:
- Componentes principais selecionáveis.
- Modelo enquadrado e legível.
- Origem e fidelidade declaradas.

### Phase 3 — Data & engineering
**Objetivo:** contratos, proveniência, propriedades e sincronização.

Escopo:
- ScenarioDefinition e TimelineEvent.
- Adapters e validação.
- Estado temporal.
- Painel de engenharia.
- Timeline sincronizada.

Gate:
- Dados inválidos rejeitados.
- Origem e unidade visíveis.
- Playback reproduzível.

### Phase 4 — Scientific visualization & explainability
**Objetivo:** camadas de sensores, resultados científicos importados e Explain Mode.

Gate:
- Todas as camadas declaram origem e limitações.
- Nenhum dado demonstrativo se apresenta como medição.
- Explicações possuem metadados de fonte.

### Phase 5 — External simulation integration
**Objetivo:** integração com motores e fontes externas aprovadas por adaptadores.

Gate:
- Contratos versionados.
- Testes de integração.
- Proveniência ponta a ponta.
- Testes de estabilidade e performance em ambiente definido.

---

## 15. Definition of Done

Uma funcionalidade só é concluída quando:
1. requisito e prioridade estão identificados;
2. contrato e unidade estão documentados;
3. estados loading, empty, error e unavailable existem;
4. comportamento desktop e mobile foi verificado;
5. testes relevantes foram executados;
6. impacto de performance foi medido quando aplicável;
7. documentação foi atualizada;
8. build de produção foi concluído;
9. deploy foi confirmado e URL testada, quando aplicável;
10. limitações restantes estão registradas.

Código enviado não equivale a funcionalidade validada. Deploy live não equivale a experiência validada em dispositivo.

---

## 16. Decisões arquiteturais

| ID | Decisão | Justificativa |
|---|---|---|
| ADR-001 | Manter React + TypeScript + Three.js/R3F | Reutilizar base atual e evitar reescrita prematura |
| ADR-002 | Registry data-driven | Separar identidade da plataforma da implementação visual |
| ADR-003 | Proveniência obrigatória | Evitar confusão entre dado real, simulado e ilustrativo |
| ADR-004 | Timeline como relógio compartilhado | Consistência temporal entre camadas |
| ADR-005 | Renderização em camadas | Inspeção e progressive disclosure |
| ADR-006 | Render Static Site | Publicação simples do frontend; backend futuro separado |
| ADR-007 | Não depender de GitHub Actions | Respeitar decisão do projeto; auto-deploy Render permanece |
| ADR-008 | WebGPU após profiling | Evitar complexidade sem benefício comprovado |

---

## 17. Riscos e mitigação

| Risco | Impacto | Mitigação |
|---|---|---|
| Modelos procedurais com aparência amadora | Alto | Critério visual, referências, assets GLB e revisão por plataforma |
| Acoplamento UI/Three.js | Alto | Separação de stores e adapters |
| Dados sintéticos confundidos com reais | Crítico | Proveniência e rótulos semânticos obrigatórios |
| Timeline fora de sincronia | Alto | Clock único e testes de integração |
| Excesso de painéis | Médio | Progressive disclosure e testes de usabilidade |
| Queda de FPS em mobile | Alto | LOD, pixel ratio, profiling e budgets |
| Asset quebrado gera tela branca | Alto | Error boundaries, fallback e smoke tests |
| Escopo excessivo | Alto | Gates por fase e Definition of Done |

---

## 18. Glossário

- **Digital Twin:** representação digital conectada a dados de entidade física, com fidelidade e validação explicitadas.
- **Illustrative:** conteúdo sintético usado para demonstrar visual ou interação.
- **Measured:** dado obtido de fonte de medição identificada.
- **Simulated:** dado produzido por modelo ou motor identificado.
- **LOD:** Level of Detail.
- **FOV:** Field of View.
- **FEA:** Finite Element Analysis.
- **CFD:** Computational Fluid Dynamics.
- **Provenance:** histórico de origem, transformação e validação de um dado.
- **Scenario:** conjunto versionado de condições e eventos reproduzíveis.
- **Explainability:** capacidade de explicar significado, origem e limitações de uma representação.

---

## 19. Controle de mudanças

Esta baseline é a referência 1.0. Mudanças de escopo, contratos ou arquitetura devem:
- citar o ID do requisito afetado;
- explicar motivo e impacto;
- preservar compatibilidade ou definir migração;
- atualizar testes e critérios de aceite;
- atualizar a versão deste documento quando alterar decisões normativas.

**Fim do Architecture Baseline 1.0.**
