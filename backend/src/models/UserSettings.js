import { DataTypes } from 'sequelize';
import { sequelize } from '../config/database.js';
export default sequelize.define('UserSettings', {
  id:{type:DataTypes.INTEGER,primaryKey:true,autoIncrement:true},
  user_id:{type:DataTypes.INTEGER,allowNull:false,unique:true,references:{model:'users',key:'id'}},
  notifications_enabled:{type:DataTypes.BOOLEAN,allowNull:false,defaultValue:true},
  privacy_show_email:{type:DataTypes.BOOLEAN,allowNull:false,defaultValue:false},
  currency:{type:DataTypes.STRING(3),allowNull:false,defaultValue:'ARS',validate:{isIn:[['USD','EUR','ARS','MXN','CLP','COP','BRL','GBP']]}},
  date_format:{type:DataTypes.STRING(20),allowNull:false,defaultValue:'DD/MM/YYYY',validate:{isIn:[['DD/MM/YYYY','MM/DD/YYYY','YYYY-MM-DD']]}},
  language:{type:DataTypes.STRING(5),allowNull:false,defaultValue:'es',validate:{isIn:[['es']]}},
  theme:{type:DataTypes.STRING(10),allowNull:false,defaultValue:'auto',validate:{isIn:[['light','dark','auto']]}}
},{tableName:'user_settings',timestamps:true,underscored:true});
