const http = require('http');
const fs = require('fs');
const path = require('path');
const { URL } = require('url');
const { createClient } = require('@supabase/supabase-js');

const PORT = Number(process.env.API_PORT || 3001);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function loadEnv() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const envText = fs.readFileSync(envPath, 'utf8');
  envText.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) {
      return;
    }

    const index = trimmed.indexOf('=');
    const key = trimmed.slice(0, index).trim();
    let value = trimmed.slice(index + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = value;
    }
  });
}

loadEnv();

const supabaseUrl = process.env.SUPABASE_URL || process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_ANON_KEY ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey || supabaseUrl.includes('placeholder')) {
  console.warn('Supabase credentials are missing. Add them to .env before using the API.');
}

const supabase = createClient(supabaseUrl || 'https://placeholder.supabase.co', supabaseKey || 'placeholder');

const defaultCategories = [
  { category_name: 'Food', category_type: 'spend' },
  { category_name: 'Transport', category_type: 'spend' },
  { category_name: 'Shopping', category_type: 'spend' },
  { category_name: 'Bills', category_type: 'spend' },
  { category_name: 'Salary', category_type: 'received' },
  { category_name: 'Gift', category_type: 'received' },
  { category_name: 'Investment', category_type: 'invested' },
  { category_name: 'Savings', category_type: 'invested' },
];

function sendJson(res, status, payload) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,PATCH,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 6_000_000) {
        req.destroy();
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function normalizeType(type) {
  if (['spend', 'received', 'invested'].includes(type)) {
    return type;
  }
  return 'spend';
}

function makeUsername(email, firstName) {
  const source = firstName || email.split('@')[0] || 'user';
  const base = source.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'user';
  return `${base}_${Date.now().toString(36)}`;
}

async function ensureUser({ email, firstName, fullName }) {
  const cleanEmail = String(email || '').trim().toLowerCase();
  if (!cleanEmail) {
    throw new Error('email is required');
  }

  // Check if account is deleted
  const { data: deletedUser, error: checkError } = await supabase
    .from('users')
    .select('user_id')
    .eq('email', cleanEmail)
    .eq('is_deleted', true)
    .maybeSingle();

  if (checkError) {
    throw checkError;
  }
  if (deletedUser) {
    throw new Error('This account has been deleted.');
  }

  const { data: existing, error: findError } = await supabase
    .from('users')
    .select('user_id, auth_user_id, email, username, full_name, avatar_url, theme_preference')
    .eq('email', cleanEmail)
    .eq('is_deleted', false)
    .maybeSingle();

  if (findError) {
    throw findError;
  }
  if (existing) {
    return existing;
  }

  const displayName = fullName || firstName || cleanEmail.split('@')[0];
  const { data: created, error: createError } = await supabase
    .from('users')
    .insert({
      email: cleanEmail,
      username: makeUsername(cleanEmail, firstName),
      full_name: displayName,
      is_active: true,
    })
    .select('user_id, auth_user_id, email, username, full_name, avatar_url, theme_preference')
    .single();

  if (createError) {
    throw createError;
  }

  await seedDefaultCategories(created.user_id);
  return created;
}

async function seedDefaultCategories(userId) {
  const { data: existing, error: findError } = await supabase
    .from('categories')
    .select('category_id')
    .eq('user_id', userId)
    .eq('is_deleted', false)
    .limit(1);

  if (findError) {
    throw findError;
  }
  if (existing && existing.length > 0) {
    return;
  }

  const { error: insertError } = await supabase.from('categories').insert(
    defaultCategories.map((category) => ({
      user_id: userId,
      ...category,
    }))
  );

  if (insertError) {
    throw insertError;
  }
}

async function ensureCategory({ userId, categoryId, categoryName, type }) {
  if (categoryId) {
    const { data, error } = await supabase
      .from('categories')
      .select('category_id, category_name, category_type')
      .eq('user_id', userId)
      .eq('category_id', categoryId)
      .eq('is_deleted', false)
      .single();

    if (error) {
      throw error;
    }
    return data;
  }

  const cleanName = String(categoryName || '').trim();
  if (!cleanName) {
    throw new Error('category is required');
  }

  const categoryType = normalizeType(type);
  const { data: existing, error: findError } = await supabase
    .from('categories')
    .select('category_id, category_name, category_type')
    .eq('user_id', userId)
    .eq('category_type', categoryType)
    .ilike('category_name', cleanName)
    .eq('is_deleted', false)
    .maybeSingle();

  if (findError) {
    throw findError;
  }
  if (existing) {
    return existing;
  }

  const { data: created, error: createError } = await supabase
    .from('categories')
    .insert({
      user_id: userId,
      category_name: cleanName,
      category_type: categoryType,
    })
    .select('category_id, category_name, category_type')
    .single();

  if (createError) {
    throw createError;
  }
  return created;
}

function mapTransaction(row) {
  const category = row.categories || {};
  return {
    transaction_id: row.transaction_id,
    amount: Number(row.amount || 0),
    to_from: row.to_from || '',
    note: row.note || '',
    payment_method: row.payment_method || '',
    store_type: row.store_type || '',
    transaction_date: row.transaction_date,
    category_id: row.category_id,
    category_name: category.category_name || 'Uncategorized',
    category_type: category.category_type || 'spend',
    created_at: row.created_at,
  };
}

async function listTransactions(query) {
  const user = await ensureUser({
    email: query.get('email'),
    firstName: query.get('firstName'),
  });

  const { data, error } = await supabase
    .from('transactions')
    .select(
      'transaction_id, category_id, amount, to_from, note, payment_method, store_type, transaction_date, created_at, categories(category_id, category_name, category_type)'
    )
    .eq('user_id', user.user_id)
    .eq('is_deleted', false)
    .order('transaction_date', { ascending: false });

  if (error) {
    throw error;
  }

  return {
    user,
    transactions: (data || []).map(mapTransaction),
  };
}

async function listCategories(query) {
  const user = await ensureUser({
    email: query.get('email'),
    firstName: query.get('firstName'),
  });
  await seedDefaultCategories(user.user_id);

  let request = supabase
    .from('categories')
    .select('category_id, category_name, category_type')
    .eq('user_id', user.user_id)
    .eq('is_deleted', false)
    .order('category_name', { ascending: true });

  const type = query.get('type');
  if (type) {
    request = request.eq('category_type', normalizeType(type));
  }

  const { data, error } = await request;
  if (error) {
    throw error;
  }

  return {
    user,
    categories: data || [],
  };
}

async function createCategory(body) {
  const user = await ensureUser(body);
  const category = await ensureCategory({
    userId: user.user_id,
    categoryName: body.category_name,
    type: body.category_type,
  });

  return { user, category };
}

async function createTransaction(body) {
  const user = await ensureUser(body);
  const type = normalizeType(body.type || body.category_type);
  const category = await ensureCategory({
    userId: user.user_id,
    categoryId: body.category_id,
    categoryName: body.category_name,
    type,
  });

  const amount = Number(body.amount);
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error('amount must be a positive number');
  }

  const date = body.transaction_date || body.date || new Date().toISOString();
  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.user_id,
      category_id: category.category_id,
      amount,
      to_from: String(body.to_from || body.toFrom || '').trim(),
      note: String(body.note || '').trim(),
      payment_method: body.payment_method || null,
      store_type: body.store_type || null,
      transaction_date: new Date(date).toISOString(),
    })
    .select(
      'transaction_id, category_id, amount, to_from, note, payment_method, store_type, transaction_date, created_at, categories(category_id, category_name, category_type)'
    )
    .single();

  if (error) {
    throw error;
  }

  return {
    user,
    transaction: mapTransaction(data),
  };
}

