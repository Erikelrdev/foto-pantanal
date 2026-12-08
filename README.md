<div align="center">

**VÁRZEA GRANDE · MT**

# Foto Pantanal

Uma vitrine de presentes e decoração que liga o catálogo da loja ao atendimento pelo WhatsApp.

[**Ver código da aplicação**](./src) · [**Baixar código-fonte (.zip)**](https://github.com/Erikelrdev/foto-pantanal/raw/refs/heads/main/foto-pantanal.zip)

[![Abrir a loja](https://img.shields.io/badge/Abrir_a_loja-00695C?style=for-the-badge)](https://foto-pantanal-presentes.lovable.app/)

[<img src="./demo-qr.png" width="205" alt="QR code para abrir a loja no celular">](https://foto-pantanal-presentes.lovable.app/)

**Aponte a câmera do celular para visitar a loja.**

</div>

---

## Da vitrine ao carrinho · roteiro para a banca

| Na demonstração | No código |
| --- | --- |
| **1. Escolha um presente.** Abra a vitrine e localize o produto no catálogo. | A [página inicial](./src/routes/index.tsx) exibe os produtos. A função [`getCatalogue`](./src/lib/store.functions.ts#L20) consulta o catálogo no servidor. |
| **2. Adicione o produto ao carrinho.** Mostre como a quantidade disponível limita a compra. | [`availableQuantity` e `availableAddition`](./src/lib/store.ts#L39) concentram as regras de estoque. Abra os [testes dessas regras](./src/test/store.test.ts) para discutir os casos de limite. |
| **3. Recarregue a página.** Confira que o carrinho continua preenchido. | [`readStored` e `writeStored`](./src/lib/shopping-storage.ts#L10) recuperam e salvam os dados no navegador. Os [testes de armazenamento](./src/test/shopping-storage.test.ts) mostram os cenários previstos. |

Para explicar o fechamento sem enviar um pedido real, abra [`registerOrder`](./src/lib/store.functions.ts#L87) e depois [`receiptWhatsapp`](./src/lib/store.ts#L46), que monta a mensagem a partir do comprovante.

## Mapa do projeto

| Área | Arquivos |
| --- | --- |
| Interface e navegação | [Rotas](./src/routes) · [Cadastro de cliente](./src/routes/cadastro-cliente.tsx) · [Painel administrativo](./src/routes/_authenticated/admin.tsx) |
| Regras e acesso aos dados | [Regras da loja](./src/lib/store.ts) · [Funções do servidor](./src/lib/store.functions.ts) |
| Banco de dados | [Migrações SQL](./drizzle/migrations) · [Integração com Supabase](./src/integrations/supabase) |
| Validação do projeto | [Testes automatizados](./src/test) · [Comandos disponíveis](./package.json) |

A interface usa React, TypeScript, TanStack Start e Tailwind CSS. O projeto foi desenvolvido com [Lovable](https://lovable.dev) e usa Supabase para autenticação e banco de dados PostgreSQL.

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

**Imagens e dados.** A exportação inclui referências às fotos em [src/assets](./src/assets). Os arquivos de imagem ficam no Lovable. Para reproduzir a vitrine fora dele, disponibilize as fotos nos caminhos indicados ou atualize as referências. A cópia do código não inclui os dados de produção.

---

Apresentação de [Yan Erike Lara Dias · Erike.dev](https://github.com/Erikelrdev)
