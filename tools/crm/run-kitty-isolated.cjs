const { spawn } = require('node:child_process');
const { environment, repo } = require('./environment.cjs');
const target = 'postgresql://glitz_crm:local_fixture_only@127.0.0.1:55433/glitz_crm_test?schema=public';
const env = environment({ DATABASE_URL: target });
const child = spawn(process.execPath, ['node_modules/tsx/dist/cli.mjs', 'tools/crm/check-kitty-isolated.ts'], { cwd: repo, env, stdio: 'inherit', windowsHide: true });
child.on('error', error => { console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code || 0; });
