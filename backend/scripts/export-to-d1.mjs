import 'dotenv/config';
import { Client } from 'pg';

const client = new Client(process.env.DATABASE_URL ? { connectionString: process.env.DATABASE_URL, ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined } : {
  host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 5432), database: process.env.DB_NAME || 'finanzas_familiares', user: process.env.DB_USER || 'postgres', password: process.env.DB_PASSWORD || 'password',
});
const timestamp = value => value instanceof Date ? value.toISOString() : value;
const sql = value => {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (typeof value === 'number') return String(value);
  return `'${String(timestamp(value)).replaceAll("'", "''")}'`;
};
const cents = value => Math.round(Number(value) * 100);
const rows = async query => (await client.query(query)).rows;
const insert = (table, columns, values) => `INSERT INTO ${table} (${columns.join(', ')}) VALUES (${values.map(sql).join(', ')});`;
const column = (row, name) => {
  if (row[name] !== undefined) return row[name];
  const camel = name.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
  return row[camel];
};

await client.connect();
try {
  const output = [
    'PRAGMA foreign_keys = OFF;',
    'DELETE FROM revoked_tokens;', 'DELETE FROM activity_audit_logs;', 'DELETE FROM personal_expenses;',
    'DELETE FROM categories;', 'DELETE FROM friendships;', 'DELETE FROM group_invitations;',
    'DELETE FROM debt_payments;', 'DELETE FROM group_expenses;', 'DELETE FROM group_members;',
    'DELETE FROM expense_groups;', 'DELETE FROM user_settings;', 'DELETE FROM users;',
  ];
  const copy = async (source, destination, columns, transform = row => columns.map(name => column(row, name))) => {
    for (const row of await rows(`SELECT * FROM ${source} ORDER BY id`)) output.push(insert(destination, columns, transform(row)));
  };
  await copy('users', 'users', ['id', 'token_version', 'reset_token_hash', 'reset_token_expires', 'nombre', 'apellido', 'username', 'email', 'password', 'google_id', 'fecha_registro', 'created_at', 'updated_at']);
  await copy('user_settings', 'user_settings', ['id', 'user_id', 'notifications_enabled', 'privacy_show_email', 'currency', 'date_format', 'language', 'theme', 'created_at', 'updated_at']);
  await copy('expense_groups', 'expense_groups', ['id', 'nombre', 'descripcion', 'creator_id', 'fecha_creacion']);
  await copy('group_members', 'group_members', ['id', 'group_id', 'user_id', 'role', 'fecha_union']);
  await copy('group_expenses', 'group_expenses', ['id', 'group_id', 'payer_id', 'monto_cents', 'categoria', 'descripcion', 'fecha', 'splits_json', 'created_at', 'updated_at'], row => [row.id, row.group_id, row.payer_id, cents(row.monto), row.categoria, row.descripcion, row.fecha, JSON.stringify(row.splits), column(row, 'created_at'), column(row, 'updated_at')]);
  await copy('debt_payments', 'debt_payments', ['id', 'group_id', 'payer_id', 'receiver_id', 'amount_cents', 'description', 'payment_date', 'status', 'payment_method', 'notes', 'created_at', 'updated_at'], row => [row.id, row.group_id, row.payer_id, row.receiver_id, cents(row.amount), row.description, row.payment_date, row.status, row.payment_method, row.notes, column(row, 'created_at'), column(row, 'updated_at')]);
  await copy('group_invitations', 'group_invitations', ['id', 'group_id', 'invited_user_id', 'invited_by_user_id', 'status', 'fecha_invitacion', 'fecha_respuesta', 'updated_at']);
  await copy('friendships', 'friendships', ['id', 'user_id', 'friend_id', 'status', 'created_at', 'updated_at']);
  await copy('categories', 'categories', ['id', 'name', 'icon', 'color', 'user_id', 'is_active', 'created_at', 'updated_at']);
  await copy('personal_expenses', 'personal_expenses', ['id', 'user_id', 'monto_cents', 'categoria', 'descripcion', 'fecha', 'created_at', 'updated_at'], row => [row.id, row.user_id, cents(row.monto), row.categoria, row.descripcion, row.fecha, column(row, 'created_at'), column(row, 'updated_at')]);
  await copy('activity_audit_logs', 'activity_audit_logs', ['id', 'group_id', 'user_id', 'action_type', 'entity_type', 'entity_id', 'details_json', 'created_at'], row => [row.id, row.group_id, row.user_id, row.action_type, row.entity_type, row.entity_id, JSON.stringify(row.details || {}), column(row, 'created_at')]);
  for (const row of await rows('SELECT * FROM revoked_tokens ORDER BY expires_at')) output.push(insert('revoked_tokens', ['hash', 'expires_at'], [row.hash, row.expires_at]));
  output.push('PRAGMA foreign_keys = ON;');
  process.stdout.write(`${output.join('\n')}\n`);
} finally {
  await client.end();
}
