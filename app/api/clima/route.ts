// Devolve o clima de agora na cidade aproximada do visitante.
// A localização vem dos cabeçalhos de geolocalização por IP da Vercel (nível de cidade),
// sem pedir permissão ao navegador e sem guardar nada. O clima vem da Open-Meteo (grátis, sem chave).

export const dynamic = "force-dynamic";

const PADRAO = { lat: -23.5015, lon: -47.4526, cidade: "Sorocaba" };

export async function GET(request: Request) {
  const h = request.headers;
  const lat = parseFloat(h.get("x-vercel-ip-latitude") ?? "");
  const lon = parseFloat(h.get("x-vercel-ip-longitude") ?? "");
  const cidadeHeader = h.get("x-vercel-ip-city");

  const temGeo = Number.isFinite(lat) && Number.isFinite(lon);
  const local = temGeo
    ? { lat, lon, cidade: cidadeHeader ? decodeURIComponent(cidadeHeader) : "" }
    : PADRAO;

  try {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${local.lat}&longitude=${local.lon}` +
      `&current=temperature_2m,weather_code,is_day,wind_speed_10m&timezone=auto`;
    const resp = await fetch(url, { next: { revalidate: 600 } });
    if (!resp.ok) throw new Error(`open-meteo ${resp.status}: ${(await resp.text()).slice(0, 200)}`);
    const dados = await resp.json();
    const atual = dados.current ?? {};

    return Response.json(
      {
        cidade: local.cidade,
        temperatura: Math.round(atual.temperature_2m),
        codigo: atual.weather_code,
        dia: atual.is_day === 1,
        vento: atual.wind_speed_10m ?? 0,
      },
      { headers: { "Cache-Control": "private, max-age=600" } },
    );
  } catch (e) {
    console.error("[clima] falhou", local, e);
    return Response.json({ erro: true }, { status: 502 });
  }
}
