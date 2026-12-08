# Prompt 03 — checkpoints de retomada

## 2026-12-08 — CP1: inventário

- Base: `44651e504aeb2b9be08886fef40618d864705f99`, main limpa no início.
- AGENTS.md não encontrado no repositório nem nos ancestrais consultados.
- Texto original do Prompt 03 não está versionado; escopo reconstruído da
  solicitação atual, workflows e documentação existente, sem iniciar Prompt 04.
- CI, release manual, deploy manual e receptor com rollback automático já existem.
- Última execução: [CI 47116482535](https://github.com/vitorvenacio/ocaminhodolouco/actions/runs/47116482535),
  em 2026-12-03, falhou. Não foi disparada nova execução.
- Auditorias locais confirmam PostCSS e sharp altos, Next.js moderado por
  transitiva, Microsoft.OpenApi 2.0.0 alto. Não há supressões.
- Próximos passos: correções mínimas de dependências; validar release/rollback;
  executar checks locais; registrar evidências e instruções operacionais.
- Restrições: sem push, publicação ou deploy; preservar arquitetura, textos,
  imagens, 22 arcanos e LOUCO-001. Checkpoints são arquivos, não commits.

## 2026-12-08 — CP2: correções e validação parcial

- Logs dos jobs confirmados: frontend/backend/containers passaram;
  npm-audit/nuget-audit/CI gate falharam pelos advisories identificados.
- Next.js permanece 15.5.29. Overrides restritos a suas dependências:
  PostCSS 8.5.23 e sharp 0.35.5. Microsoft.OpenApi fixado em 2.7.5 (2.x).
- npm ci, typecheck, 4 testes e build Next.js passaram; restore locked-mode,
  build .NET Release (zero avisos) e gate NuGet passaram, sem alertas.
- Corrigida seleção persistente de imagens no wrapper Compose; adicionado
  rollback manual restrito à versão anterior e gravação atômica dos marcadores.
- Testes isolados de orquestração passaram, incluindo falha no rollback.
- Em andamento: checagem de configuração release/VPS, builds Linux, smoke,
  documentação operacional e revisão final. Nenhuma operação remota de escrita.

## 2026-12-08 — CP3: validação final local

- npm ci Windows e Linux/Alpine: zero alertas. Next.js 15.5.29 preservado;
  build e typecheck passaram nas duas plataformas; 4 testes frontend passaram.
- Restore NuGet locked-mode e gate com transitivas: sem vulnerabilidades.
  Build Release e publish Linux passaram. ApiSmoke: 4 contratos passaram;
  geração `/openapi/v1.json` retornou documento OpenAPI 3.1.1 válido.
- Quatro combinações Compose válidas. API/frontend reconstruídos com tag
  local `p03-validation`; nenhuma tag de release nem artefato remoto criado.
- Stack isolada `cdl-p03-test` em 127.0.0.1:18082: três serviços saudáveis;
  smoke de 33 rotas/22 arcanos/headers/6 bloqueios/otimizador do mascote passou;
  nginx -t passou. Containers e redes de teste removidos ao final.
- Sintaxe shell e testes simulados: ativação, seleção persistida, rollback
  manual, falha de startup, falha de saúde, falha do próprio rollback e
  rejeição de comando/configuração inválidos passaram.
- Actionlint identificou variável não usada no loop de espera preexistente;
  corrigida sem supressão. Repetição de actionlint (incluindo ShellCheck dos
  blocos run) passou, exit 0, usando imagem do validador por digest
  `sha256:b1934ee5f1c509618f2508e6eb47ee0d3520686341fec936f3b79331f9315667`.
  Tentativa preliminar com Python não tinha PyYAML; substituída por actionlint.
- Editor sem erros; git diff --check passou. Nenhuma alteração em frontend/src,
  frontend/public ou design system. Artefato gerado next-env.d.ts restaurado
  ao conteúdo original. Nenhuma mudança de arquitetura ou conteúdo editorial.

### Pendências e próxima retomada

1. Revisar o diff e o [guia CI/CD](ci-cd.md). Não repetir correções já feitas.
2. Após autorização de push, obter CI gate verde no SHA final. A execução
   remota 47116482535 ainda registra a falha histórica; não foi reexecutada.
3. Confirmar branch protection, revisores/environments/flags, credenciais SSH
   restritas, configuração e baseline na VPS antes de qualquer operação real.
4. Ensaio real de SSH/release/rollback/TLS e auditoria de imagens/SO ainda não
   realizados. Não são substituídos pelos mocks ou pelo smoke local HTTP.
5. Não avançar ao Prompt 04. Zero alertas npm/NuGet não autoriza publicação.

### Arquivos desta retomada

- Dependências: [package.json](../frontend/package.json),
  [package-lock.json](../frontend/package-lock.json),
  [Api.csproj](../backend/src/Api/Api.csproj),
  [packages.lock.json](../backend/src/Api/packages.lock.json).
- Workflows: [ci.yml](../.github/workflows/ci.yml),
  [release.yml](../.github/workflows/release.yml),
  [deploy.yml](../.github/workflows/deploy.yml).
- Operação/testes: [audit-nuget.mjs](../ci/audit-nuget.mjs),
  [test-release.sh](../ci/test-release.sh), [compose.sh](../deploy/compose.sh),
  [receive-release.sh](../deploy/receive-release.sh),
  [config-digest.sh](../deploy/config-digest.sh),
  [.gitattributes](../.gitattributes), [.gitignore](../.gitignore).
- Documentação: [CI/CD](ci-cd.md), [segurança](seguranca-mvp.md),
  [produção](deploy/produção.md) e este checkpoint.
