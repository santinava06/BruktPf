module.exports={
  async up(q,S){
    await q.sequelize.transaction(async transaction=>{
      async function add(table,key,definition){if(!(await q.describeTable(table,{transaction}))[key]) await q.addColumn(table,key,definition,{transaction});}
      await add('users','token_version',{type:S.INTEGER,allowNull:false,defaultValue:0});
      await add('users','reset_token_hash',{type:S.STRING(64),allowNull:true});
      await add('users','reset_token_expires',{type:S.DATE,allowNull:true});
      await add('user_settings','notifications_enabled',{type:S.BOOLEAN,allowNull:false,defaultValue:true});
      await add('user_settings','privacy_show_email',{type:S.BOOLEAN,allowNull:false,defaultValue:false});
      await add('group_expenses','splits',{type:S.JSONB,allowNull:true});
      // Original participants were not stored. Preserve the pre-upgrade current-member calculation.
      const [expenses]=await q.sequelize.query('SELECT id,group_id,payer_id,monto FROM group_expenses WHERE splits IS NULL',{transaction});
      for(const expense of expenses){
        const [members]=await q.sequelize.query('SELECT user_id FROM group_members WHERE group_id=:id ORDER BY user_id',{replacements:{id:expense.group_id},transaction});
        const ids=[...new Set([...members.map(m=>m.user_id),expense.payer_id])].sort((a,b)=>a-b);
        const cents=Math.round(Number(expense.monto)*100);
        const splits=ids.map((user_id,i)=>({user_id,cents:Math.floor(cents/ids.length)+(i<cents%ids.length?1:0)}));
        await q.sequelize.query('UPDATE group_expenses SET splits=CAST(:splits AS jsonb) WHERE id=:id',{replacements:{id:expense.id,splits:JSON.stringify(splits)},transaction});
      }
      await q.changeColumn('group_expenses','splits',{type:S.JSONB,allowNull:false},{transaction});
      await q.sequelize.query("UPDATE group_members SET role='admin' WHERE (group_id,user_id) IN (SELECT id,creator_id FROM expense_groups)",{transaction});
    });
  },
  async down(){throw new Error('Esta migración preserva repartos y sesiones; restaura una copia de seguridad para revertirla');}
};
