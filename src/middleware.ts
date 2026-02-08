// TODO: Re-enable auth middleware once Neon Auth is configured
// import { auth } from "@/lib/auth/server";
// export default auth.middleware({ loginUrl: "/auth/sign-in" });

import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Temporary pass-through middleware
export function middleware(_request: NextRequest) {
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/customer/:path*",
    "/kitchen/:path*",
    "/delivery/:path*",
    "/admin/:path*",
  ],
};

