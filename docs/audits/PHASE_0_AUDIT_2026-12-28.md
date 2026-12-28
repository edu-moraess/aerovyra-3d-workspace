# AEROVYRA — Phase 0 Architecture Audit
## Relatório de auditoria técnica

- **Data:** 2026-12-28
- **Baseline de referência:** Architecture Baseline 1.0
- **Repositório:** edu-moraess/aerovyra-3d-workspace
- **Branch auditada:** main
- **Commit da aplicação observado:** 9dcc2fc8e4118616f0a1054c2f2323ed6efa11ce
- **Deploy Render observado:** dep-dcp8ft0ae00c73fu87g0
- **Status do deploy:** live
- **Natureza:** revisão estática do código + evidência de build/deploy. Não equivale a teste de navegador ou validação física.

---

## 1. Resumo executivo

A aplicação tem uma base funcional de workspace 3D, registry multidomínio, quatro geradores conceituais, controles de câmera, estado de camadas e uma interface responsiva inicial. O último deploy consultado está **live** e os logs confirmam que `tsc -b && vite build` concluiu.

A implementação ainda não atende à baseline como ambiente de análise de engenharia. A simulação atual é uma animação demonstrativa, a seleção visual não está conectada integralmente à hierarquia semântica do registry, não há Error Boundary/fallback explícito no ponto de entrada, não há timeline de cenário e a qualidade geométrica permanece conceitual.

**Conclusão Phase 0:** arquitetura e inventário concluídos em revisão estática; gate de validação completa permanece **OPEN**, pois testes unitários, inspeção visual em navegador e validação mobile real não foram executados nesta auditoria.

## 2. Evidências de publicação e build

| Verificação | Evidência | Resultado |
|---|---|---|
| Deploy atual | Render deploy `dep-dcp8ft0ae00c73fu87g0` | LIVE |
| Commit publicado | `9dcc2fc8e4118616f0a1054c2f2323ed6efa11ce` | Identificado |
| TypeScript | Log executa `tsc -b` sem erro subsequente | Build passou |
| Vite | `✓ built in 3.77s` | Build passou |
| Testes Vitest | Não há evidência de `npm test` nos logs consultados | NÃO VERIFICADO |
| Navegador real | Ferramenta de navegação não conseguiu acessar a URL | NÃO VERIFICADO |
| Dispositivo móvel | Sem teste físico/visual automatizado disponível nesta revisão | NÃO VERIFICADO |

### 2.1 Alertas de build

O log do Render reporta:
- **6 vulnerabilidades** na árvore instalada: 3 moderadas e 3 críticas. A saída consultada não detalha os pacotes afetados; é necessário executar auditoria de dependências detalhada antes de propor atualizações.
- Bundle JavaScript principal de aproximadamente **1,007.47 kB minificado** (279.17 kB gzip), acima do limite de aviso de 900 kB configurado.
- O build continua concluindo com sucesso, mas a dimensão do bundle justifica code splitting e carregamento tardio de recursos 3D/painéis.

Não executar `npm audit fix --force` sem revisar a árvore de dependências e a compatibilidade das versões.

## 3. Matriz de conformidade resumida

Legenda: **PRESENTE** = existe código; **PARCIAL** = existe fundação, mas não atende ao aceite; **AUSENTE** = não encontrado na revisão; **NÃO VERIFICADO** = requer execução/teste.

