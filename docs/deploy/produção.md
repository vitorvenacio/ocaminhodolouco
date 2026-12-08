# Produção — O Caminho do Louco

> Atualização 2026-12-08: dependências npm/NuGet corrigidas e builds
> revalidados na retomada do Prompt 03. Os alertas citados ao final são
> evidências históricas de 2026-12-03. Consulte [CI/CD](../ci-cd.md) e
> [checkpoints](../prompt-03-checkpoint.md) para o estado atual. O wrapper
> agora prefere validated-release a RELEASE do arquivo env; RELEASE explícito
> seleciona um candidato. Deploy manual exige digest de configuração e
> rollback aceita somente previous-release. Nenhuma publicação foi realizada.

Data: 2026-12-03. Configuração validada localmente; publicação bloqueada
pelas pendências de segurança e infraestrutura descritas abaixo.

## Arquivos e arquitetura

O [Compose original](../../compose.yaml), Dockerfiles originais, interface,
22 arcanos e LOUCO-001 foram preservados. A configuração é a combinação
do Compose original com [compose.production.yaml](../../compose.production.yaml).
Requer Docker Engine Linux e Compose **2.24.4 ou superior** para !override;
foi testada com Engine 29.10.1 e Compose 5.8.1 em Docker Desktop/Linux amd64.
Os caminhos relativos são resolvidos a partir do primeiro Compose, na raiz.

- [Frontend Dockerfile](../../deploy/frontend.Dockerfile): Node 22, npm ci,
  typecheck e build multi-stage; Next.js standalone. Runtime observado:
  Node 22.23.5, Next.js 15.5.29, React 19.1.0, TypeScript 5.9.3 no build.
- [API Dockerfile](../../deploy/api.Dockerfile): SDK .NET 10, restore
  --locked-mode e publish Release; runtime observado ASP.NET/.NET 10.0.15.
- Nginx 1.30.8 é a única entrada pública, portas 80/443. API e frontend
  ficam somente na rede internal, sem portas publicadas e sem saída externa.
- Certbot 5.10.0 é ferramenta sob demanda, na rede edge. Não fica rodando.
  Não tem acesso ao socket Docker.
- Bases e ferramentas estão fixadas por digest. Atualize digests
  deliberadamente e repita testes. Digest não substitui auditoria de imagem.

Frontend e API usam usuários não root, cap_drop ALL, no-new-privileges e
filesystem somente leitura. Os caches Next.js necessários ficam em tmpfs:
128 MiB para imagens e 32 MiB para route-cache, além de /tmp de 64 MiB.
São voláteis e contam no limite de memória. Os testes revelaram a necessidade
do route-cache ao consultar rotas inválidas.

O master Nginx inicia como root para portas baixas, leitura da chave privada
e preparação da configuração; seus workers usam o usuário nginx da imagem.
Certbot usa root somente na operação de certificado. Não há modo privileged.

Todos os serviços permanentes têm restart unless-stopped, init, prazo de
parada de 30s e logs Docker limitados a 3 arquivos de 10 MiB por container.
Um healthcheck unhealthy **não reinicia sozinho** o container; restart policy
atua na saída do processo. Monitorar saúde e espaço de disco é necessário.

## Preparação local sem exposição pública

Na raiz do repositório, estes comandos funcionam sem domínio nem certificado:

```sh
docker compose --env-file deploy/.env.example -p cdl-prod-test -f compose.yaml -f compose.production.yaml -f compose.production-local.yaml config --quiet
docker compose --env-file deploy/.env.example -p cdl-prod-test -f compose.yaml -f compose.production.yaml -f compose.production-local.yaml --parallel 1 build
docker compose --env-file deploy/.env.example -p cdl-prod-test -f compose.yaml -f compose.production.yaml -f compose.production-local.yaml up -d --no-build --force-recreate --wait --wait-timeout 120
node deploy/smoke.mjs http://127.0.0.1:18080
docker compose --env-file deploy/.env.example -p cdl-prod-test -f compose.yaml -f compose.production.yaml -f compose.production-local.yaml down
```

O override local substitui todas as portas por 127.0.0.1:18080 e usa
HTTP sem HSTS. Não usar esse override na VPS pública. O ambiente habitual
em localhost:8080 não é substituído. O script de smoke requer Node >=22
apenas na máquina que executa a verificação.

## Preparação da VPS (somente após liberação de segurança)

