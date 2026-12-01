import { expect } from 'chai';
import { equalSplits, calculateBalances, toCents } from './balances.js';
import { canManageMovement } from './permissions.js';
describe('Accounting in cents',()=>{
 const users=[{id:1,nombre:'Ana'},{id:2,nombre:'Bruno'},{id:3,nombre:'Carla'}];
 it('preserves all cents when division has a remainder',()=>{expect(equalSplits('10.00',[3,1,2])).to.deep.equal([{user_id:1,cents:334},{user_id:2,cents:333},{user_id:3,cents:333}]);});
 it('rejects invalid amounts instead of rounding input silently',()=>{for(const value of ['NaN',Infinity,-1,'',{},0.001]) expect(()=>toCents(value)).to.throw();});
 it('keeps original participants after membership changes',()=>{
  const expense={payer_id:1,monto:90,splits:equalSplits(90,[1,2,3])};
  const a=calculateBalances([expense],[],users),b=calculateBalances([expense],[],[...users,{id:4}]);
  expect(b.memberBalances.find(m=>m.userId===4).balance).to.equal(0);
  expect(b.pendingDebts).to.deep.equal(a.pendingDebts);
 });
 it('settles example debts and ignores cancelled payments',()=>{
  const expenses=[{payer_id:1,monto:90,splits:equalSplits(90,[1,2,3])},{payer_id:2,monto:30,splits:equalSplits(30,[1,2,3])}];
  const a=calculateBalances(expenses,[],users);expect(a.memberBalances.map(b=>b.balance)).to.deep.equal([50,-10,-40]);
  const b=calculateBalances(expenses,[{payer_id:2,receiver_id:1,amount:10,status:'completed'},{payer_id:3,receiver_id:1,amount:40,status:'completed'},{payer_id:3,receiver_id:1,amount:99,status:'cancelled'}],users);
  expect(b.totalDebts).to.equal(0);expect(b.pendingDebts).to.deep.equal([]);
 });
 it('retains former participants and requires persisted splits',()=>{
  expect(calculateBalances([{payer_id:1,monto:1,splits:equalSplits(1,[1,2])}],[],[{id:1}]).memberBalances).to.have.length(2);
  expect(()=>calculateBalances([{payer_id:1,monto:1}])).to.throw();
 });
 it('handles a one-cent expense',()=>{expect(calculateBalances([{payer_id:3,monto:'0.01',splits:equalSplits('0.01',[1,2,3])}],[],users).pendingDebts[0].amount).to.equal(0.01);});
 it('limits movement edits to payer or admin in the group',()=>{
  expect(canManageMovement(1,{role:'member'},1)).to.equal(true);
  expect(canManageMovement(2,{role:'member'},1)).to.equal(false);
  expect(canManageMovement(2,{role:'moderator'},1)).to.equal(false);
  expect(canManageMovement(2,{role:'admin'},1)).to.equal(true);
  expect(canManageMovement(1,null,1)).to.equal(false);
 });
});
