import { spawnSync } from 'node:child_process';
const url=process.env.TEST_DATABASE_URL || 'postgresql://postgres:brukt_test_only@127.0.0.1:55432/brukt_test';
const target=new URL(url);
if(!['localhost','127.0.0.1'].includes(target.hostname)||target.pathname!=='/brukt_test') throw new Error('Las pruebas solo pueden usar la base local brukt_test');
const env={...process.env,DATABASE_URL:url,NODE_ENV:'test',JWT_SECRET:'brukt-integration-tests-secret-at-least-32-chars',DEV_RESET_LINK:'false'};
for(const args of [['scripts/migrate.js'],['scripts/verify-migration.js'],['node_modules/mocha/bin/mocha.js','tests/integration.test.js','--timeout','15000']]){
 const result=spawnSync(process.execPath,args,{env,stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);
}
