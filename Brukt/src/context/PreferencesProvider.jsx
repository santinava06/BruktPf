import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../hooks/useAuth';
import { getUserSettings, updateUserSettings } from '../services/userSettings';
import { PreferencesContext } from './PreferencesContext';
import { formatMoney, formatDate } from '../utils/format';
const defaults={currency:'ARS',date_format:'DD/MM/YYYY',language:'es',notifications_enabled:true,privacy_show_email:false};
export default function PreferencesProvider({children}){
  const {user}=useAuth(); const userId=user?.id;const [settings,setSettings]=useState(defaults);
  const [loading,setLoading]=useState(false),[error,setError]=useState('');
  useEffect(()=>{
    let active=true;
    if(!userId){setSettings(defaults);return;}
    setLoading(true);
    getUserSettings().then(data=>{if(active){setSettings({...defaults,...data.settings});setError('');}}).catch(e=>{if(active)setError(e.message);}).finally(()=>{if(active)setLoading(false);});
    return()=>{active=false;};
  },[userId]);
  const update=useCallback(async(key,value)=>{
    const data=await updateUserSettings({[key]:value});setSettings({...defaults,...data.settings});
  },[]);
  const value=useMemo(()=>({settings,loading,error,update,formatMoney:amount=>formatMoney(amount,settings.currency),formatDate:date=>formatDate(date,settings.date_format)}),[settings,loading,error,update]);
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}
