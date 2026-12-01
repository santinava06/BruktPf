import { sequelize, testConnection } from './database.js';
import { setupAssociations } from './associations.js';
export async function syncDatabase(){
  if(process.env.NODE_ENV==='production') throw new Error('Usa npm run db:migrate en producción');
  await testConnection(); setupAssociations(); await sequelize.sync({force:false});
}
export const closeConnection=()=>sequelize.close();
