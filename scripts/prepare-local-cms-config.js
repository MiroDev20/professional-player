import { readFile, writeFile } from 'node:fs/promises';

const productionConfig = await readFile(
    new URL('../admin/config.yml', import.meta.url),
    'utf8'
);

await writeFile(
    new URL('../admin/config.local.yml', import.meta.url),
    `local_backend: true\n${productionConfig}`,
    'utf8'
);

process.stdout.write('Generated admin/config.local.yml for local CMS use.\n');
