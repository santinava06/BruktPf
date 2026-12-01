import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import router from './routes/index.js';
import { testConnection } from './config/database.js';
import { setupAssociations } from './config/associations.js';
import { pathToFileURL } from 'node:url';
setupAssociations();
export const app=express();
app.disable('x-powered-by');
if(process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));
const origins=(process.env.ALLOWED_ORIGINS || 'http://localhost:5173,http://localhost:4173').split(',').map(s=>s.trim());
app.use(cors({origin:(origin,callback)=>callback(null,!origin || origins.includes(origin)),credentials:false}));
app.use(express.json({limit:'100kb'}));
app.use('/api/auth',rateLimit({windowMs:15*60*1000,limit:50,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Demasiados intentos. Intenta nuevamente más tarde.'}}));
app.use('/api',router);
app.get('/',(_req,res)=>res.json({name:'Brukt API',version:'1.0.0'}));
app.use((_req,res)=>res.status(404).json({error:'Ruta no encontrada'}));
app.use((error,_req,res,_next)=>{
  const validation=error.name==='SequelizeValidationError' || error.name==='SequelizeUniqueConstraintError';
  const status=error.status || (validation?400:error.type==='entity.parse.failed'?400:error.type==='entity.too.large'?413:error.message?.startsWith('Monto inválido')?400:500);
  if(status===500) console.error('Error interno:',error.name);
  res.status(status).json({error:status>=500?'Servicio temporalmente no disponible':validation?'Datos inválidos o duplicados':error.message});
});
export async function startServer(){
  if(!process.env.JWT_SECRET || process.env.JWT_SECRET.length<32) throw new Error('Configura JWT_SECRET con al menos 32 caracteres');
  await testConnection();
  return app.listen(Number(process.env.PORT || 3001),process.env.HOST || '127.0.0.1',()=>console.log('Brukt API iniciada'));
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) startServer().catch(error=>{console.error(error.message);process.exit(1);});
