"use client"

import { useState, useEffect } from "react"
import { signInWithGoogle, signInWithGithub, signInWithRedirectProvider, signOutUser } from "./firebase"
import type { User } from "firebase/auth"
import Swal from "sweetalert2"

function formatAuthError(err: unknown): { title: string; text: string; silent?: boolean } {
  const code = typeof err === "object" && err !== null && "code" in err
    ? String((err as { code?: unknown }).code ?? "")
    : ""

  switch (code) {
    case "auth/account-exists-with-different-credential":
      return {
        title: "Email Sudah Terdaftar",
        text: "Email GitHub ini sudah terhubung ke metode login lain (misalnya Google). Silakan masuk dengan Google atau aktifkan multiple providers per email di Firebase.",
      }
    case "auth/operation-not-allowed":
      return {
        title: "Login GitHub Belum Aktif",
        text: "Provider GitHub belum diaktifkan di Firebase Console atau Client ID/Secret belum dikonfigurasi.",
      }
    case "auth/unauthorized-domain":
      return {
        title: "Domain Belum Diizinkan",
        text: "Domain saat ini belum ditambahkan ke Authorized Domains pada Firebase Authentication.",
      }
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return { title: "", text: "", silent: true }
    default:
      return {
        title: "Gagal Masuk",
        text: code ? `Terjadi kesalahan (${code}). Silakan coba lagi.` : "Gagal masuk ke akun. Silakan coba lagi.",
      }
  }
}

export function useAuthActions(user: User | null) {
  const [busy, setBusy] = useState(false)

  // Show success toast once after login
  useEffect(() => {
    if (!user) return
    const flag = sessionStorage.getItem("justLoggedIn")
    if (!flag) return
    sessionStorage.removeItem("justLoggedIn")
    Swal.fire({
      title: "Signed in",
      text: `Welcome, ${user.displayName ?? user.email}!`,
      icon: "success",
      timer: 1500,
      showConfirmButton: false,
    })
  }, [user])

  useEffect(() => {
    if (user) setBusy(false)
  }, [user])

  const loginWith = async (provider: 'google' | 'github') => {
    setBusy(true)
    try {
      sessionStorage.setItem("justLoggedIn", "true")
      if (provider === 'google') await signInWithGoogle()
      else await signInWithGithub()
    } catch (err) {
      const code = typeof err === "object" && err !== null && "code" in err
        ? String((err as { code?: unknown }).code ?? "")
        : ""

      if (code === "auth/popup-blocked") {
        try {
          await signInWithRedirectProvider(provider)
          return
        } catch {
          // fall through to error dialog
        }
      }

      sessionStorage.removeItem("justLoggedIn")
      const formatted = formatAuthError(err)
      if (!formatted.silent) {
        await Swal.fire({
          title: formatted.title,
          text: formatted.text,
          icon: "error",
          confirmButtonColor: "#dc2626",
        })
      }
      setBusy(false)
    }
  }

  const logout = async () => {
    const result = await Swal.fire({
      title: "Sign out?",
      text: "You will be logged out from your account",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, sign out",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#52525b",
    })
    if (!result.isConfirmed) return

    setBusy(true)
    try {
      await signOutUser()
      await Swal.fire({
        title: "Signed out",
        text: "You have been successfully logged out",
        icon: "success",
        timer: 1500,
        showConfirmButton: false,
      })
    } catch {
      await Swal.fire({
        title: "Error",
        text: "Failed to sign out",
        icon: "error",
        confirmButtonColor: "#dc2626",
      })
    } finally {
      setBusy(false)
    }
  }

  // Convenience wrappers
  const login = () => loginWith('google')

  return { busy, login, loginWith, logout }
}
