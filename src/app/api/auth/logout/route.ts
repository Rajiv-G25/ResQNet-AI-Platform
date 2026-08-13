export async function POST() {
  const response = Response.json({ success: true });
  response.headers.set("Set-Cookie", "resqnet_token=; Path=/; HttpOnly; Max-Age=0");
  return response;
}
