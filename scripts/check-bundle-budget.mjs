import fs from 'node:fs';
import path from 'node:path';

const MAX_ENTRY_KB = Number(process.env.ORIGIN_ENTRY_BUDGET_KB || 220);
const assetsDir = path.resolve(process.cwd(), 'dist/assets');

if (!fs.existsSync(assetsDir)) {
  console.error('❌ dist/assets not found. Run `npm run build` first.');
  process.exit(1);
}

const files = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
const entryCandidates = files
  .filter((f) => /^index-[A-Za-z0-9_-]+\.js$/.test(f))
  .map((f) => {
    const stat = fs.statSync(path.join(assetsDir, f));
    return { name: f, bytes: stat.size, kb: stat.size / 1024 };
  })
  .sort((a, b) => b.bytes - a.bytes);

if (entryCandidates.length === 0) {
  console.error('❌ No index-*.js entry chunk found in dist/assets.');
  process.exit(1);
}

const mainEntry = entryCandidates[0];
console.log(`📦 Main entry chunk: ${mainEntry.name} = ${mainEntry.kb.toFixed(2)} kB (budget: < ${MAX_ENTRY_KB} kB)`);

const topChunks = files
  .map((f) => ({ name: f, kb: fs.statSync(path.join(assetsDir, f)).size / 1024 }))
  .sort((a, b) => b.kb - a.kb)
  .slice(0, 8);

console.log('📊 Top 8 JS Chunks:');
topChunks.forEach((c) => console.log(`   - ${c.name}: ${c.kb.toFixed(2)} kB`));

if (mainEntry.kb >= MAX_ENTRY_KB) {
  console.error(
    `❌ Bundle budget exceeded: ${mainEntry.name} is ${mainEntry.kb.toFixed(2)} kB (>= ${MAX_ENTRY_KB} kB).`
  );
  process.exit(1);
}

console.log(`✅ Entry chunk budget passed (${mainEntry.kb.toFixed(2)} kB < ${MAX_ENTRY_KB} kB).`);
