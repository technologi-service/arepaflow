"use client";

import { AuthView } from "@neondatabase/auth/react";

export default async function AuthPage({
  params,
}: {
  params: Promise<{ path: string }>;
}) {
  const { path } = await params;
  
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950">
      <div className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <span className="text-6xl">🫓</span>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent mt-4">
            ArepaFlow
          </h1>
        </div>
        <AuthView path={path} />
      </div>
    </div>
  );
}
