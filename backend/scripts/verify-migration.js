import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { sequelize } from '../src/config/database.js';
import { setupAssociations } from '../src/config/associations.js';
const url=new URL(process.env.DATABASE_URL);
assert.equal(url.pathname,'/brukt_test');assert.ok(['localhost','127.0.0.1'].includes(url.hostname));
setupAssociations();
try{
 await sequelize.truncate({cascade:true});
 const q=sequelize.getQueryInterface();
 for(const [table,column] of [['group_expenses','splits'],['users','token_version'],['users','reset_token_hash'],['users','reset_token_expires'],['user_settings','notifications_enabled'],['user_settings','privacy_show_email']])await q.removeColumn(table,column);
 await sequelize.query('DELETE FROM "SequelizeMeta" WHERE name=:name',{replacements:{name:'20261004000100-secure-ledger.cjs'}});
 const now=new Date();
 await q.bulkInsert('users',[{id:101,nombre:'Legacy',apellido:'Uno',email:'legacy1@example.test',password:'unusable',created_at:now,updated_at:now},{id:102,nombre:'Legacy',apellido:'Dos',email:'legacy2@example.test',password:'unusable',created_at:now,updated_at:now}]);
 await q.bulkInsert('expense_groups',[{id:101,nombre:'Grupo anterior',creator_id:101,created_at:now,updated_at:now}]);
 await q.bulkInsert('group_members',[{group_id:101,user_id:101,role:'member',created_at:now,updated_at:now},{group_id:101,user_id:102,role:'member',created_at:now,updated_at:now}]);
 await q.bulkInsert('group_expenses',[{id:101,group_id:101,payer_id:101,monto:'10.01',categoria:'Comida',descripcion:'Anterior',fecha:'2026-10-04',created_at:now,updated_at:now}]);
 const result=spawnSync(process.execPath,['scripts/migrate.js'],{env:process.env,stdio:'inherit'});assert.equal(result.status,0);
 const [rows]=await sequelize.query('SELECT splits,monto,descripcion FROM group_expenses WHERE id=101');assert.equal(rows[0].monto,'10.01');assert.equal(rows[0].descripcion,'Anterior');assert.deepEqual(rows[0].splits,[{user_id:101,cents:501},{user_id:102,cents:500}]);
 const rerun=spawnSync(process.execPath,['scripts/migrate.js'],{env:process.env,stdio:'inherit'});assert.equal(rerun.status,0);
 const [again]=await sequelize.query('SELECT splits FROM group_expenses WHERE id=101');assert.deepEqual(again[0].splits,rows[0].splits);
 console.log('Legacy upgrade and migration idempotency verified');
}finally{await sequelize.close();}
