"use client"

import useAuth from "@/lib/useAuth"
import { useAuthActions } from "@/lib/useAuthActions"
import { LogIn, LogOut, Loader2 } from "lucide-react"

export default function AuthButton() {
  const { user, loading } = useAuth()
  const { busy, login, logout } = useAuthActions(user)

  if (loading) return null

  if (user) {
    return (
      <button
        onClick={logout}
        disabled={busy}
        className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-60 hover:bg-red-700 transition-colors cursor-pointer"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogOut className="w-4 h-4" />}
        <span className="hidden md:block">Sign out</span>
      </button>
    )
  }

  return (
    <button
      onClick={login}
      disabled={busy}
      className="flex items-center gap-2 px-3 py-2 bg-red-600 text-white text-xs font-bold uppercase tracking-[0.12em] disabled:opacity-60 hover:bg-red-700 transition-colors cursor-pointer"
    >
      {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
      <span className="hidden md:block">Sign in</span>
    </button>
  )
}
