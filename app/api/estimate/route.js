import { calculateEstimate } from '../../../lib/calculator';
export async function POST(req) {
  try {
    return Response.json(calculateEstimate(await req.json()));
  } catch (e) {
    return Response.json({ error: e.message }, { status: 400 });
  }
}