Os comandos Linux abaixo adotam **/opt/ocaminhodolouco** como destino
operacional escolhido; não pressupõem que ele já exista. Copie o checkout
revisado para esse diretório e mantenha os manifests e lockfiles no controle
de versão. Não copie .env local, node_modules, bin/obj ou credenciais.
Se escolher outro destino, ajuste WorkingDirectory e ExecStart no service.

```sh
cd /opt/ocaminhodolouco
cp deploy/.env.example deploy/.env.production
chmod 600 deploy/.env.production
mkdir -p deploy/certificates deploy/acme deploy/certbot-work deploy/certbot-logs
chmod 700 deploy/certificates deploy/certbot-work deploy/certbot-logs
```

Edite deploy/.env.production antes de prosseguir. example.com e o e-mail
de exemplo são placeholders, **não certificados nem identidades reais**.
Não execute Certbot com esses valores. O arquivo real e os diretórios
de certificados estão ignorados pelo Git e pelo contexto Docker.

| Variável | Uso / padrão |
| --- | --- |
| DOMAIN | Um FQDN real, sem esquema, caminho ou espaços; nome do certificado |
| ACME_EMAIL | E-mail operacional real para ACME |
| RELEASE | Tag local única por release, ex.: hash Git; nunca reutilizar na VPS |
| HTTP_BIND | 0.0.0.0 na VPS; endereço IPv4 público de escuta |
| HTTP_PORT / HTTPS_PORT | 80 / 443; manter para HTTP-01 e redirecionamento normal |
| LOCAL_HTTP_PORT | 18080, usado somente no override local |
| API_MEMORY / API_CPUS | 512m / 0.50 |
| FRONTEND_MEMORY / FRONTEND_CPUS | 1024m / 1.00 |
| NGINX_MEMORY / NGINX_CPUS | 128m / 0.25 |
| NODE_RUNTIME_HEAP_MB | 768; deixar espaço para buffers e caches fora do heap |
| NODE_BUILD_HEAP_MB | 1536; limite do heap de build, não da memória total |

O ambiente ASP.NET é fixado em Production; o endereço interno da API continua
http://api:8080. Não são necessárias credenciais de banco ou autenticação.

Limites permanentes somam 1664 MiB, mais até 256 MiB para Certbot temporário.
Isso deixa margem nominal em 4 GB para SO/Docker, mas não é teste de capacidade.
CPU somada de 1.75 pressupõe até aproximadamente dois vCPUs utilizáveis;
ajuste ao plano real e à latência observada. Não reduza memória sem revisar
heap, tmpfs e sinais de OOM.

## Build e artefatos

```sh
cd /opt/ocaminhodolouco
# Ajuste RELEASE no arquivo para identificar o checkout revisado.
sh deploy/compose.sh config --quiet
sh deploy/compose.sh --parallel 1 build
docker image inspect cdl-api:SEU_RELEASE cdl-frontend:SEU_RELEASE --format '{{.Id}}'
```

Substitua SEU_RELEASE pelo valor real. Prefira construir em máquina/CI Linux
da mesma arquitetura e transportar as imagens com docker save/load, sem
precisar contratar registry. Guarde as imagens da versão anterior.
Build não obedece aos limites de runtime; npm, compiladores e fontes do
next/font/google usam rede e memória durante a construção. Em 4 GB, construa
um serviço de cada vez e monitore memória; construir fora da VPS evita
competição com o serviço em execução.

Reprodutibilidade de dependências: npm ci e restore NuGet locked-mode.
Não se promete imagem bit a bit idêntica: apt obtém curl e bibliotecas
do repositório Debian no build, e next/font baixa fontes externas.
Para rollback exato, preserve e restaure a imagem pronta, não a reconstrua.

## DNS, primeira emissão e HTTPS

Crie A para DOMAIN apontando à VPS; publique AAAA somente se IPv6 estiver
efetivamente configurado no host/proxy (esta configuração publica IPv4).
Libere 80/443 no firewall; restrinja SSH administrativamente. Confira também
as regras Docker/DOCKER-USER: uma regra UFW isolada não comprova filtragem
de portas publicadas. Não exponha 3000/8080 dos serviços.

O bootstrap não serve o site em HTTP: somente ACME e /health; demais URLs
retornam 503. Os comandos abaixo são procedimentos futuros, não foram
executados contra uma infraestrutura pública:

