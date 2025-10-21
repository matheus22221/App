export async function GET(req, { params }) {
  const { experienceId } = params;
  return new Response(
    JSON.stringify({ message: `Rota do Whop funcionando para ${experienceId}!` }),
    { headers: { 'Content-Type': 'application/json' } }
  );
}

export async function POST(req, { params }) {
  const data = await req.json();
  console.log(`Callback do Whop para ${params.experienceId}:`, data);
  return new Response(JSON.stringify({ success: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
}
