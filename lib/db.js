import { Client } from 'pg';

// A new connection per request keeps the app stateless.
export async function query(text, params) {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is not set');
  const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 8000 });
  await client.connect();
  try {
    await client.query('CREATE TABLE IF NOT EXISTS scenarios (id SERIAL PRIMARY KEY, title TEXT, input_json JSONB, result_json JSONB, created_at TIMESTAMP DEFAULT NOW())');
    return (await client.query(text, params)).rows;
  } finally {
    await client.end();
  }
}
