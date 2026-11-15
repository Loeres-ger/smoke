// Entity access (list / filter / get / create / update / delete) on top of a
// supabase-js client. Shared by the frontend (src/api/client.js) and the Edge
// Functions (_shared/sdk.js); Row Level Security decides what each caller sees.
//
//   entities.UserProfile.filter({ created_by_id: id }, '-points', 10)
//   entities.FeedComment.filter({ post_id: { $in: ids } })

const TABLES = { User: 'users' };

export const tableName = (entity) =>
  TABLES[entity] || entity.replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase();

export class ApiError extends Error {
  constructor(message, status = 500, data = null) {
    super(message);
    this.status = status;
    this.data = data;
    // Mirrors the axios-style shape the UI reads: err.response?.data?.error
    this.response = { status, data: data ?? { error: message } };
  }
}

function check({ data, error }) {
  if (error) throw new ApiError(error.message, Number(error.status || error.code) || 400, error);
  return data;
}

function applyQuery(q, query = {}) {
  for (const [key, value] of Object.entries(query)) {
    if (value === null) q = q.is(key, null);
    else if (typeof value === 'object' && !Array.isArray(value)) {
      if ('$in' in value) q = q.in(key, value.$in);
      if ('$nin' in value) q = q.not(key, 'in', `(${value.$nin.join(',')})`);
      if ('$ne' in value) q = q.neq(key, value.$ne);
      if ('$gt' in value) q = q.gt(key, value.$gt);
      if ('$gte' in value) q = q.gte(key, value.$gte);
      if ('$lt' in value) q = q.lt(key, value.$lt);
      if ('$lte' in value) q = q.lte(key, value.$lte);
    } else q = q.eq(key, value);
  }
  return q;
}

function applyPaging(q, sort, limit, skip = 0) {
  const field = sort || '-created_date';
  const desc = field.startsWith('-');
  q = q.order(desc ? field.slice(1) : field, { ascending: !desc });
  if (limit) q = q.range(skip, skip + limit - 1);
  else if (skip) q = q.range(skip, skip + 999);
  return q;
}

function repo(client, entity) {
  const table = () => client.from(tableName(entity));
  return {
    async list(sort, limit, skip) {
      return check(await applyPaging(table().select('*'), sort, limit, skip));
    },
    async filter(query, sort, limit, skip) {
      return check(await applyPaging(applyQuery(table().select('*'), query), sort, limit, skip));
    },
    async get(id) {
      const row = check(await table().select('*').eq('id', id).maybeSingle());
      if (!row) throw new ApiError(`${entity} ${id} not found`, 404);
      return row;
    },
    async create(data) {
      return check(await table().insert(data).select().single());
    },
    async bulkCreate(rows) {
      return check(await table().insert(rows).select());
    },
    async update(id, data) {
      const row = check(await table().update(data).eq('id', id).select().maybeSingle());
      if (!row) throw new ApiError(`${entity} ${id} not found or not allowed`, 404);
      return row;
    },
    async delete(id) {
      check(await table().delete().eq('id', id));
      return { success: true };
    },
    async deleteMany(query) {
      check(await applyQuery(table().delete(), query));
      return { success: true };
    },
  };
}

// `overrides` replaces methods per entity, e.g. { User: { delete: fn } }.
export function makeEntities(client, overrides = {}) {
  return new Proxy({}, {
    get: (_, entity) => (typeof entity === 'string' ? { ...repo(client, entity), ...overrides[entity] } : undefined),
  });
}
