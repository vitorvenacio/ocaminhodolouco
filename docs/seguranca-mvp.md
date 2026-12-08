# Segurança do MVP — O Caminho do Louco

## Atualização de 2026-12-08 — retomada do Prompt 03

Este bloco atualiza as evidências de dependências; as seções abaixo são o
registro histórico de 2026-12-03 e não descrevem integralmente o checkout atual.
Locks, Dockerfiles de produção, headers e testes já estavam no commit 44651e5.

- Corrigidos PostCSS do Next.js para 8.5.23, sharp para 0.35.5 e
  Microsoft.OpenApi para 2.7.5, sem alteração de major do framework.
- npm ci/audit sem alertas; NuGet com transitivas sem vulnerabilidades
  reportadas. Sem force, supressões ou redução do limiar do CI.
- Typecheck, 4 testes frontend, builds Next.js/.NET/containers, ApiSmoke e
  geração OpenAPI passaram. Evidências finais em [checkpoints](prompt-03-checkpoint.md).
- PostCSS trata CSS do projeto; sharp continua no otimizador acessível;
  OpenAPI gera documentos e não recebe esquemas externos. A avaliação de
  aplicabilidade não foi usada para ignorar os pacotes afetados.
- OpenAPI continua mapeado internamente e bloqueado pelo proxy de produção;
  isso não substitui a correção de dependência. Restringi-lo ao ambiente de
  desenvolvimento é pendência de endurecimento anterior, fora desta correção.
- Varredura de imagens/SO, revisão completa de segredos e requisitos de
  infraestrutura permanecem pendentes. Zero alertas npm/NuGet não encerra
  toda a auditoria de segurança e não autoriza publicação.

Decisões, fontes e procedimentos: [CI/CD](ci-cd.md).

---

Data: 2026-12-03. Base inspecionada: commit fac014a.

**Auditoria em andamento. Este documento não autoriza exposição pública.**
O trabalho foi interrompido antes da aplicação das alterações de endurecimento
e da validação final. Os resultados abaixo distinguem observações, alterações
efetivas e ações pendentes.

## Escopo e preservação

O estado inicial de Git estava limpo. Foram inspecionados README, documentação
de identidade visual, arquivos de projeto, Dockerfiles, Compose, Nginx e código.
Não foi encontrado AGENTS.md na árvore pesquisada ou nos caminhos ancestrais
consultados. Nenhuma alteração de imagens, dos 22 arcanos ou do mascote
LOUCO-001 foi realizada nesta auditoria. Não houve commit, push ou publicação.

## Arquitetura e versões observadas

| Camada | Estado inicial |
| --- | --- |
| Frontend | Next.js 15.5.9, React/React DOM 19.1.0, TypeScript 5.9.3 |
| Estilos | Tailwind CSS e plugin PostCSS 4.1.18 |
| API | ASP.NET Core, alvo net10.0, Microsoft.AspNetCore.OpenApi 10.0.0 |
| Host local | Node 26.14.0; SDK .NET 10.0.404; runtime .NET/ASP.NET 10.0.15 |
| Containers | Node 22 Alpine; SDK/runtime .NET 10.0; Nginx 1.27 Alpine |
| Infraestrutura | Docker Engine 29.10.1; Compose com api, frontend e nginx |

Tags Docker não fixam o digest. As versões locais não comprovam as versões
efetivas das imagens em execução.

A API referencia Application e Infrastructure; Infrastructure referencia
Application; Application referencia Domain. As camadas adicionais são esqueletos.
Não há banco, autenticação ou persistência de dados pessoais.

Rotas frontend: /, /arcanos, /arcanos/0 até /arcanos/21, /arcano-pessoal,
/arcano-anual, /arcano-de-sombra, /jornada e /grimorio. Os quatro últimos
módulos são páginas de funcionalidades futuras. O health check interno do
Next.js consulta a API com timeout de três segundos e resposta sanitizada.

O Nginx encaminha / ao Next.js e /api/ à API, removendo esse prefixo.
A API oferece /, /health e /openapi/v1.json. /health no Nginx verifica
somente o proxy. API e frontend não publicam portas diretamente; o Nginx
publica 8080 (configurável), inicialmente em todas as interfaces.

## Evidências de dependências

Não havia lockfiles. Foi gerado package-lock.json e foram gerados
packages.lock.json para os quatro projetos .NET.

A auditoria npm inicial retornou **3 pacotes vulneráveis: 1 crítico e 2 altos**:
Next.js, PostCSS e sharp. Esses números são de pacotes, não de advisories.
A recomendação do registro foi Next.js 15.5.29, sem mudança de major.
Essa atualização já consta no manifesto; a auditoria final ainda precisa
ser recuperada/concluída e validada por instalação limpa e build.
Não foi usado npm audit fix --force.

Aplicabilidade inicial:

