<div align="center">

**VÁRZEA GRANDE · MT**

# Foto Pantanal

Uma vitrine de presentes e decoração que liga o catálogo da loja ao atendimento pelo WhatsApp.

[**Baixar código-fonte (.zip)**](https://github.com/Erikelrdev/foto-pantanal/raw/refs/heads/main/foto-pantanal.zip)

[![Abrir a loja](https://img.shields.io/badge/Abrir_a_loja-00695C?style=for-the-badge)](https://foto-pantanal-presentes.lovable.app/)

[<img src="./demo-qr.png" width="205" alt="QR code para abrir a loja no celular">](https://foto-pantanal-presentes.lovable.app/)

**Aponte a câmera do celular para visitar a loja.**

</div>

---

## Demonstração na feira

1. Abra o catálogo e escolha um presente, como uma caneca ou um porta-retrato.
2. Adicione o produto ao carrinho. Altere a quantidade e observe o total.
3. Recarregue a página para mostrar como o carrinho permanece salvo no navegador.

A demonstração abre a loja publicada. Encerre antes de confirmar um pedido ou enviar uma mensagem. Evite cadastrar dados de visitantes.

## Por dentro do projeto

A interface usa **React, TypeScript, TanStack Start e Tailwind CSS**. O **Supabase** cuida da autenticação e do banco PostgreSQL. O projeto foi desenvolvido com [Lovable](https://lovable.dev).

| O que explorar | Onde começar |
| --- | --- |
| Vitrine e catálogo | Página inicial (`src/routes/index.tsx`) |
| Carrinho e validações | Armazenamento local (`src/lib/shopping-storage.ts`) e regras da loja (`src/lib/store.ts`) |
| Cadastro e pedidos | Cadastro de cliente (`src/routes/cadastro-cliente.tsx`) e funções do servidor (`src/lib/store.functions.ts`) |
| Administração e permissões | Painel (`src/routes/_authenticated/admin.tsx`) e migrações SQL (`drizzle/migrations`) |
| Testes automatizados | Casos de teste (`src/test`) |

## Executar localmente

Use Bun e um projeto Supabase de teste. Baixe e extraia o ZIP. Na pasta que contém o arquivo `package.json`, execute

```sh
bun install --frozen-lockfile
cp .env.example .env
```

Preencha o arquivo local com as variáveis do ambiente de teste. Mantenha a chave de serviço apenas no servidor. Revise as migrações e aplique-as na ordem numérica em um banco de teste vazio. O painel requer uma conta autorizada.

```sh
bun run dev
```

Para verificar o projeto, execute `bun run test` e `bun run build`.

**Imagens e dados.** A exportação inclui referências às fotos em src/assets (`src/assets`). Os arquivos de imagem ficam no Lovable. Para reproduzir a vitrine fora dele, disponibilize as fotos nos caminhos indicados ou atualize as referências. A cópia do código não inclui os dados de produção.

---

Apresentação de [Yan Erike Lara Dias · Erike.dev](https://github.com/Erikelrdev)
