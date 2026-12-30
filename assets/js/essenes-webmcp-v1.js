(() => {
  const context = document.modelContext ?? navigator.modelContext;
  if (typeof context?.registerTool !== 'function') return;

  const tool = {
    "name": "consultar_essenes",
    "description": "Consulta informações públicas da Essenes sobre atendimento, ferramentas gratuitas ou contato.",
    "inputSchema": {
      "type": "object",
      "properties": {
        "assunto": {
          "type": "string",
          "enum": [
            "atendimento",
            "ferramentas",
            "contato"
          ],
          "description": "Tema da consulta."
        }
      },
      "required": [
        "assunto"
      ],
      "additionalProperties": false
    },
    "annotations": {
      "readOnlyHint": true,
      "openWorldHint": false
    }
  };

  async function execute(input, { signal } = {}) {
    if (!tool.inputSchema.properties.assunto.enum.includes(input?.assunto) ||
        Object.keys(input).length !== 1) {
      throw new Error('Escolha atendimento, ferramentas ou contato.');
    }
    const response = await fetch('/assets/essenes-informacoes.json', { signal });
    if (!response.ok) throw new Error('Informações indisponíveis no momento.');
    const { info } = await response.json();
    return { content: [{ type: 'text', text: info[input.assunto] }] };
  }

  async function register() {
    await context.registerTool({ ...tool, execute });
  }
  const registration = register();
  context.waitForToolsUntil?.(registration);
  registration.catch(error => console.warn('Essenes WebMCP:', error));
})();