| Requisito | Situação | Evidência / observação |
|---|---|---|
| ARC-002 estado compartilhado | PARCIAL | Zustand separa workspace e layer state; seleção fica em useState local na UI. |
| ARC-005 fidelidade honesta | PRESENTE | Registry usa provenance illustrative e metadata fidelity conceptual. |
| ARC-006 graceful degradation | AUSENTE | main.tsx monta App diretamente; não foi encontrado Error Boundary nem fallback explícito de WebGL/asset. |
| ARC-007 mobile-aware | PARCIAL | Media queries e drawer existem; viewport/telas reais não foram validados. |
| ARC-008 performance mensurável | PARCIAL | FPS estimado por requestAnimationFrame; sem frame time p95, draw calls ou benchmark reproduzível. |
| VIS-GEO-001 importação GLB/GLTF | PARCIAL | GLBModel usa useGLTF; não há fluxo de registry/asset com estado de erro demonstrado. |
| VIS-GEO-002 vínculo semântico | PARCIAL | Contrato meshNode e registry existem; seleção da cena retorna strings e não resolve ComponentDefinition de ponta a ponta. |
| VIS-GEO-003 seleção/isolamento | PARCIAL | Partes têm handlers de clique; não há evidência de highlight, hide/show por componente e restauração semântica. |
| VIS-ENG-001 propriedades com unidade/origem | PARCIAL | Contratos existem; inspector mostra principalmente estado de UI, sem painel de propriedades científicas. |
| VIS-ENG-002 CG validado | AUSENTE | Sem mass properties fornecidas no registry atual. |
| VIS-SEN-001/002 identidade e estado de sensor | PARCIAL | Registry contém placeholders; cena mostra marcadores esféricos. |
| VIS-SEN-003 cobertura/FOV | AUSENTE | Não há volume FOV implementado; contratos têm campo opcional. |
| VIS-DYN-001 estado cinemático | PARCIAL | A simulação anima pequena oscilação visual; não há estado temporal completo de pose/velocidade. |
| VIS-DYN-003 sincronização temporal | AUSENTE | Contador de segundos e telemetria fixa não formam uma timeline compartilhada. |
| VIS-CTX-001 domínio | PRESENTE | Registry e UI identificam os quatro demonstradores. |
| VIS-XAI-001 callouts | AUSENTE | Não foi encontrado sistema de callouts semânticos ancorados. |
| VIS-XAI-003 Explain Mode | AUSENTE | Camada está marcada planned no catálogo. |
| NFR-001 TypeScript strict | PRESENTE / BUILD PASS | Build atual executa tsc -b sem falha registrada. |
| NFR-002 build | PRESENTE / BUILD PASS | Vite concluiu no deploy atual. |
| NFR-003 testes unitários | NÃO VERIFICADO | Arquivo de teste existe, execução não confirmada. |
| NFR-004 responsividade | PARCIAL | CSS responsivo existe; precisa teste em 360×800 e desktop. |
| NFR-005 fallback | AUSENTE | Falhas WebGL e asset ainda não têm experiência recuperável comprovada. |
| NFR-008 observabilidade | PARCIAL | FPS aproximado exibido; faltam métricas de frame time e recursos. |
| NFR-009 smoke test | AUSENTE | Não há smoke test browser no repositório auditado. |

## 4. Achados técnicos priorizados

### A0-01 — Ausência de recuperação explícita para falhas de renderização
- **Severidade:** P0
- **Requisitos:** ARC-006, NFR-005
- **Evidência:** `src/main.tsx` monta `<App />` diretamente; não há boundary global visível nesse ponto.
- **Risco:** exceção de React, falha de carregamento ou indisponibilidade WebGL pode degradar para tela vazia ou mensagem não orientada.
- **Ação:** adicionar Error Boundary de aplicação, estado de erro de asset e detecção/fallback de WebGL; validar com falhas induzidas.

### A0-02 — Dependências com vulnerabilidades críticas reportadas
- **Severidade:** P0
- **Evidência:** Render npm install reportou 6 vulnerabilidades (3 moderate, 3 critical).
- **Risco:** dependências transitivas vulneráveis no bundle/build.
- **Ação:** coletar relatório detalhado de auditoria, mapear dependência direta/transitiva, atualizar seletivamente e repetir build/testes. Não usar atualização forçada sem análise.

### A0-03 — Bundle principal acima de 1 MB minificado
- **Severidade:** P1
- **Requisitos:** ARC-008
- **Evidência:** Render registrou 1,007.47 kB minificado / 279.17 kB gzip.
- **Risco:** carregamento inicial e custo de parse em dispositivos móveis.
- **Ação:** lazy load de viewport/modelos e painéis, separar chunks de dependências 3D, medir antes/depois.

### A0-04 — Estado de simulação é apenas animação demonstrativa
- **Severidade:** P1
- **Requisitos:** VIS-DYN-001, VIS-DYN-003, ARC-009
- **Evidência:** `src/ui/App.tsx` incrementa contador local; `src/core/Scene.tsx` e geradores aplicam oscilações senoidais quando simulation=true; valores de telemetria são fixos.
- **Risco:** aparência de telemetria operacional sem modelo temporal ou fonte de estado explícita.
- **Ação:** rotular como visual demo; criar ScenarioDefinition versionada, seed, clock e timeline determinística antes de ampliar os indicadores.

