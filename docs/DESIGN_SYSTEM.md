# Caminho do Louco — Design System v1.0

Proposta inicial de identidade e interface, preparada para evolução no desenvolvimento.

## 1. Direção artística

- Interface: soft neo-brutalism, com bordas bem definidas, sombras sólidas e cantos moderadamente arredondados.
- Identidade: grimório digital, retrô, acolhedor, místico e urbano; não copiar uma interface de terceiros.
- Ilustrações: chibi afro-místico com contornos de tinta, sombreamento sutil e cores terrosas.
- Mascote oficial: Louco original de locs com adornos dourados, capuz verde, lenço ocre, trouxa no cajado reto, flor branca, tênis terracota e cachorro companheiro. Usar o PNG transparente aprovado, sem substituir por versões personalizadas anteriores.
- Logos e ícones: evitar ornamentos em excesso; símbolos simples, legíveis em tamanhos pequenos.

## 2. Fundações (design tokens)

| Cor de marca | Hex | Uso |
|---|---|---|
| Pergaminho | #F3EBDD | Fundo claro |
| Obsidiana | #27251F | Fundo escuro e texto claro-tema |
| Sálvia | #A9B68A | Ação principal |
| Terracota | #D49B71 | Categoria e destaque secundário |
| Ametista | #B4A3CE | Tags, conceitos e destaques |
| Dourado | #DEC080 | Símbolos, números de arcanos |

Use os tokens semânticos de `design-tokens.css` em vez de repetir valores hexadecimais nos componentes. As cores de marca não são intercambiáveis com cores de texto.

**Tipografia:** Space Mono (títulos, navegação, números, etiquetas) e DM Sans (textos e formulários), com alternativas de sistema. Tamanho-base de 16 px e entrelinha 1,6.

**Espaçamento:** escala de 4 px, com 4, 8, 12, 16, 20, 24, 32 e 48 px.

**Forma:** raio 6, 10, 16, 24 px; pílulas totalmente arredondadas. Botões principais com borda de 2 px, sombra sólida deslocada 3 × 4 px. Superfícies de leitura discretas, sem excesso de sombra.

**Temas:** Pergaminho (claro) e Obsidiana (escuro). Manter a estrutura, a hierarquia e as funções em ambos. No tema escuro, aplicar `data-theme="dark"` ao elemento html. A implementação da preferência do sistema e da persistência será feita na aplicação.

## 3. Biblioteca de componentes

| Componente | Variantes e estados |
|---|---|
| Botão | Primário, secundário, ícone; padrão, hover, foco, pressionado, desabilitado, carregando |
| Card | Informativo, navegável, arcano, ferramenta; título, descrição, ícone/ilustração e tags |
| Input | Data de nascimento, texto, busca; vazio, preenchido, foco, inválido, desabilitado |
| Etiqueta | Palavra-chave, categoria, etapa, arcano; texto sempre legível |
| Navegação | Item, grupo expansível, ativo, recolhido, menu móvel |
| Busca global | Campo de busca, resultados categorizados, sem resultados, tecla Esc |
| Progresso | Barra, contagem, estado não iniciado/concluído |
| Carta de arcano | Número, nome, ilustração, palavras-chave, luz e sombra |
| Feedback | Estado vazio, erro, sucesso, carregamento; mensagem clara e ação quando cabível |
| Modal | Título, conteúdo, fechar, confirmação; foco contido e devolvido ao gatilho |

O CSS entregue contém os tokens e referências iniciais para botão, card, input e etiqueta. Os demais componentes e estados devem ser implementados na stack do projeto.

## 4. Estrutura responsiva

**Desktop:** barra lateral de referência de 272 px; cabeçalho com marca, busca e tema; área de conteúdo com largura máxima de 1152 px. Grade flexível de cards.

**Mobile:** menu recolhível, busca em painel, textos legíveis sem zoom, cards em uma ou duas colunas conforme o espaço, ações primárias em destaque. Abaixo de 768 px é a hipótese inicial para recolher a barra lateral — ajustar após testar conteúdo real.

