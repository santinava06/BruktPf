import test from 'node:test';
import assert from 'node:assert/strict';
import { formatMoney, formatDate } from './format.js';
import { csvCell, csvRows } from './exportUtils.js';
import { filterMovements } from './movements.js';
test('date-only values keep their calendar date and chosen order',()=>{
 assert.equal(formatDate('2026-10-04','DD/MM/YYYY'),'04/10/2026');assert.equal(formatDate('2026-10-04','MM/DD/YYYY'),'10/04/2026');assert.equal(formatDate('2026-10-04','YYYY-MM-DD'),'2026-10-04');assert.equal(formatDate('invalid'),'');
});
test('currency preferences preserve cents',()=>{
 assert.ok(formatMoney(10.01,'USD').includes('10,01'));assert.notEqual(formatMoney(10,'USD'),formatMoney(10,'ARS'));
});
test('CSV escapes text and neutralizes formula cells',()=>{
 assert.equal(csvCell('a,"b"'),'"a,""b"""');assert.equal(csvCell('=SUM(A1:A2)'),String.fromCharCode(34,39)+'=SUM(A1:A2)'+String.fromCharCode(34));assert.equal(csvRows([['a,b','x\ny']]),'"a,b","x\ny"');
});
test('type filters distinguish expense and payment; empty descriptions are safe',()=>{
 const movements=[{id:1,type:'expense',category:'Comida',paidBy:'Ana'},{id:2,type:'payment',receiver:'Bruno',description:'Pago'}];
 assert.deepEqual(filterMovements(movements,'','expense').map(m=>m.id),[1]);assert.deepEqual(filterMovements(movements,'bruno','payment').map(m=>m.id),[2]);assert.deepEqual(filterMovements(movements,'inexistente'),[]);
});
