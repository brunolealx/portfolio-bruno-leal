// Devolve a localização aproximada (nível de cidade) do visitante, a partir dos
// cabeçalhos de geolocalização por IP da Vercel. Não pede permissão ao navegador e não guarda nada.
// O clima em si é buscado pelo navegador na Open-Meteo, porque ela limita pedidos vindos
// dos IPs compartilhados dos servidores.

export const dynamic = "force-dynamic";

const PADRAO = { lat: -23.5015, lon: -47.4526, cidade: "Sorocaba" };

export async function GET(request: Request) {
  const h = request.headers;
  const lat = parseFloat(h.get("x-vercel-ip-latitude") ?? "");
  const lon = parseFloat(h.get("x-vercel-ip-longitude") ?? "");
  const cidade = h.get("x-vercel-ip-city");

  const local =
    Number.isFinite(lat) && Number.isFinite(lon)
      ? { lat, lon, cidade: cidade ? decodeURIComponent(cidade) : "" }
      : PADRAO;

  return Response.json(local, { headers: { "Cache-Control": "private, no-store" } });
}
