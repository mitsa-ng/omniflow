const assert = require('assert');
const fs = require('fs');
const path = require('path');

const html = fs.readFileSync(path.join(__dirname, '..', 'www', 'index.html'), 'utf8');

function extractArray(name) {
  const match = html.match(new RegExp(`const\\s+${name}\\s*=\\s*\\[([\\s\\S]*?)\\];`));
  assert(match, `Missing ${name}`);
  return [...match[1].matchAll(/['"]([A-Za-z0-9_]+)['"]/g)].map(m => m[1]);
}

function extractObjectIds(name) {
  const match = html.match(new RegExp(`const\\s+${name}\\s*=\\s*\\[([\\s\\S]*?)\\];`));
  assert(match, `Missing ${name}`);
  return [...match[1].matchAll(/id:\s*['"]([A-Za-z0-9_]+)['"]/g)].map(m => m[1]);
}

const allModules = extractObjectIds('ALL_MODULES');
const defaultNavOrder = extractArray('DEFAULT_NAV_ORDER');
const startupTabs = extractObjectIds('STARTUP_TABS');
const dataKeys = extractArray('DATA_KEYS');
const exportKeys = extractArray('EXPORT_KEYS');
const arrayKeys = extractArray('ARRAY_KEYS');

const startupValidMatch = html.match(/const\s+valid\s*=\s*\[([\s\S]*?)\];\s*\n\s*if\s*\(valid\.includes\(tabId\)\)/);
assert(startupValidMatch, 'Missing startup tab validation list');
const startupValid = [...startupValidMatch[1].matchAll(/['"]([A-Za-z0-9_]+)['"]/g)].map(m => m[1]);

for (const id of defaultNavOrder) {
  assert(allModules.includes(id), `DEFAULT_NAV_ORDER contains unknown module: ${id}`);
}

for (const id of startupTabs) {
  assert(startupValid.includes(id), `STARTUP_TABS option is rejected on app start: ${id}`);
}

assert(dataKeys.includes('calendarEvents'), 'DATA_KEYS must include calendarEvents for Google Drive sync');
assert(dataKeys.includes('omniflow_barcodes'), 'DATA_KEYS must include omniflow_barcodes for Google Drive sync');
assert(exportKeys.includes('calendarEvents'), 'EXPORT_KEYS must include calendarEvents for manual backup');
assert(exportKeys.includes('omniflow_barcodes'), 'EXPORT_KEYS must include omniflow_barcodes for manual backup');
assert(arrayKeys.includes('calendarEvents'), 'mergePayloads ARRAY_KEYS must include calendarEvents');
assert(arrayKeys.includes('omniflow_barcodes'), 'mergePayloads ARRAY_KEYS must include omniflow_barcodes');
assert(
  /clearAll\s*=\s*\(\)\s*=>\s*\{\s*\[[\s\S]*?['"]omniflow_barcodes['"][\s\S]*?\]\.forEach/.test(html),
  'clearAll must remove omniflow_barcodes'
);
assert(
  /lbl:\s*['"]行事曆['"][\s\S]*?importPreview\.data\.calendarEvents/.test(html),
  'manual export/import summary must include calendarEvents label'
);
assert(
  /lbl:\s*['"]條碼['"][\s\S]*?importPreview\.data\.omniflow_barcodes/.test(html),
  'manual export/import summary must include omniflow_barcodes label'
);
assert(
  /k:\s*['"]omniflow_barcodes['"]\s*,\s*lbl:\s*['"]條碼['"]/.test(html),
  'sync compare/merge summaries must include omniflow_barcodes label'
);

console.log('data contracts OK');
