export const dynamic = 'force-dynamic';
export function GET() {
  return Response.json({ roll_no: '2500320100808', problem: 2, commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) || 'local' });
}
