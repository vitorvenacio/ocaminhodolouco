# O Caminho do Louco

Estrutura inicial de uma plataforma web de autoconhecimento inspirada nos 22 Arcanos Maiores do Tarot. Esta etapa não implementa autenticação, persistência ou regras de Tarot.

## Arquitetura

O monorepositório contém `frontend/` (Next.js, TypeScript e Tailwind CSS), `backend/src/Api` (ASP.NET Core e OpenAPI), `backend/src/Application` (casos de uso futuros), `backend/src/Domain` (modelo de domínio futuro) e `backend/src/Infrastructure` (integrações futuras). A API referencia Application e Infrastructure; Infrastructure depende de Application, que depende de Domain. As camadas estão vazias intencionalmente.

O Nginx é o único serviço publicado: encaminha `/` ao frontend e `/api/` à API, removendo o prefixo. API e frontend compartilham uma rede interna; o Nginx também participa de uma rede externa. O health check do frontend consulta a API pela rede interna, verificando a comunicação entre os dois serviços. O endpoint `/health` do Nginx verifica apenas o próprio proxy.

## Execução com Docker

Pré-requisitos: Docker Engine com Compose v2 e acesso às imagens e aos registros NuGet e npm.

1. Copie `.env.example` para `.env` e ajuste `APP_PORT`, se necessário.
2. Execute `docker compose up --build` na raiz.
3. Acesse <http://localhost:8080> (ou a porta configurada).
4. Para encerrar, execute `docker compose down`.

O endpoint da API está em <http://localhost:8080/api/>; o estado da API em <http://localhost:8080/api/health>; e o documento OpenAPI em <http://localhost:8080/api/openapi/v1.json>. O documento está disponível também em produção: restrinja seu acesso no proxy se necessário em uma implantação pública.

Para verificar a comunicação frontend → API, execute `docker compose exec frontend node -e "fetch('http://127.0.0.1:3000/api/health').then(async r => { console.log(r.status, await r.text()); process.exit(r.ok ? 0 : 1); }).catch(() => process.exit(1))"`. Esse endpoint interno do Next.js não é exposto pelo Nginx, pois `/api/` é reservado à API. Consulte `docker compose ps` para os estados dos health checks.

## Desenvolvimento local

Instale .NET SDK 10 e Node.js 22. Execute `dotnet run --project backend/src/Api --urls http://localhost:8081`. Em outro terminal, dentro de `frontend/`, execute `npm install` e `npm run dev`. O frontend abre em <http://localhost:3000>; sua rota `/api/health` usa `http://localhost:8081` por padrão. Defina `API_INTERNAL_URL` para alterar o endereço da API no servidor Next.js. Para validar os builds, use `dotnet build backend/src/Api/Api.csproj`, `npm run typecheck` e `npm run build` dentro de `frontend/`.

`ASPNETCORE_ENVIRONMENT` e `APP_PORT` são configuráveis no `.env` usado pelo Compose. Não inclua segredos no arquivo versionado. Os Dockerfiles usam múltiplos estágios; imagens de produção executam com usuários sem privilégios de root.
