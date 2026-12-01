import { maintainMeta } from './metaRetention';
import { logError } from './diagnostics';
import { config } from './config';
import { RiotClient } from './riot';
import { Store } from './supabase';
import { collectPlayers } from './collectPlayers';
import { collectMatches, collectorExitCode } from './collectMatches';
try {
  const settings = config();
  const startedAt = Date.now();
  const riot = new RiotClient(settings.riotKey, settings.delayMs, undefined, undefined, {
    deadline: startedAt + settings.collectionMinutes * 60000,
    maxRequests: settings.requestLimit,
  });
  const store = new Store(settings.url, settings.secret);
  const { players, observed } = await collectPlayers(riot, store, settings.playersLimit);
  // Rotate the first player each hour so rediscovery does not always favor the same accounts.
  const offset = Math.floor(Date.now() / 3600000) % Math.max(1, players.length);
  const orderedPlayers = [...players.slice(offset), ...players.slice(0, offset)];
  const result = await collectMatches(
    riot,
    store,
    orderedPlayers,
    observed,
    settings.matchesPerPlayer,
  );
  for (const [name, value] of Object.entries(result)) console.log(`${name}: ${value}`);
  process.exitCode = collectorExitCode(result);
  if (!(await maintainMeta(store, result, startedAt + 25 * 60000))) process.exitCode = 1;
} catch (error) {
  logError(error, { stage: 'Collector setup / player collection / existing match lookup' });
  process.exitCode = 1;
}
