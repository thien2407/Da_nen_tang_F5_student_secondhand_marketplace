// Translate this repository's small SQL subset, never interpolate user values.
export function translateSql(input) {
  let index = 0;
  let sql = input.replace(/'(?:''|[^'])*'|\?/g, token => token === '?' ? `$${++index}` : token);
  sql = sql.replace(/\bAS\s+([a-z][a-z0-9]*[A-Z][a-zA-Z0-9]*)\b/g, 'AS "$1"');
  if (/^\s*INSERT OR IGNORE\b/i.test(sql)) {
    sql = sql.replace(/INSERT OR IGNORE/i, 'INSERT').replace(/;?\s*$/, ' ON CONFLICT DO NOTHING');
  }
  if (/^\s*BEGIN IMMEDIATE\s*$/i.test(sql)) return 'BEGIN; LOCK TABLE listings IN SHARE ROW EXCLUSIVE MODE';
  return sql;
}
