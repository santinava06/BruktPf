import { today } from './format.js';
export function csvCell(value){const text=String(value??'');return `"${(/^[=+@\-\t\r]/.test(text)?"'"+text:text).replace(/"/g,'""')}"`;}
export const csvRows=rows=>rows.map(row=>row.map(csvCell).join(',')).join('\r\n');
function download(rows,name){
 const blob=new Blob(['\ufeff'+csvRows(rows)],{type:'text/csv;charset=utf-8'}),url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=name;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function exportExpensesToCSV(expenses,group){
 const rows=[['Grupo',group.nombre],['Fecha','Descripción','Categoría','Monto','Pagado por'],...expenses.map(e=>[e.fecha,e.descripcion,e.categoria,Number(e.monto).toFixed(2),e.paid_by_name]),['TOTAL','','',expenses.reduce((sum,e)=>sum+Math.round(Number(e.monto)*100),0)/100]];
 download(rows,`gastos_${today()}.csv`);
}
export function exportDebtAnalysisToCSV(analysis,group){
 const rows=[['Grupo',group.nombre],['Miembro','Total gastado','Saldo','Estado'],...analysis.memberBalances.map(m=>[m.name,m.totalSpent,m.balance,m.balance===0?'Saldado':m.balance>0?'Acreedor':'Deudor']),[],['De','Para','Monto'],...analysis.pendingDebts.map(d=>[d.from,d.to,d.amount])];
 download(rows,`saldos_${today()}.csv`);
}