```sh
cd /opt/ocaminhodolouco
set -a
. ./deploy/.env.production
set +a
docker compose --env-file deploy/.env.production -p cdl-prod -f compose.yaml -f compose.production.yaml -f compose.production-bootstrap.yaml up -d --no-deps nginx
sh deploy/compose.sh run --rm certbot certonly --webroot -w /var/www/acme --cert-name "$DOMAIN" -d "$DOMAIN" --email "$ACME_EMAIL" --agree-tos --non-interactive
test -s "deploy/certificates/live/$DOMAIN/fullchain.pem"
test -s "deploy/certificates/live/$DOMAIN/privkey.pem"
sh deploy/compose.sh up -d --no-build --force-recreate --wait --wait-timeout 120
sh deploy/compose.sh exec -T nginx nginx -t
curl -I "http://$DOMAIN/"
curl -I "https://$DOMAIN/"
node deploy/smoke.mjs "https://$DOMAIN"
```

O sourcing do arquivo pressupõe arquivo local confiável, com atribuições
simples como o exemplo. HTTP deve responder 308 para o domínio configurado,
preservando caminho/query. O HTTPS utiliza TLS 1.2/1.3 e exige os arquivos
reais; não há fallback para certificado fictício. Não use curl -k para validar
publicação. Antes de emissão final, é possível testar ACME staging com
diretório de certificados separado; certificados staging não são confiáveis
e nunca devem substituir a cadeia de produção.

HSTS de um ano é enviado apenas em HTTPS, sem preload/includeSubDomains.
Confira a cadeia, validade e hostname antes de liberar tráfego. As portas
80 e 443 devem permanecer nos valores padrão para este fluxo.

## Renovação automática

Após a primeira emissão bem-sucedida:

```sh
sh deploy/compose.sh run --rm certbot renew --dry-run
sudo install -m 644 deploy/cdl-cert-renew.service /etc/systemd/system/cdl-cert-renew.service
sudo install -m 644 deploy/cdl-cert-renew.timer /etc/systemd/system/cdl-cert-renew.timer
sudo systemctl daemon-reload
sudo systemctl enable --now cdl-cert-renew.timer
systemctl list-timers cdl-cert-renew.timer
journalctl -u cdl-cert-renew.service
```

O timer tenta duas vezes por dia com atraso aleatório. O script retorna falha
se renew ou nginx -t falharem; só depois recarrega o Nginx para reler o
certificado. Ele não faz deploy-hook dentro do container nem monta Docker
socket no Certbot. Monitorar falhas e expiração continua necessário.
Logs próprios do Certbot usam sua rotação; monitore também esses diretórios.
Faça backup criptografado e restrito de certificados/configuração ACME.

