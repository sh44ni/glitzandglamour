const path = require('node:path');
const { spawn } = require('node:child_process');
const { environment, repo } = require('./environment.cjs');
const env = environment({ DATABASE_URL: 'postgresql://glitz_crm:local_fixture_only@127.0.0.1:55433/glitz_crm_test?schema=public', CRM_API_ORIGIN: 'http://127.0.0.1:3413' });
const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), 'start', '--hostname', '127.0.0.1', '--port', '3413'], { cwd: path.join(repo, 'apps/core'), env, stdio: 'inherit', windowsHide: true });
child.on('error', error => { console.error(error.message); process.exitCode = 1; });
child.on('exit', code => { process.exitCode = code || 0; });
