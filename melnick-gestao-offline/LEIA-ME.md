# TM – Terrenos Melnick · cópia offline

Réplica fiel do site publicado em `melnick-gestao-atividades.netlify.app`, para rodar
localmente na sua máquina, **sem estar hospedado em lugar nenhum** (nada público).
São exatamente os mesmos arquivos que o site entrega ao navegador — mesmo HTML, CSS,
JavaScript e dados — sem nenhuma alteração de código.

## Como abrir

O app precisa ser servido por um endereço local (ele carrega arquivos `data/*.json`
via `fetch`, que o navegador bloqueia se você abrir o `index.html` com duplo clique).
Por isso vai junto um servidor local mínimo em Python — ele serve só em `127.0.0.1`
(sua máquina), nunca na rede.

- **macOS:** duplo clique em `INICIAR-mac.command`
- **Windows:** duplo clique em `INICIAR-windows.bat`
- **Qualquer sistema (terminal):**

```bash
python3 servir.py
```

Abre em `http://127.0.0.1:8787/index.html`. Para parar, feche a janela/terminal.
Para trocar a porta: `python3 servir.py 9000`.

## O que é "offline" aqui

"Offline" = **não hospedado / não público**. Roda só na sua máquina.
**Não** significa "sem internet": o app continua conversando com as mesmas APIs
que o original, porque é isso que faz ele funcionar:

- **Supabase** (login, dados, armazenamento) — `lyuwldmlgpdyexrvmqvl.supabase.co`
- **Google Maps**, **OpenStreetMap/Nominatim**, **ArcGIS** (prefeituras POA/Canoas)
- **Banco Central** (índice INCC)

As chaves em `js/config.js` (Supabase *anon* e Google Maps) são **públicas por
desenho** — qualquer visitante do site as recebe. A segurança real dos dados está
nas políticas RLS + lista de acesso do Supabase, que esta cópia **não** contorna:
você ainda precisa fazer login com uma conta autorizada para ver qualquer coisa.

## Estrutura

```
index.html            página principal
manifest.json, sw.js  PWA (o service worker não registra em arquivo local — normal)
css/                  styles.css, leaflet.css, imagens de camadas
js/                   27 scripts (app, mapa, ITBI, mercado, projeto, etc.)
assets/, icons/, img/ logos e ícones
data/                 itbi_poa.json, itbi_imoveis.json (base ITBI embarcada)
```

## Observação de privacidade (importante)

Baixar e montar esta cópia usa apenas arquivos **públicos** e não dispara nenhum
aviso — é indistinguível de uma visita normal ao site.

Mas **usar** o app (fazer login, consultar) fala com o backend Supabase acima. Quem
administra esse projeto Supabase pode ver logins, consultas e, principalmente, os
**logs de erro**: o `js/erros.js` envia erros para a tabela `erros_app` com seu
e-mail, rota e navegador. Rodar local **não** esconde isso.

Se quiser que a cópia local **não** reporte erros ao backend, basta esvaziar o
`js/erros.js` (deixar o arquivo em branco). Essa é a única diferença de comportamento
possível; o resto é idêntico ao original.
