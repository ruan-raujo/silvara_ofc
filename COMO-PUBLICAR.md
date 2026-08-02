# Como publicar o Mostruário LEWOLYTA (Vercel + Supabase)

O site inteiro (HTML/CSS/JS) continua o mesmo de antes, só que agora ele lê e
escreve num **banco de dados de verdade na nuvem** (Supabase), em vez de
`localStorage`. Isso quer dizer: você atualiza pelo `admin.html`, e qualquer
pessoa que abrir o site — em qualquer dispositivo — vê a atualização.

Siga os passos na ordem. Leva uns 15-20 minutos na primeira vez.

## Parte 1 — Criar o banco de dados (Supabase)

1. Vá em **supabase.com** e crie uma conta grátis (dá pra entrar com GitHub).
2. Clique **New project**. Dê um nome (ex: `lewolyta`), crie uma senha forte
   para o banco (guarde essa senha em outro lugar, você não vai precisar
   dela no dia a dia, mas é bom ter salva) e escolha uma região próxima do
   Brasil (ex: `South America (São Paulo)`).
3. Espere o projeto terminar de ser criado (1-2 minutos).
4. No menu lateral, vá em **SQL Editor** → **New query**.
5. Abra o arquivo `supabase-setup.sql` (está junto com estes arquivos),
   copie **tudo** e cole no editor. Clique **Run**.
   - Isso cria as tabelas `products` e `variants`, as regras de permissão
     (leitura pública, escrita só para o admin logado), o bucket de fotos
     `product-images`, e já popula com a peça de exemplo (T-Shirt Confort
     Adulto).
6. Vá em **Authentication → Users → Add user → Create new user**.
   - Coloque o e-mail e a senha que você (a pessoa que vai gerenciar o
     catálogo) vai usar para entrar em `admin.html`.
   - Marque a opção de já confirmar o e-mail automaticamente, se ela
     aparecer (senão o Supabase pode pedir confirmação por e-mail antes do
     primeiro login).
7. Vá em **Project Settings → API**. Você vai precisar de dois valores:
   - **Project URL**
   - **anon public key**

## Parte 2 — Ligar o site ao banco

1. Abra o arquivo `js/config.js` neste projeto.
2. Troque:
   ```js
   const SUPABASE_URL = 'COLE_AQUI_A_URL_DO_SEU_PROJETO';
   const SUPABASE_ANON_KEY = 'COLE_AQUI_A_ANON_KEY_DO_SEU_PROJETO';
   ```
   pelos valores que você copiou no passo anterior. (Sim, tudo bem essa
   chave `anon` ficar visível no código do site — ela é pública por design;
   quem protege os dados são as regras que o `supabase-setup.sql` criou.)
3. Salve o arquivo.

## Parte 3 — Colocar o código no GitHub

1. Crie uma conta grátis em **github.com**, se ainda não tiver.
2. Clique **New repository**, dê um nome (ex: `mostruario-lewolyta`), deixe
   como **Private** ou **Public** (tanto faz), e crie.
3. Suba os arquivos desta pasta (`index.html`, `admin.html`, `css/`, `js/`,
   `images/` etc.) para esse repositório. Duas formas fáceis:
   - **Sem usar terminal:** na página do repositório, clique
     **Add file → Upload files**, arraste a pasta inteira, e confirme
     o commit.
   - **Com terminal**, dentro da pasta do projeto:
     ```bash
     git init
     git add .
     git commit -m "primeira versão"
     git branch -M main
     git remote add origin https://github.com/SEU-USUARIO/mostruario-lewolyta.git
     git push -u origin main
     ```

## Parte 4 — Publicar no Vercel

1. Vá em **vercel.com** e crie uma conta (entrar com GitHub é o mais rápido
   — assim ele já enxerga seus repositórios).
2. Clique **Add New → Project**.
3. Escolha o repositório `mostruario-lewolyta` e clique **Import**.
4. Como é um site estático (sem framework), o Vercel deve detectar
   automaticamente e não pedir nenhuma configuração de build — se ele
   perguntar, deixe **Framework Preset: Other** e **Build Command / Output
   Directory em branco**.
5. Clique **Deploy**. Em cerca de 1 minuto seu site estará no ar num
   endereço tipo `mostruario-lewolyta.vercel.app`.
6. (Opcional) Em **Project Settings → Domains**, você pode ligar um domínio
   próprio que você já tenha comprado.

A partir de agora, toda vez que você quiser mudar algo no código e subir a
nova versão, é só dar `git push` de novo (ou fazer upload dos arquivos
alterados no GitHub) — o Vercel republica sozinho.

## Como usar no dia a dia

- **Vitrine (clientes veem):** `https://seu-site.vercel.app/index.html`
- **Painel admin (só você):** `https://seu-site.vercel.app/admin.html`
  → entre com o e-mail/senha que você criou no passo 1.6.
  → tudo que você adicionar/excluir vai para o Supabase, e a vitrine
    atualiza sozinha em até 15 segundos (ou basta a pessoa dar F5).

## Se algo der errado

- **"Erro ao salvar" no admin:** confira se `js/config.js` tem a URL e a
  chave certas, e se você rodou o `supabase-setup.sql` inteiro.
- **Login não funciona:** confira em Supabase → Authentication → Users se
  o usuário existe e o e-mail está confirmado.
- **Fotos não aparecem:** confira em Supabase → Storage se o bucket
  `product-images` existe e está marcado como **Public**.
