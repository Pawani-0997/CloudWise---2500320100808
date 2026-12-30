import { calculateEstimate } from '../../../lib/calculator';
import { query } from '../../../lib/db';
export const dynamic = 'force-dynamic';
const dbError = (e) => {
  console.error(e);
  return Response.json({ error: 'Database unavailable. Check DATABASE_URL and try again.' }, { status: 503 });
};
export async function GET() {
  try {
    return Response.json(await query('SELECT id, title, created_at FROM scenarios ORDER BY id DESC LIMIT 100'));
  } catch (e) { return dbError(e); }
}
export async function POST(req) {
  let result;
  try { result = calculateEstimate(await req.json()); }
  catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
  try {
    const [saved] = await query('INSERT INTO scenarios (title, input_json, result_json) VALUES ($1,$2,$3) RETURNING id',
      [result.input.title, JSON.stringify(result.input), JSON.stringify(result)]);
    return Response.json({ id: saved.id, url: `/scenario/${saved.id}` }, { status: 201 });
  } catch (e) { return dbError(e); }
}
