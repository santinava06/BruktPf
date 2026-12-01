export function formatMoney(value,currency='ARS'){
  return new Intl.NumberFormat('es-AR',{style:'currency',currency,minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(value)||0);
}
export function formatDate(value,pattern='DD/MM/YYYY'){
  if(!value)return '';
  const date=new Date(/^\d{4}-\d{2}-\d{2}$/.test(value)?`${value}T12:00:00`:value);
  if(Number.isNaN(date.getTime()))return '';
  const day=String(date.getDate()).padStart(2,'0'),month=String(date.getMonth()+1).padStart(2,'0'),year=date.getFullYear();
  return pattern==='YYYY-MM-DD'?`${year}-${month}-${day}`:pattern==='MM/DD/YYYY'?`${month}/${day}/${year}`:`${day}/${month}/${year}`;
}
export function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
