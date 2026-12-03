import {build} from 'esbuild';
import {spawnSync} from 'node:child_process';
await build({entryPoints:['tests/customer-cabin-check.ts'],outfile:'outputs/customer-cabin-check.mjs',bundle:true,platform:'node',format:'esm',logLevel:'error'});
const result=spawnSync(process.execPath,['outputs/customer-cabin-check.mjs'],{stdio:'inherit'});process.exit(result.status??1);
