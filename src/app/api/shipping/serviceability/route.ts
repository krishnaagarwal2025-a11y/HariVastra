import { NextRequest, NextResponse } from "next/server";
import { checkPincodeServiceability } from "@/lib/shipping";

export async function GET(req: NextRequest) {
  const pincode = req.nextUrl.searchParams.get("pincode")?.trim() ?? "";
  const cod = req.nextUrl.searchParams.get("cod") === "true";

  const result = await checkPincodeServiceability(pincode, cod);
  return NextResponse.json(result, {
    status: /^\d{6}$/.test(pincode) ? 200 : 400,
  });
}
