# Como publicar no Netlify (com Banco de Ideias compartilhado)

Este projeto tem uma parte dinâmica (a Netlify Function `netlify/functions/ideias.mts`,
que guarda o Banco de Ideias no Netlify Database). Por causa disso, **arrastar a pasta
direto em app.netlify.com (deploy manual) não funciona** — esse tipo de deploy não
roda `npm install`, então a function fica sem as dependências do banco e vai
dar erro 500.

Use um dos dois caminhos abaixo.

---

## Opção A — Conectar um repositório Git (recomendado)

1. Crie um repositório (GitHub, GitLab ou Bitbucket) e suba esta pasta inteira nele
   (incluindo `netlify.toml`, `package.json` e a pasta `netlify/functions`).
2. Em https://app.netlify.com/, clique em **"Add new site" → "Import an existing project"**.
3. Escolha o repositório.
4. Configurações de build:
   - **Build command:** deixe em branco (não há build de front-end, é HTML puro)
   - **Publish directory:** `public`
   - Netlify vai detectar `netlify.toml` automaticamente e instalar as
   dependências do Netlify Database antes de publicar as functions e aplicar as migrações.
5. Clique em **Deploy**. Pronto — o site e a function sobem juntos.

Qualquer novo commit no repositório republica o site automaticamente.

---

## Opção B — Netlify CLI (sem precisar de repositório)

1. Instale o Netlify CLI (uma vez só):
   ```
   npm install -g netlify-cli
   ```
2. Dentro desta pasta, instale as dependências:
   ```
   npm install
   ```
3. Faça login:
   ```
   netlify login
   ```
4. Publique:
   ```
   netlify deploy --prod
   ```
   Na primeira vez, o CLI pergunta se quer criar um site novo — responda que sim
   e siga as perguntas (nome do site, diretório de publicação = `public`).

O CLI empacota a function com as dependências já instaladas localmente e aplica
as migrações do banco durante a publicação.

---

## Depois de publicado

- O site abre em `https://SEU-SITE.netlify.app`.
- A aba **Banco de Ideias** vai mostrar "Sincronizado com o servidor." quando a
  function estiver funcionando. Se aparecer uma mensagem de erro em vermelho,
  confira em **Netlify → Functions** (no painel do site) se `ideias` aparece
  como função ativa e veja o log de erros por lá.
- No primeiro acesso, o banco vazio recebe automaticamente as ideias iniciais
  incluídas no projeto.
- Os dados ficam guardados no **Netlify Database** do próprio site — não precisa
configurar banco de dados externo nem variáveis de ambiente.
- Checklists e o Registro de Testes (aba Testes) continuam salvos só no
  navegador de cada pessoa (`localStorage`), como antes. Se quiser que eles
  também virem compartilhados via servidor, é só pedir — o mesmo padrão usado
  aqui (Netlify Function + Database) se aplica a eles.
