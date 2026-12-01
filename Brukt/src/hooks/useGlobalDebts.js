import { useState, useCallback } from 'react';
import { getGlobalBalances } from '../services/groups.js';
import { apiRequest } from '../services/api.js';
export function useGlobalDebts() {
 const [totalDebtDetails,setTotalDebtDetails]=useState({whoOwesMe:[],whoIOweTo:[]}),[globalActivities,setGlobalActivities]=useState([]);
 const calculateTotalDebts=useCallback(async()=>{
  const [balances,movements]=await Promise.all([getGlobalBalances(),apiRequest('/activity/global/recent')]);
  setTotalDebtDetails(balances);setGlobalActivities(movements);
 },[]);
 return {totalDebtDetails,globalActivities,calculateTotalDebts};
}