function mapUser(user) {
  const fullName = user.full_name || user.username || '';
  return {
    user_id: user.user_id,
    email: user.email,
    username: user.username,
    full_name: fullName,
    firstName: fullName,
    avatar_url: user.avatar_url || '',
    theme_preference: user.theme_preference || 'dark',
  };
}

async function getProfile(query) {
  const user = await ensureUser({
    email: query.get('email'),
    firstName: query.get('firstName'),
  });

  return { user: mapUser(user) };
}

async function updateProfile(body) {
  const user = await ensureUser(body);
  const fullName = String(body.full_name || body.firstName || '').trim();
  const avatarUrl = String(body.avatar_url || '').trim();
  const themePreference = String(body.theme_preference || '').trim();

  if (!fullName) {
    throw new Error('name is required');
  }

  const updateFields = {
    full_name: fullName,
    avatar_url: avatarUrl || null,
  };

  if (themePreference) {
    updateFields.theme_preference = themePreference;
  }

  const { data, error } = await supabase
    .from('users')
    .update(updateFields)
    .eq('user_id', user.user_id)
    .eq('is_deleted', false)
    .select('user_id, auth_user_id, email, username, full_name, avatar_url, theme_preference')
    .single();

  if (error) {
    throw error;
  }

  return { user: mapUser(data) };
}

async function deleteProfile(body) {
  const user = await ensureUser(body);
  const { error } = await supabase
    .from('users')
    .update({ is_deleted: true, is_active: false })
    .eq('user_id', user.user_id);

  if (error) {
    throw error;
  }

  // Attempt to delete from Supabase Auth admin table to fully clean up
  try {
    if (user.auth_user_id) {
      await supabase.auth.admin.deleteUser(user.auth_user_id);
    }
  } catch (e) {
    console.warn('Unable to delete auth user from Supabase admin:', e.message);
  }

  return { ok: true };
}

async function handleRequest(req, res) {
  if (req.method === 'OPTIONS') {
    sendJson(res, 200, { ok: true });
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  try {
    if (req.method === 'GET' && url.pathname === '/api/health') {
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/check-email') {
      const email = url.searchParams.get('email');
      const cleanEmail = String(email || '').trim().toLowerCase();
      const { data, error } = await supabase
        .from('users')
        .select('is_deleted')
        .eq('email', cleanEmail)
        .maybeSingle();

      if (error) throw error;
      sendJson(res, 200, {
        exists: !!data,
        is_deleted: data ? data.is_deleted : false,
      });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/transactions') {
      sendJson(res, 200, await listTransactions(url.searchParams));
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/transactions') {
      sendJson(res, 201, await createTransaction(await parseBody(req)));
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/categories') {
      sendJson(res, 200, await listCategories(url.searchParams));
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/profile') {
      sendJson(res, 200, await getProfile(url.searchParams));
      return;
    }

    if (req.method === 'PATCH' && url.pathname === '/api/profile') {
      sendJson(res, 200, await updateProfile(await parseBody(req)));
      return;
    }

    if (req.method === 'DELETE' && url.pathname === '/api/profile') {
      sendJson(res, 200, await deleteProfile(await parseBody(req)));
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/categories') {
      sendJson(res, 201, await createCategory(await parseBody(req)));
      return;
    }

    sendJson(res, 404, { error: 'Not found' });
  } catch (error) {
    console.error(error);
    sendJson(res, 400, { error: error.message || 'Request failed' });
  }
}

http.createServer(handleRequest).listen(PORT, () => {
  console.log(`Plervive API listening on http://localhost:${PORT}`);
});
