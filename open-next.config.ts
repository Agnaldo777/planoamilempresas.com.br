/**
 * OpenNext Cloudflare config — ADR-011.
 *
 * Estratégia de cache (15/12/2026 — corrige 5xx / erro 1102 por CPU):
 * - Sem cache configurado, toda página (inclusive as pré-renderizadas no build)
 *   era renderizada de novo a cada visita (`x-nextjs-cache: MISS`), e o Worker
 *   estourava o limite de CPU sob carga moderada (56-71% de 5xx na varredura).
 * - `staticAssetsIncrementalCache`: serve o HTML pré-renderizado no build a
 *   partir dos assets do Worker (não precisa de R2 nem de KV). Populado pelo
 *   `opennextjs-cloudflare deploy` (ver .github/workflows/cloudflare-pages-deploy.yml).
 * - `withRegionalCache` (long-lived): guarda na Cache API da Cloudflare as
 *   páginas geradas sob demanda (ex.: prestadores fora do build), para não
 *   renderizar de novo a cada visita no mesmo datacenter.
 * - `enableCacheInterception`: devolve a página em cache antes de carregar o
 *   servidor Next.js (menos CPU por request). Desligar se um dia usar PPR.
 * - Para ISR com revalidação persistente no futuro: trocar o store por
 *   `r2IncrementalCache` (requer R2 ativo + bucket `planoamilempresas-opennext-cache`).
 *
 * Refs:
 *   - https://opennext.js.org/cloudflare/caching
 *   - docs/decisions/adr-011-deployment-platform-cloudflare.md
 */
import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import staticAssetsIncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';

export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(staticAssetsIncrementalCache, {
    mode: 'long-lived',
  }),
  enableCacheInterception: true,
});