- Next.js: App Router, componentes de servidor e otimização de imagens estão
  presentes. Alertas nessas superfícies exigem correção. O advisory de execução
  remota específico de Windows não corresponde ao container Linux, mas merece
  atenção no desenvolvimento local Windows.
- Não foram encontrados middleware de autorização, rewrites, custom server,
  Server Actions ou upload de imagens. Alertas condicionados a esses recursos
  não demonstram exploração no fluxo atual.
- PostCSS processa CSS do repositório durante o build, sem entrada CSS pública.
  O risco de arquivos/source maps não confiáveis é principalmente de build.
- sharp é transitivo do Next.js. As imagens são locais e aprovadas, sem
  remotePatterns ou upload; a superfície de otimização permanece acessível.

Fontes retornadas pela auditoria:
[Next.js Windows](https://github.com/advisories/GHSA-p293-qw3h-jr36),
[Next.js SVG](https://github.com/advisories/GHSA-2464-fhr4-w9xw),
[PostCSS](https://github.com/advisories/GHSA-r28c-9q8g-f849),
[sharp](https://github.com/advisories/GHSA-wq5f-xc86-pv6w).

A auditoria NuGet com transitivas confirmou **Microsoft.OpenApi 2.0.0, alta**:
[GHSA-v5pm-xwqc-g5wc](https://github.com/advisories/GHSA-v5pm-xwqc-g5wc).
A fonte oficial descreve encerramento do processo ao ler esquemas circulares
em documentos OpenAPI não confiáveis. O MVP gera documentação; não foi
encontrado fluxo de leitura desses documentos. A versão mínima corrigida na
linha 2.x é 2.7.5. A correção NuGet ainda não foi aplicada.

A primeira consulta NuGet falhou por DNS; a repetição fora do sandbox
concluiu a auditoria. Falha de rede não foi tratada como ausência de alertas.

## Entradas, privacidade e configuração

O cálculo de nascimento é local, em estado React. A função rejeita formato
incorreto, datas impossíveis, ano zero e datas futuras. Usa soma de dígitos
até no máximo 22; 22 corresponde ao Louco. Faltam testes de regressão
executados nesta auditoria.

A pesquisa usa texto escapado pelo React, sem inserção de HTML. O armazenamento
local encontrado registra apenas a preferência de tema. Não foi encontrado
envio da data ao servidor. Não introduzir persistência, telemetria ou cadastro.

O exemplo de ambiente contém somente APP_PORT e ASPNETCORE_ENVIRONMENT,
sem credenciais. .env não está versionado. A revisão completa de segredos
e do histórico ainda está pendente; não há declaração de ausência absoluta
de segredos.

CORS não está configurado e os serviços são acessados pela mesma origem.
Não há justificativa para adicionar política permissiva.

## Riscos e trabalho pendente antes de publicação

1. Concluir instalação reproduzível: npm ci no Docker, lockfiles no controle
   de versão e restore NuGet em locked mode.
2. Corrigir Microsoft.OpenApi e repetir auditorias completas, sem supressões.
3. Restringir OpenAPI ao desenvolvimento e negar sua exposição no proxy.
4. Vincular a porta local a 127.0.0.1 enquanto não houver implantação aprovada.
5. Revisar headers, CSP compatível com hidratação Next.js, limites e logs;
   evitar retenção de query strings e dados pessoais.
6. Executar typecheck, build frontend/backend, testes essenciais de datas e
   catálogo, smoke tests HTTP e validação de configuração Nginx/Compose.
7. Avaliar versões e vulnerabilidades das imagens de runtime e sistema
   operacional; auditoria npm/NuGet não cobre essas camadas.
8. Antes de exposição pública, definir TLS, domínio, retenção de logs,
   atualização de dependências e limites operacionais.

## Arquivos efetivamente alterados até este registro

- [package.json](../frontend/package.json): Next.js 15.5.29.
- [package-lock.json](../frontend/package-lock.json): novo lock npm.
- [API lock](../backend/src/Api/packages.lock.json),
  [Application lock](../backend/src/Application/packages.lock.json),
  [Domain lock](../backend/src/Domain/packages.lock.json),
  [Infrastructure lock](../backend/src/Infrastructure/packages.lock.json):
  locks da restauração inicial; ainda incluem o estado NuGet não corrigido.
- Este relatório.

Os lockfiles novos estão no diretório de trabalho, ainda sem commit.
O patch de segurança proposto antes da interrupção não foi aplicado:
Dockerfiles, Nginx, Compose, API e testes permaneciam inalterados na
reinspeção. Não atribuir resultados de builds anteriores a esta auditoria.

## Pronto versus bloqueado

Pronto: inventário inicial, auditorias iniciais, avaliação de aplicabilidade,
atualização compatível do manifesto Next.js e geração inicial de lockfiles.

Pendente: correções de configuração e NuGet, auditoria final e validações.
**Publicação bloqueada até concluir e registrar essas verificações.**

Para revisar o diff existente: git diff; git status --short também mostra
os novos arquivos, que não aparecem no diff convencional até serem adicionados.