Cloudflare futuro: usar **Full (strict)** e certificado válido na origem;
nunca Flexible. A origem continua com TLS. Planeje restrição aos IPs oficiais
e configuração de real IP antes de confiar em CF-Connecting-IP. Hoje não
confiamos em X-Forwarded-For fornecido pelo cliente. Desabilite cache de
/api/* e não aplique cache indiscriminado às respostas RSC do Next.js.

## Rotas e headers

O proxy permite /api/ (status da API) e /api/health, removendo o prefixo.
Demais rotas /api/*, inclusive OpenAPI, retornam 404. O health interno
Next.js não é exposto: no endereço público /api/health responde a API.
O frontend testa sua comunicação com a API via healthcheck interno.
/health é somente liveness do Nginx, não valida o certificado nem toda a stack.

As páginas, /_next/static e /_next/image vão para Next.js. Não há cache
adicional de proxy que misture HTML e RSC. Nginx oculta X-Powered-By.
Headers incluem nosniff, DENY, no-referrer, Permissions-Policy e CSP.
A CSP permite inline scripts/styles para hidratação estática do Next.js,
mas não unsafe-eval, objetos ou frames. É uma política compatível, não
uma CSP estrita com nonces. Mudança para nonce/hash exige avaliação separada.

Corpos limitados a 1 MiB; conexão ao upstream 5s; leitura/envio 30s;
headers/corpo do cliente 10s. Não existem uploads, banco ou cadastro no MVP.
Logs de acesso guardam método, caminho, status e duração, sem query, IP,
referer ou user-agent. Logs de erro podem conter contexto de requisição;
acesso e retenção devem ser restritos. Níveis ASP.NET de requisições estão
reduzidos para Warning. A data continua calculada somente no navegador.

## Atualização, rollback e diagnóstico

Mantenha checkout, env e imagens identificados por release. Depois de construir
uma nova tag e ajustar RELEASE:

```sh
sh deploy/compose.sh up -d --no-build --force-recreate --wait --wait-timeout 120
sh deploy/compose.sh exec -T nginx nginx -t
node deploy/smoke.mjs "https://$DOMAIN"
```

force-recreate recria também o proxy para resolver os novos IPs internos.
Não promete zero downtime. Para rollback, restaure o checkout/configuração
da release anterior, ajuste RELEASE para a tag preservada e repita up com
--no-build --force-recreate. Não execute prune antes de encerrar a janela
de rollback. Não há migração de banco.

```sh
sh deploy/compose.sh ps
sh deploy/compose.sh logs --tail 100 api frontend nginx
sh deploy/compose.sh exec -T nginx nginx -t
sh deploy/compose.sh exec -T api curl -fsS http://127.0.0.1:8080/health
sh deploy/compose.sh exec -T frontend node -e "fetch('http://127.0.0.1:3000/api/health').then(async r=>{console.log(r.status,await r.text());process.exit(r.ok?0:1)})"
docker stats --no-stream
docker inspect cdl-prod-frontend-1 --format '{{.State.OOMKilled}} {{.RestartCount}}'
df -h
free -m
journalctl -u cdl-cert-renew.service --since yesterday
```

502: verificar saúde e resolução de api/frontend; recriar proxy após troca
dos upstreams. 503 no bootstrap é intencional. Falha TLS: confira DNS,
arquivos/symlinks, permissões e nome do certificado. OOM: revisar stats,
heap e concorrência; aumentar memória só com evidência. Cache em tmpfs cheio:
verificar uso, taxa de otimização e limites; reinício limpa cache, não resolve
uma carga abusiva. Erro de fontes no build exige acesso ao provedor no builder.

## Evidências e pendências

- Configuração dos três modos passou no Compose; bootstrap passou nginx -t.
- Builds .NET Release e Next.js/typecheck concluídos. Não existe script
  de lint dedicado nem suíte unitária executada nesta tarefa.
- Startup isolado em 127.0.0.1:18080: API, frontend e Nginx saudáveis.
- Smoke: 33 rotas válidas, conteúdo dos 22 arcanos, seis caminhos inválidos/
  bloqueados, headers e otimização da imagem original do mascote passaram.
- Navegador: cálculo de 1990-01-02 produziu 22/O Louco; troca para tema
  escuro funcionou; zero erros de console observados e nenhuma requisição
  contendo a data nesse fluxo. Isso é evidência de um fluxo, não auditoria
  completa de privacidade.
- Runtime confirmou API UID 1654 e frontend node, filesystem read-only e
  nenhuma porta publicada para ambos.
- Após smoke, amostra: API 27.66 MiB, frontend 57.71 MiB, Nginx 12.02 MiB;
  CPU 0.05%, 8.03%, 0.10% respectivamente. Outra amostra capturou API
  18.29% durante atividade. Não foram medidos pico, carga concorrente,
  latência p95 ou capacidade numa VPS real de 4 GB.
- Bases por digest, lockfiles e instalação limpa foram exercitados.
  curl via apt e fontes externas permanecem fontes de variação no rebuild.

**Bloqueios para exposição pública:** auditoria de segurança anterior ainda
aberta. npm audit atual: 2 pacotes altos (PostCSS e sharp) e 1 moderado
(Next.js por transitiva), zero críticos; restore .NET ainda alerta NU1903
em Microsoft.OpenApi 2.0.0. Nenhum alerta foi suprimido. O OpenAPI está
bloqueado no proxy de produção, mas continua mapeado internamente na API.
Não confundir build bem-sucedido com correção das dependências.

Pendente de infraestrutura: VPS e arquitetura escolhidas, DNS, firewall,
certificado real, teste externo HTTPS/redirect/cadeia, dry-run de renovação,
instalação/execução real do systemd timer, backup/monitoramento, varredura de
imagens/SO e teste de carga. Nenhuma nuvem foi alterada, serviço comprado,
instância pública exposta ou push realizado.

Expansão futura: banco/autenticação exigem desenho próprio de persistência,
segredos, backup, autorização e migrações. Não fazem parte destes arquivos.
