export function filterMovements(movements,search='',type='all'){
 const term=search.trim().toLocaleLowerCase('es');
 return movements.filter(m=>(type==='all'||m.type===type)&&(!term||[m.description,m.paidBy,m.receiver].some(value=>String(value||'').toLocaleLowerCase('es').includes(term))));
}
