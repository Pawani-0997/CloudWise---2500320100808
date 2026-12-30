import { query } from '../../../../lib/db';
export const dynamic = 'force-dynamic';
export async function GET(_req, { params }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return Response.json({ error: 'Invalid scenario ID.' }, { status: 400 });
  try {
    const [s] = await query('SELECT * FROM scenarios WHERE id = $1', [id]);
    return s ? Response.json(s) : Response.json({ error: 'Scenario not found.' }, { status: 404 });
  } catch (e) {
    console.error(e);
    return Response.json({ error: 'Database unavailable. Try again.' }, { status: 503 });
  }
}
