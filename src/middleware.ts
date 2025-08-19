import * as jose from "jose";
import { NextRequest, NextResponse } from "next/server";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;
  if (!token && pathname.startsWith("/d")) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (!token) {
    return NextResponse.next();
  }

  try {
    await jose.jwtVerify(
      token as string,
      new TextEncoder().encode(process.env.JWT_SECRET)
    ); 
  } catch (err) {
    console.log(err);
    const response = NextResponse.redirect(new URL("/", request.url));
    return response;
  }

  const { role } = jose.decodeJwt(token as string) as { role: string };

  if (pathname === "/") {
    switch (role) {
      case "Admin":
        return NextResponse.redirect(
          new URL("/d/admin/dashboard", request.url)
        );
      case "Cook":
        return NextResponse.redirect(new URL("/d/cook/dashboard", request.url));
      case "User":
        return NextResponse.redirect(new URL("/d/user/dashboard", request.url));
    }
  }
  if (pathname.startsWith("/d/admin") && role !== "Admin") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/d/cook") && role !== "Cook") {
    return NextResponse.redirect(new URL("/", request.url));
  }

  if (pathname.startsWith("/d/user") && role !== "User") {
    return NextResponse.redirect(new URL("/", request.url));
  }
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
