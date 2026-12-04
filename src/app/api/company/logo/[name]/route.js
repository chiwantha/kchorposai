import { readCompanyLogo } from "@/features/settings/logoStorage";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET(_request,{params}) {
  try {
    const {name} = await params;
    const image = await readCompanyLogo(name);
    if (!image) return new Response(null,{status:404});
    return new Response(new Uint8Array(image),{headers:{"Content-Type":"image/png","X-Content-Type-Options":"nosniff","Cache-Control":"public, max-age=31536000, immutable"}});
  } catch (error) {
    console.error("Company logo unavailable:",error.code||error.message);
    return new Response(null,{status:500});
  }
}
