import 'dotenv/config';
import { readdir } from 'node:fs/promises';
import { Sequelize } from 'sequelize';
import { sequelize } from '../src/config/database.js';
import { seedCategories } from '../src/config/seeders.js';
import { setupAssociations } from '../src/config/associations.js';
setupAssociations();
try {
  await sequelize.authenticate();
  await sequelize.sync({force:false});
  const qi=sequelize.getQueryInterface();
  await qi.createTable('SequelizeMeta',{name:{type:Sequelize.STRING,primaryKey:true}});
  const [rows]=await sequelize.query('SELECT name FROM "SequelizeMeta"');
  const applied=new Set(rows.map(r=>r.name));
  for(const name of (await readdir(new URL('../migrations/',import.meta.url))).filter(n=>n.endsWith('.cjs')).sort()) {
    if(applied.has(name)) continue;
    const {default:migration}=await import(new URL(`../migrations/${name}`,import.meta.url));
    await migration.up(qi,Sequelize);
    await qi.bulkInsert('SequelizeMeta',[{name}]);
    console.log(`Migración aplicada: ${name}`);
  }
  await seedCategories();
} finally { await sequelize.close(); }
