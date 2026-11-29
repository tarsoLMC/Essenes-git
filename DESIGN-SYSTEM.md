# Essenes — Design System V1
Etapa 03. CSS nativo, sem novas dependencias.
Fonte de verdade: assets/css/essenes-design-system-v1.css.
Tokens --es-* em tres camadas: valores primitivos, aliases semanticos e componentes.
Preservar Manrope e Cormorant, verde institucional e tons creme.
Componentes migrados: botoes primarios e acoes principais, foco visivel, cards de ferramentas e espacamento mobile de secoes.
Botoes principais: 48px de altura minima, fonte 13px, raio 999px. Cards: raio 16px.
A escala de espacamento usa 8, 12, 16, 20, 24 e 32px. Nao alterar cores funcionais do grafico ou o menu inferior nesta etapa.
CSS deve ser carregado apos os estilos existentes, mantendo regras especificas de pagina quando necessario.
Migracao incremental: estilos antigos permanecem para compatibilidade; novas mudancas devem usar tokens existentes quando aplicaveis.
Validacao: fixture Chromium com tres familias de componentes, 320/360/390/430/1280px; sintaxe CSS, referencias de tokens, contraste primario e hover. Nao equivale a teste de todas as paginas reais.
