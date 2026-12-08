# Prompt 03 — CI/CD, build e rollback

Retomada em 2026-12-08, base `44651e5`. Não houve push, publicação,
release remota nem deploy. A stack temporária local é apenas validação.
O texto original do Prompt 03 não está no repositório: a matriz abaixo usa
o pedido de retomada e o trabalho já versionado. Não abrange Prompt 04.

## Estado e requisitos

| Requisito | Já existia | Complemento desta retomada |
| --- | --- | --- |
| CI em PR/main e manual | Frontend, API, containers, auditorias e gate | Testes do receptor e falha fechada em erro de feed NuGet |
| Build reproduzível | npm ci, NuGet locked-mode, bases por digest | Locks corrigidos e revalidados |
| Release manual | CI reutilizável, imagens por SHA, checksum, artefato 7 dias | Digest da configuração operacional |
| Deploy manual | Environment, flags, origem do run, SSH restrito | Recusa divergência de configuração |
| Rollback | Automático após falha de saúde | Seleção persistente, comando manual e testes simulados |
| Documentação | Runbook de produção | Este guia, atualização de segurança e checkpoints |

Último [Actions CI #1](https://github.com/vitorvenacio/ocaminhodolouco/actions/runs/47116482535)
em 2026-12-03: frontend, backend e containers passaram; npm-audit,
nuget-audit e CI gate falharam. Os logs confirmaram PostCSS/sharp e
Microsoft.OpenApi. O estado remoto continua sendo esse até novo push autorizado.

## Correções de dependências

- Next.js **15.5.29** preservado. Seu PostCSS fixo 8.4.31 foi substituído,
  por override localizado, por **8.5.23**, primeira versão fora de todas as
  faixas retornadas na auditoria. O PostCSS do Tailwind permanece 8.5.34.
  [Advisory PostCSS](https://github.com/advisories/GHSA-fxqj-rqcc-2cmp).
- sharp **0.34.5 → 0.35.5**, override restrito ao Next.js; versão permitida
  pelo range publicado do Next.js 15.5.29. Requer Node >=20.9, atendido pelo
  Node 22 do CI/container. Imagens são locais, mas o otimizador é acessível;
  a correção das bibliotecas nativas continua aplicável.
  [Advisory sharp](https://github.com/advisories/GHSA-wq5f-xc86-pv6w).
- Microsoft.OpenApi **2.0.0 → 2.7.5**, referência direta mínima corrigida
  na linha 2.x. ASP.NET OpenAPI permanece 10.0.0. O aplicativo gera esquemas,
  sem leitura de documentos externos; ainda assim eliminamos o pacote afetado.
  [Advisory OpenAPI](https://github.com/advisories/GHSA-v5pm-xwqc-g5wc).

Não houve atualização forçada, troca de major do framework ou supressão.
Reavaliar os overrides quando o Next.js 15 incorporar dependências corrigidas.
Auditoria npm/NuGet não equivale a varredura de SO ou imagens Docker.

## Operação futura, somente mediante autorização

1. Proteger `main`: exigir PR e check **CI gate**, sem bypass rotineiro.
   Configurar environments `release` e `production`, revisores obrigatórios,
   impedir autoaprovação e permitir apenas `main`. Essas configurações são
   externas ao YAML e **não foram alteradas nem confirmadas nesta sessão**.
2. Manter `RELEASE_ENABLED` e `DEPLOY_ENABLED` ausentes ou `false` até liberação.
   Push/PR executa apenas CI. Release e deploy exigem `workflow_dispatch`.
3. Quando autorizado, habilitar `RELEASE_ENABLED=true` e executar **Prepare
   release** em main. O CI deve passar; ambiente release deve aprovar. O
   artefato `images-<SHA>` contém imagens API/frontend, checksum, IDs e digest
   de configuração. Não publica registry nem GitHub Release. Expira em 7 dias.
4. A VPS deve ter baseline já validada, imagens identificadas pelo SHA completo,
   checkout/configuração revisados e marcadores em `deploy/validated-release`
   e, quando houver, `deploy/previous-release`. Não inventar uma baseline.
   Instalar o receptor root-owned em `/usr/local/sbin/cdl-receive` e manter
   `/opt/ocaminhodolouco`, scripts, manifests e env sob controle do administrador.
   O usuário SSH de deploy não pode editar esses arquivos nem acessar Docker.
5. Usar chave exclusiva e `authorized_keys` com comando forçado, sem shell,
   forwarding ou PTY. Exemplo para revisão pelo administrador:

   ```text
   restrict,command="sudo -n /usr/local/sbin/cdl-receive \"$SSH_ORIGINAL_COMMAND\"" ssh-ed25519 CHAVE_PUBLICA
   ```

   Sudoers deve permitir somente esse receptor root-owned, nunca shell,
   docker ou scripts editáveis pelo usuário SSH. Validar com `visudo` e
   testar a restrição antes de habilitar deploy.
6. Environment production: secret `VPS_DEPLOY_KEY`; variables `VPS_HOST`,
   `VPS_USER`, `VPS_PORT`, `VPS_KNOWN_HOSTS`. Verificar fingerprint SSH por
   canal independente; não aceitar cegamente a saída de ssh-keyscan.
7. Habilitar `DEPLOY_ENABLED=true`, executar **Manual deploy** em main e
   informar o ID de um **Prepare release** bem-sucedido com artefato vigente.
   O workflow verifica repositório, branch, evento, caminho, SHA e checksum.
   O receptor compara configuração, rejeita tags existentes e serializa com flock.

## Limites e rollback

O transporte atual entrega **imagens da aplicação**, não configurações novas.
O digest cobre Compose, scripts operacionais e configurações Nginx; divergência
bloqueia o deploy antes de carregar imagens. Alterações de infraestrutura/env
exigem procedimento administrativo separado, backup e nova baseline validada.
Ao trocar a baseline de configuração, invalidar o marcador previous-release
até validar uma versão anterior compatível. A imagem Nginx está fixada por
digest no Compose; certificados/env permanecem locais e não são artefatos.

Após saúde OK, o receptor atualiza marcadores por rename. O wrapper usa
validated-release por padrão; `RELEASE` explícito seleciona temporariamente
o candidato. Se falhar startup ou verificação HTTPS, restaura as imagens
anteriores com `--no-build --force-recreate`, testa novamente e retorna erro.
Falha de rollback exige intervenção; não declara sucesso nem muda a baseline.
Interrupção abrupta do host/processo requer inspeção do estado real e dos
marcadores pelo operador; não há transação distribuída nem zero downtime.

Rollback manual pelo administrador, após consultar previous-release:

```sh
sudo /usr/local/sbin/cdl-receive "rollback SHA_ANTERIOR_COMPLETO"
```

Também aceito pelo mesmo SSH restrito. Não recebe arquivo, não reconstrói,
não baixa imagens; só aceita a versão anterior preservada. Nunca executar
prune durante a janela de rollback. Artefato expirado não remove imagens da
VPS; guardar cópia verificada caso seja necessário recuperar um host perdido.

## Validação e conclusão

Resultados detalhados em [checkpoints](prompt-03-checkpoint.md).
Comandos principais: `npm ci`, `npm run typecheck`, `npm test`, `npm run build`,
`npm audit --audit-level=high` no frontend; restore locked-mode, build Release,
ApiSmoke e `node ci/audit-nuget.mjs` na raiz; `bash ci/test-release.sh` no Linux.
Os testes do receptor simulam Docker/curl/parser: provam a orquestração, não
o transporte SSH, parsing real do tar, TLS público ou recuperação real da VPS.

Critérios para concluir o Prompt 03:

- Correções e locks revisados; builds, testes, auditorias e smoke local verdes.
- Checkpoints e instruções de release/deploy/rollback disponíveis e consistentes.
- Após push expressamente autorizado, **CI gate verde no SHA final**.
- Proteções de branch/environments e configuração operacional verificadas pelo
  responsável antes de habilitar release/deploy. Ensaio operacional real depende
  de autorização futura; nenhuma publicação é necessária para concluir o código.

Pendências de TLS, VPS, renovação, backup, monitoramento, varredura de imagens
e capacidade permanecem no [runbook de produção](deploy/produção.md).
