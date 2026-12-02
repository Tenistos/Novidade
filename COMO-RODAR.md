# Como rodar o Novidade

## Jogar
Abra no navegador: https://tenistos.github.io/novidade/
(o endereço passa a funcionar depois da primeira publicação no GitHub).

## Publicação automática
Toda vez que uma versão nova é enviada ao GitHub (ramo `main`), o GitHub:
1. roda os testes das regras;
2. monta o jogo;
3. publica no endereço acima.

Para ver o andamento: no GitHub, aba **Actions** do repositório `novidade`.

### Ligar o GitHub Pages (uma vez só)
No repositório `novidade` no GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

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
- `prototipos/`: os protótipos usados para decidir o visual (referência).
- `assets/`: cartas (domínio público, ver `LICENCA-CARTAS.md`) e imagem da capa.
