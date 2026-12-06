# Como rodar o Novidade

## Jogar
Abra no navegador: https://tenistos.github.io/Novidade/

### Instalar no celular
- **Android (Chrome):** abra o endereço, toque no menu ⋮ e em **Instalar app** (ou **Adicionar à tela inicial**).
- **iPhone (Safari):** abra o endereço, toque em **Compartilhar** e em **Adicionar à Tela de Início**.

Depois da primeira visita, o jogo abre mesmo sem internet.

## Publicação automática
Toda vez que uma versão nova é enviada ao GitHub (ramo `main`), o GitHub:
1. roda os testes das regras;
2. monta o jogo;
3. publica no endereço acima.

Para ver o andamento: no GitHub, aba **Actions** do repositório `Novidade`.

### Ligar o GitHub Pages (uma vez só)
No repositório `Novidade` no GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Para quem for mexer no código
Precisa do Node.js 22.

```bash
npm install
```

```bash
npm run dev
```
Abre o jogo em modo de desenvolvimento, atualizando a cada mudança.

```bash
npm test
```
Roda os testes das regras (arquivo `src/engine/game.test.ts`).

## Onde fica cada coisa
- `REGRAS.md`: as regras, fonte da verdade.
- `DESIGN.md`: as decisões de cada fase.
- `src/engine/`: o motor de regras, sem nenhuma parte visual.
- `src/ai/`: os adversários (três níveis).
- `src/ui/`: mesa, cartas, animações, sons e música, retratos em vitral (`vitral.ts`, `portraits.ts`) e as telas de Perfil, Montador e Oficina (`screens.ts`).
- `src/profile.ts`: perfil guardado no aparelho (personagem, cacos, compras, medalhões).
- `public/`: ícones, manifesto e service worker (instalação no celular).
- `prototipos/`: os protótipos usados para decidir o visual (referência).
- `assets/`: cartas (domínio público, ver `LICENCA-CARTAS.md`) e imagem da capa.
