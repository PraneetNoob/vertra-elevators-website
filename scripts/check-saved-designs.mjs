import {build} from 'esbuild';
import {spawnSync} from 'node:child_process';
await build({entryPoints:['tests/saved-designs-check.ts'],outfile:'outputs/saved-designs-check.mjs',bundle:true,platform:'node',format:'esm',logLevel:'error'});
const result=spawnSync(process.execPath,['outputs/saved-designs-check.mjs'],{stdio:'inherit'});process.exit(result.status??1);
