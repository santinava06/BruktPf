import UserSettings from '../models/UserSettings.js';
import { asyncRoute, fail } from '../middlewares/http.js';
const keys=['notifications_enabled','privacy_show_email','currency','date_format','language'];
const serialize=s=>Object.fromEntries(keys.map(k=>[k,s[k]]));
export const getUserSettings=asyncRoute(async(req,res)=>{
  const [settings]=await UserSettings.findOrCreate({where:{user_id:req.user.userId}});
  res.json({settings:serialize(settings)});
});
export const updateUserSettings=asyncRoute(async(req,res)=>{
  const data={};
  for(const key of keys) if(req.body[key]!==undefined) data[key]=req.body[key];
  for(const key of ['notifications_enabled','privacy_show_email']) if(data[key]!==undefined && typeof data[key]!=='boolean') fail(400,'Preferencia inválida');
  const [settings]=await UserSettings.findOrCreate({where:{user_id:req.user.userId}});
  await settings.update(data);res.json({settings:serialize(settings),message:'Configuración actualizada'});
});
