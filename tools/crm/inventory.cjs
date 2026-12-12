const fs = require('node:fs'), path = require('node:path'), ts = require('typescript');
const { repo, artifacts } = require('./environment.cjs');
function walk(dir) { return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]); }
const files = walk(path.join(repo, 'src')), routes = [], actions = [], dependencies = [];
for (const file of files.filter(f => /\.[cm]?[jt]sx?$/.test(f))) {
  const source = fs.readFileSync(file, 'utf8'), relative = path.relative(repo, file).replaceAll('\\', '/');
  if (/[/\\]route\.ts$/.test(file)) {
    const ast = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true), methods = [];
    for (const node of ast.statements) {
      if (ts.isFunctionDeclaration(node) && node.modifiers?.some(m => m.kind === ts.SyntaxKind.ExportKeyword) && /^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)$/.test(node.name?.text || '')) methods.push(node.name.text);
      if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) for (const el of node.exportClause.elements) if (/^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)$/.test(el.name.text)) methods.push(el.name.text);
      if (ts.isVariableStatement(node) && node.modifiers?.some(m=>m.kind===ts.SyntaxKind.ExportKeyword)) for(const declaration of node.declarationList.declarations) {
        const names=ts.isObjectBindingPattern(declaration.name)?declaration.name.elements.map(e=>e.name.getText()):[declaration.name.getText()];
        for(const name of names)if(/^(GET|POST|PUT|PATCH|DELETE|OPTIONS|HEAD)$/.test(name))methods.push(name);
      }
    }
    const route = '/' + relative.replace(/^src\/app\//, '').replace(/\/route\.ts$/, '');
    const staff = route.startsWith('/api/admin/');
    routes.push({ file: relative, route, methods, owner: staff ? 'CRM' : 'CORE_API', ingress: staff ? 'ADMIN_SESSION' : /\/auth\/|\/mobile\//.test(route) ? 'CUSTOMER_AUTH' : /\/cron\//.test(route) ? 'JOB_AUTH' : 'PUBLIC_RESOURCE_AUTH',
      mutationMethods: methods.filter(m => !['GET', 'HEAD', 'OPTIONS'].includes(m)), identityGuardPresent: /isAdminRequest|verifyAdminCookie|requireAdmin|withCrm/.test(source),
      outbound: /send\w*(Email|SMS)|dispatchEmail|dispatchSms|pingram|fetch\(/.test(source), localFiles: /fs\.|readFile|writeFile|process.cwd/.test(source),
      evidenceRequired: ['authorization', 'cache policy', 'request bounds', 'idempotency where side effects', 'audit or activity contract'] });
  }
  if (/['"]use server['"]/.test(source)) actions.push(relative);
  if (/prisma|readFile|writeFile|process.cwd|setInterval|localhost|127\.0\.0\.1/.test(source)) dependencies.push({ file: relative, database: /prisma/.test(source), filesystem: /readFile|writeFile|process.cwd/.test(source), processState: /setInterval|new Map/.test(source) });
}
const result = { source: require('node:child_process').execFileSync('git', ['rev-parse', 'HEAD'], { cwd: repo, encoding: 'utf8' }).trim(), routes, actions, dependencies,
  consumers: ['Public browser', 'CRM browser', 'Google OAuth', 'Apple OAuth', 'Flutter/Android/iOS customer API', 'Apple Wallet distributed pass URLs', 'Contract signing and review links', 'Guest inspiration uploads'],
  scheduledJobs: [{ route: '/api/cron/sync-reviews', existingScheduleUTC: '0 8 * * *', targetOwner: 'VPS_WORKER_SINGLE_SCHEDULER' }],
  localPolicy: { database: '127.0.0.1:55433/glitz_crm_fixture', mail: 'LOCAL_SINK_ONLY', deployment: 'FORBIDDEN', dnsChanges: 'FORBIDDEN', productionData: 'NOT_COPIED' } };
fs.mkdirSync(artifacts, { recursive: true }); fs.writeFileSync(path.join(artifacts, 'inventory.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ routes: routes.length, adminRoutes: routes.filter(r => r.owner === 'CRM').length, methods: routes.reduce((n, r) => n + r.methods.length, 0), serverActions: actions.length, localFileDependencies: dependencies.filter(d => d.filesystem).length }));
