// Checks Sen Atlas data files: sources, numeric values, unique ids, year coverage.
import { HEADLINES } from '../app/data/headline.js';
import { INDICATORS } from '../app/data/indicators.js';
import { RELEASES } from '../app/data/releases.js';
import { SERIES as people } from '../app/data/series-people.js';
import { SERIES as economy } from '../app/data/series-economy.js';
import { SERIES as trade } from '../app/data/series-trade.js';
import { SERIES as work } from '../app/data/series-work.js';
import { SERIES as society } from '../app/data/series-society.js';
import { SERIES as environment } from '../app/data/series-environment.js';

const series = { ...people, ...economy, ...trade, ...work, ...society, ...environment };
const errors = [];
const seen = new Set();

function num(v, where) {
  if (typeof v !== 'number' || !Number.isFinite(v)) errors.push(where + ' is not a finite number');
}

for (const h of HEADLINES) {
  if (seen.has(h.id)) errors.push('duplicate headline ' + h.id);
  seen.add(h.id);
  if (!h.source || !h.source_url || !h.year) errors.push('headline ' + h.id + ' missing source or year');
  num(h.value, 'headline ' + h.id);
}

const ids = new Set();
const byTopic = {};
for (const ind of INDICATORS) {
  if (ids.has(ind.id)) errors.push('duplicate indicator ' + ind.id);
  ids.add(ind.id);
  if (!ind.source || !ind.source_url) errors.push(ind.id + ' missing source');
  byTopic[ind.topic] = (byTopic[ind.topic] || 0) + 1;
  const block = series[ind.id];
  if (!block || !block.VNM || block.VNM.length === 0) {
    errors.push(ind.id + ' has no Viet Nam year data');
    continue;
  }
  let latest = 0;
  for (const iso of Object.keys(block)) {
    for (const pair of block[iso]) {
      if (!Array.isArray(pair) || pair.length !== 2) errors.push(ind.id + ' ' + iso + ' bad pair');
      else {
        num(pair[0], ind.id + ' year');
        num(pair[1], ind.id + ' ' + iso + ' ' + pair[0]);
        if (iso === 'VNM' && pair[0] > latest) latest = pair[0];
      }
    }
  }
  console.log(ind.topic + '\t' + ind.id + '\tlatest ' + latest + '\t' + block.VNM.length + ' VNM years');
}

for (const id of Object.keys(series)) {
  if (!ids.has(id)) errors.push('series without catalogue entry: ' + id);
}

for (const r of RELEASES) {
  if (!r.source || !r.source_url || !r.period) errors.push('release missing source or period: ' + r.label);
  num(r.value, 'release ' + r.label + ' ' + r.period);
}

console.log('topics ' + JSON.stringify(byTopic));
console.log('indicators ' + INDICATORS.length + ' headlines ' + HEADLINES.length + ' releases ' + RELEASES.length);
if (errors.length) {
  console.log('FAIL');
  for (const e of errors) console.log(' - ' + e);
  process.exit(1);
}
console.log('OK');