### A0-05 — Seleção visual não está integrada ao modelo semântico
- **Severidade:** P1
- **Requisitos:** VIS-GEO-002, VIS-GEO-003
- **Evidência:** handlers enviam nomes/string para selected; registry define IDs e meshNode, mas a UI não resolve a seleção em ComponentDefinition.
- **Risco:** inspector não pode apresentar hierarquia, propriedades e proveniência corretas; nomes de mesh tornam-se contrato frágil.
- **Ação:** centralizar seleção por componentId e criar adapter de mapeamento meshNode → componentId com relatório de nós não mapeados.

### A0-06 — Modelos procedurais são blockout conceitual
- **Severidade:** P1
- **Requisitos:** VIS-GEO-001 a VIS-GEO-003
- **Evidência:** PlatformModels.tsx usa cilindros, extrusões e blocos básicos; geometrias e proporções não foram validadas como CAD.
- **Risco:** o aspecto visual permanece próximo de protótipo/blockout, abaixo do objetivo de portfólio de alta fidelidade.
- **Ação:** estabelecer critérios visuais por asset, padronizar escala/orientação/pivô, usar assets originais GLB/GLTF com hierarquia semântica e fallback procedural claramente identificado.

### A0-07 — Camada de sensores é marcador, não visualização de sensor
- **Severidade:** P2
- **Requisitos:** VIS-SEN-001 a VIS-SEN-004
- **Evidência:** SensorMarkers renderiza esferas em posições do registry; não há volume FOV, orientação aplicada, estado visual diferenciado ou proveniência no inspector.
- **Ação:** primeiro apresentar sensor identity/status/origin; volumes ilustrativos só depois de definir convenção de coordenadas e parâmetros declarados.

### A0-08 — Catálogo de camadas mistura disponibilidade e execução
- **Severidade:** P2
- **Evidência:** layerDefinitions.ts declara layers como available/foundation/planned, mas disponibilidade do catálogo não garante que a camada esteja completa; physics e explainability estão planned.
- **Ação:** separar status de implementação (implemented/partial/planned) do status de habilitação e ligar cada layer a um componente/feature real.

### A0-09 — Documentação aponta para caminho incorreto da baseline
- **Severidade:** P2
- **Evidência:** README aponta para `docs/ARCHITECTURE_BASELINE_1.0.md`, enquanto o arquivo está em `docs/architecture/ARCHITECTURE_BASELINE_1.0.md`.
- **Ação:** corrigir link no README.

### A0-10 — Código de geradores duplicado/possivelmente não utilizado
- **Severidade:** P2
- **Evidência:** Scene importa PlatformModel de PlatformModels.tsx; Fighter.tsx e NavalVessel.tsx existem como geradores separados e não aparecem no fluxo principal revisado.
- **Ação:** confirmar referências globais antes de remover; consolidar ou documentar geradores ativos para reduzir divergência.

## 5. Priorização recomendada para Phase 1

1. **P0 — Resiliência:** Error Boundary, WebGL fallback, asset error/loading states.
2. **P0 — Segurança de dependências:** relatório detalhado e correção seletiva das 3 vulnerabilidades críticas reportadas.
3. **P1 — Performance:** code splitting e lazy loading; estabelecer baseline de bundle e carregamento.
4. **P1 — Semântica:** seleção por componentId, mapping auditável e inspector conectado ao registry.
5. **P1 — Cenário:** substituir o contador solto por ScenarioDefinition + clock/timeline determinística, mantendo os dados claramente illustrative.
6. **P1 — Geometria:** pipeline de assets GLB/GLTF e critério de qualidade visual por plataforma.
7. **P2 — Mobile:** validação real em viewport 360×800, safe areas, controles e sobreposições.
8. **P2 — Documentação:** corrigir caminho do Architecture Baseline no README.

## 6. Restrições de validação desta auditoria

- Não foi executado `npm test` nesta sessão.
- Não foi executado build local independente; foi utilizada a evidência do build no Render.
- A URL pública não pôde ser aberta pela ferramenta de navegação disponível.
- Não foi possível validar WebGL, toque, gestos, FPS real ou layout em dispositivo físico.
- Nenhuma métrica sintética foi tratada como telemetria real.
- Nenhuma alteração de código de aplicação foi feita durante esta auditoria.

## 7. Decisão do gate

**Phase 0 — Architecture Audit: REVIEW COMPLETE / ACCEPTANCE OPEN.**

A arquitetura foi confrontada com o código e os achados foram registrados. A Phase 1 deve começar pelos achados P0, com mudanças pequenas, verificáveis e acompanhadas de build/testes. A Phase 2 (fidelidade geométrica) não deve ser declarada concluída até existir critério visual e validação por asset.

**Fim do relatório.**
