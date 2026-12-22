'use strict';
const { readFileSync } = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const assert = require('node:assert/strict');
const test = require('node:test');
const root = path.resolve(__dirname, '..');
const build = readFileSync(path.join(root, 'installer/build.js'), 'utf8');
const installer = build.slice(build.indexOf('async function pack(arch)'), build.indexOf('async function packPortable(arch)'));
const firewall = readFileSync(path.join(root, 'scripts/firewall-fix.ps1'), 'utf8');
test('standard config never loads stock destructive NSIS hooks', () => {
  assert.match(installer, /appId: 'com\.dimax\.flow\.windows'/);
  assert.match(installer, /perMachine: PRO_CANDIDATE \? true : false/);
  assert.match(installer, /allowToChangeInstallationDirectory: false/);
  assert.match(installer, /appId: 'com\.dimax\.flow\.windows'[\s\S]*executableName: 'DiMaxFlow'/);
  assert.doesNotMatch(installer, /taskkill|Remove-AppxPackage|certutil|TwinDesk\.exe/);
  const hooks = readFileSync(path.join(root, 'installer/installer-dimaxflow-pro.nsh'), 'utf8');
  assert.match(hooks, /dimaxflow-fullkvm\.exe/);
  assert.doesNotMatch(hooks, /!include|taskkill|Remove-AppxPackage|certutil|TwinDesk\.exe/);
});
test('privileged and Store builds fail before spawning packagers', () => {
  for (const [args, env] of [[['x64'], {TWINDESK_EDITION:'full-kvm'}], [['store','x64'], {TWINDESK_EDITION:''}]]) {
    const p = spawnSync(process.execPath, [path.join(root,'installer/build.js'), ...args], { env:{...process.env,...env}, encoding:'utf8' });
    assert.notEqual(p.status, 0);
    assert.match(p.stderr, /Professional and Store packaging are blocked/);
    assert.doesNotMatch(p.stdout, /Building the helper|Staging|Packaging/);
  }
});
test('optional firewall action does not alter stock or relax explicit blocks', () => {
  assert.match(firewall, /if \(\$Blocked\) \{ throw/);
  assert.match(firewall, /Get-NetFirewallRule -DisplayName \$label/);
  assert.match(firewall, /-Program \$exeFile\.FullName -Profile Domain,Private/);
  assert.match(firewall, /Port=47900/);
  assert.match(firewall, /Port=47901/);
  assert.doesNotMatch(firewall, /Remove-NetFirewallRule|Set-NetConnectionProfile|netsh|\bTwinDesk \(TCP/);
});
test('Professional preview leaves Windows sign-in and the stock ADB server alone', () => {
  const svc = readFileSync(path.join(root, 'fullkvm/service/Service.cs'), 'utf8');
  const mgr = readFileSync(path.join(root, 'fullkvm/manager.js'), 'utf8');
  const main = readFileSync(path.join(root, 'main.js'), 'utf8');
  assert.doesNotMatch(svc, /SoftwareSASGeneration/);
  assert.match(svc, /DiMaxFlowFullKvm/);
  assert.match(svc, /Privileged Full KVM activation is unavailable in this preview/);
  assert.match(mgr, /mode !== 'off' && !\(await fullEdition\(\)\)/);
  assert.match(mgr, /Windows sign-in setup is unavailable in this preview/);
  assert.match(main, /ANDROID_ADB_SERVER_PORT = '15037'/);
  assert.match(main, /ANDROID_USER_HOME = path.join\(app.getPath\('userData'\), 'adb'\)/);
});
