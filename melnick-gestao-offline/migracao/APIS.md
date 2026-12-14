# Inventário de APIs — e o acesso de cada uma (independente do Nico)

Levantado a partir do código do site + testado deste ambiente. A ideia:
usar as **mesmas** APIs, mas pela **nossa** porta, sem passar pelo Nico.

## A) Públicas e abertas — acesso livre, JÁ funcionam sem o Nico ✅

Testadas agora, direto, sem chave e sem backend dele:

| Serviço | Host | Para que serve | Teste |
|---|---|---|---|
| **Prefeitura POA / SMAMUS (GIS)** | `gis-smamus.portoalegre.rs.gov.br` | Lotes fiscais, nº do imóvel, curvas de nível | ✅ 200 — 283.290 lotes |
| **Prefeitura Canoas (GIS)** | `geo.canoas.rs.gov.br` | Zonas de uso (PDUA), topográfico | ✅ 200 |
| **OpenStreetMap (tiles)** | `tile.openstreetmap.org` | Mapa base | ✅ 200 |
| **Nominatim (geocoding)** | `nominatim.openstreetmap.org` | Buscar endereço → coordenada | ✅ 200 |
| **ArcGIS Online (bases)** | `server.arcgisonline.com` | Satélite, topo, cinza claro | ✅ 200 |
| **ArcGIS Wayback (satélite histórico)** | `wayback.maptiles.arcgis.com` | Imagem de satélite por data | ✅ 200 |
| **Banco Central (INCC, série 192)** | `api.bcb.gov.br` | Índice p/ corrigir valores | pública (BC instável no teste: 502/503) |
| **Procempa (mapas POA)** | `mapaspoa-prod-2020.procempa.com.br` | Camadas extras POA | pública (raiz 403, normal p/ tile server) |

**Acesso a estas: nada a fazer.** São abertas e já estão ligadas na cópia. Zero Nico.

## B) Precisam de conta/chave PRÓPRIA — só você pode criar (exige sua conta/billing)

Eu não consigo abrir conta, habilitar billing nem gerar chave no seu nome. O que eu
faço: deixo **tudo fiado no código**, e no momento que você colar a chave, funciona.

| Serviço | O que precisa | Por quê | Quem faz |
|---|---|---|---|
| **Google Maps Platform** (`maps.googleapis.com`) | Chave sua (Google Cloud + billing; Maps JS + Geocoding) | A chave do Nico é travada no domínio Netlify dele — não roda na nossa | Você cria a chave · eu ploto no `config.js` |
| **Órulo** (lançamentos) | Seu `client_id` + `secret` (você já tem) | Hoje passa por um Edge Function dentro da Supabase do Nico | Eu reescrevo (ver abaixo) · você fornece a credencial |

### Órulo sem depender do Nico — a saída limpa p/ app local
A Órulo exige segredo (não pode ficar exposto no navegador) e provavelmente bloqueia
chamada direta do browser (CORS). Por isso o Nico pôs um proxy server-side. Como a
nossa versão é **local**, a melhor saída é um **proxy local**: o próprio `servir.py`
ganha uma rota `/orulo` que fala com a Órulo usando a sua credencial guardada **num
arquivo na sua máquina** (`migracao/orulo.secret`, fora do Git). Nada de nuvem, nada
do Nico, segredo nunca exposto. (Preciso do formato de autenticação da Órulo p/ montar.)

## C) O backend (não é "API externa" — é a casa dos dados)

| Item | Decisão |
|---|---|
| **Supabase do Nico** (`lyuwldmlgpdyexrvmqvl`) | Não invadir, não clonar dados. |
| Módulos que vivem de **dado público** (mapa, ITBI, prefeitura, satélite, mercado via Órulo) | **Não precisam** de Supabase. Funcionam só com as APIs de (A) + (B). |
| Módulos de **fluxo interno** (projetos, negócios, comitês, tarefas, anexos) | Guardam dados **no** Supabase. Para rodarem, precisariam de uma Supabase **nossa, vazia** — e aí começam do zero. |

## Resumo do acesso

- **Públicas (A):** acesso garantido e testado. Nada a providenciar.
- **Google Maps + Órulo (B):** dependem de **você** criar/fornecer a credencial. Eu faço toda a fiação.
- **Supabase (C):** opcional — só se você quiser os módulos de fluxo interno (com dados novos, do zero).
