import 'dotenv/config';
import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { sequelize } from '../src/config/database.js';
const url=process.env.DATABASE_URL?new URL(process.env.DATABASE_URL):null;
const host=url?.hostname || process.env.DB_HOST || 'localhost';
const database=url?decodeURIComponent(url.pathname.slice(1)):process.env.DB_NAME || 'finanzas_familiares';
if(!['127.0.0.1','localhost'].includes(host)||database!=='finanzas_familiares')throw new Error('Este script solo actualiza la base local finanzas_familiares');
const tables=['users','expense_groups','group_members','group_expenses','debt_payments','group_invitations','friendships'];
async function snapshot(){const data={};for(const table of tables){const [rows]=await sequelize.query(`SELECT * FROM "${table}" ORDER BY id`);data[table]=rows;}return data;}
try{
 const before=await snapshot();
 const stamp=new Date().toISOString().replace(/[:.]/g,'-');
 const folder=new URL('../.local-backups/',import.meta.url);mkdirSync(folder,{recursive:true});
 const backup=new URL(`database-${stamp}.dump`,folder);
 const dump=execFileSync('docker',['exec','finanzas_postgres','pg_dump','-U',process.env.DB_USER||'postgres','-d',database,'-Fc']);
 writeFileSync(backup,dump);
 const envPath=new URL('../.env',import.meta.url);let env=readFileSync(envPath,'utf8');
 writeFileSync(new URL(`environment-${stamp}.txt`,folder),env);
 if((process.env.JWT_SECRET||'').length<32){env=env.replace(/^JWT_SECRET=.*$/m,`JWT_SECRET=${randomBytes(48).toString('hex')}`);writeFileSync(envPath,env);}
 const result=spawnSync(process.execPath,['scripts/migrate.js'],{stdio:'inherit',env:process.env});if(result.status!==0)throw new Error('La migración falló; conserva la copia de seguridad');
 const after=await snapshot();
 // Verify every preexisting field except the intentional creator-role repair.
 for(const table of tables){
  if(before[table].length!==after[table].length)throw new Error(`Cambió la cantidad de registros en ${table}`);
  before[table].forEach((row,index)=>{for(const key of Object.keys(row)){if(table==='group_members'&&key==='role')continue;if(JSON.stringify(row[key])!==JSON.stringify(after[table][index][key]))throw new Error(`Cambió un dato anterior en ${table}.${key}`);}});
 }
 console.log('Base local migrada. Registros anteriores verificados; respaldo:',backup.pathname);
 console.log('Clave de sesión verificada; vuelve a iniciar sesión.');
}finally{await sequelize.close();}
