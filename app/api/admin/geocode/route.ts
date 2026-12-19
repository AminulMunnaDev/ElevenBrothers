import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";

type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

export async function GET(request: Request) {
  const authed = await isAdminAuthenticated();
  if (!authed) {
    return NextResponse.json(
      { ok: false, error: "Unauthorized" },
      { status: 401 }
    );
  }

  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q")?.trim();

  if (!query || query.length < 2) {
    return NextResponse.json({ ok: true, results: [] });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", query);
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "5");
    url.searchParams.set("addressdetails", "1");

    const res = await fetch(url.toString(), {
      headers: {
        "User-Agent": "11BrothersFC-ClubWebsite/1.0",
        "Accept-Language": "en",
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: "Location search temporarily unavailable." },
        { status: 502 }
      );
    }

    const raw = (await res.json()) as NominatimResult[];
    const results = raw.map((item) => ({
      id: item.place_id,
      label: item.display_name,
      lat: Number(item.lat),
      lng: Number(item.lon),
    }));

    return NextResponse.json({ ok: true, results });
  } catch (err) {
    console.error("Geocode error:", err);
    return NextResponse.json(
      { ok: false, error: "Could not search locations." },
      { status: 500 }
    );
  }
}
