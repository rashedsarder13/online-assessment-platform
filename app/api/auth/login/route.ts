import { NextResponse } from "next/server";
import { mockUsers, mockPasswords } from "@/lib/mock-data";
import type { ApiResponse, User, LoginCredentials } from "@/lib/types";

export async function POST(request: Request) {
  try {
    const body: LoginCredentials = await request.json();
    const { email, password } = body;

    // Validate input
    if (!email || !password) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Email and password are required" },
        { status: 400 }
      );
    }

    // Find user
    const user = mockUsers.find((u) => u.email === email);
    if (!user) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Verify password
    const storedPassword = mockPasswords[email];
    if (storedPassword !== password) {
      return NextResponse.json<ApiResponse<null>>(
        { success: false, error: "Invalid credentials" },
        { status: 401 }
      );
    }

    // Return user data (without password)
    return NextResponse.json<ApiResponse<User>>({
      success: true,
      data: user,
    });
  } catch {
    return NextResponse.json<ApiResponse<null>>(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