**Navegação proposta:** Início; Autoconhecimento (Arcano pessoal, Arcano anual); Biblioteca dos 22 Arcanos. Jornada do Louco e Meu grimório são módulos futuros, não requisitos do MVP.

## 5. Padrões de interação e acessibilidade

- Controles operáveis por toque e teclado, com área-alvo de pelo menos 44 × 44 px como padrão interno.
- Não depender somente de cor para comunicar seleção, sucesso ou erro.
- Incluir foco visível, rótulos de formulário e texto alternativo em ilustrações informativas; imagens decorativas devem ter alt vazio.
- Validar contraste de texto normal (meta de 4,5:1), texto grande e elementos gráficos essenciais (meta de 3:1).
- Respeitar preferência por movimento reduzido. Usar animações breves, nunca obrigatórias.
- Evitar fontes monoespaçadas em parágrafos longos.
- Conferir o layout em mobile, tablet e desktop, nos dois temas.

## 6. Organização no projeto

Estrutura sugerida, independente de framework:

```
styles/
  design-tokens.css
  components.css
assets/
  illustrations/
    mascote-louco.png
components/
  Button
  Card
  Input
  Badge
  Sidebar
  ArcanoCard
pages/
  Home
  ArcanoPessoal
  ArcanoAnual
  Biblioteca
```

Em ASP.NET Core MVC, os estilos e imagens podem ficar em `wwwroot/css` e `wwwroot/images`; componentes comuns podem ser Partial Views ou View Components. Se o frontend for separado, adaptar a estrutura ao framework escolhido.

## 7. Checklist de entrega

1. Integrar tokens CSS e fontes, sem alterar regras de cálculo.
2. Implementar tema claro e escuro.
3. Construir os componentes base e uma página de catálogo de componentes para testes.
4. Montar layout, cabeçalho e navegação responsiva.
5. Aplicar o design à página inicial, arcano pessoal, arcano anual e biblioteca.
6. Testar contraste, teclado, formulários e dispositivos; ajustar antes da publicação.
7. Registrar alterações no guia com controle de versão.

**Critério de consistência:** toda nova tela deve reutilizar os tokens e componentes existentes; qualquer nova variação deve ser documentada neste guia.

## Integração inicial no Next.js

Tokens preservados em frontend/src/styles/design-tokens.css. Página inicial e calculadora usam as classes de referência e estilos semânticos em globals.css. Tema segue o sistema até uma escolha explícita, persistida localmente. Fontes usam por enquanto os fallbacks definidos nos tokens; arquivos de Space Mono e DM Sans ainda não foram incorporados. O mascote aprovado foi integrado à página inicial. Biblioteca, arcano anual e catálogo de componentes permanecem como etapas futuras.
## Mascote integrado

O PNG aprovado está em `frontend/public/images/mascote-louco.png`, preservado sem edição. A página inicial o apresenta com texto alternativo, proporção preservada e largura responsiva de 280 px no desktop e 180 px no celular. O Dockerfile inclui os arquivos públicos na imagem final.

## Reformulação — grimório digital

Layout compartilhado em AppShell: cabeçalho fixo, navegação recolhível no desktop (a partir de 1024 px), drawer modal nativo em tablet/celular, busca no catálogo e controle de tema sincronizado. Diálogos usam contenção de foco nativa, Escape e devolução de foco ao botão de abertura.

Space Mono e DM Sans são incorporadas via next/font e servidas pelo próprio Next.js; o build precisa de acesso ao Google Fonts. A página inicial segue a referência com banner sálvia, mascote original à direita, quatro cards e destaque do Louco. Cores e componentes reutilizam os tokens semânticos; hero usa mistura de sálvia e fundo. Cards coloridos preservam texto obsidiana em ambos os temas.

Rotas ativas: /, /arcano-pessoal, /arcanos e /arcanos/[number]. O catálogo mantém integralmente os textos fornecidos. Arcano anual, sombra, jornada e grimório apresentam páginas informativas de disponibilidade futura. Nenhuma porcentagem ou conclusão de aprendizado é simulada. A regra de cálculo pessoal permanece inalterada.

Esta seção substitui as observações anteriores sobre fontes pendentes, dimensões do mascote na home e biblioteca futura.
