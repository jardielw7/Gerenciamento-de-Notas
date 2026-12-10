# NotaCerta — Gerenciamento de Notas e Matrículas

Projeto acadêmico em HTML, CSS e JavaScript.

## Como executar
1. Extraia o arquivo ZIP.
2. Abra `index.html` em um navegador atualizado.
3. O sistema funciona localmente, sem instalação ou servidor.

## Funcionalidades
- Visão geral com indicadores e alunos recentes.
- Cadastro, consulta, edição e exclusão de matrículas.
- Validação de campos obrigatórios e matrícula duplicada.
- Pesquisa de alunos por nome, matrícula, turma ou responsável.
- Lançamento, edição, exclusão e pesquisa de notas.
- Filtro por disciplina e cálculo automático da média.
- Persistência no navegador com `localStorage`.
- Interface responsiva e em português.

## Dados
O sistema inicia com registros demonstrativos fictícios. Os dados ficam salvos no navegador utilizado e não são enviados para um servidor. Para limpar os dados de demonstração, abra as ferramentas do navegador e limpe o armazenamento local deste site.

## Publicação (GitHub + Vercel)
1. Crie um repositório no GitHub e envie `index.html`, `style.css`, `script.js` e `README.md`.
2. Entre na Vercel e escolha **Add New → Project**.
3. Importe o repositório do GitHub.
4. Como é um site estático, mantenha as configurações padrão e clique em **Deploy**.
5. A Vercel fornecerá o endereço público do site.

Observação: o `localStorage` é específico de cada navegador/dispositivo. Para compartilhar cadastros entre usuários seria necessário criar um backend e um banco de dados.
