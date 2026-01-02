"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/components/auth-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Building2, Users, Package } from "lucide-react"

export default function HomePage() {
  const { isAuthenticated, user } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (isAuthenticated && user) {
      if (user.role === "admin") {
        router.push("/admin/dashboard")
      } else {
        router.push("/mahasiswa/dashboard")
      }
    }
  }, [isAuthenticated, user, router])

  if (isAuthenticated) {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center mb-4">
            <Building2 className="w-16 h-16 text-primary" />
          </div>
          <h1 className="text-5xl font-bold text-gray-900 mb-4">SARPRAS</h1>
          <p className="text-xl text-gray-600">Sistem Manajemen Aset Sarana Prasarana</p>
        </div>

        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <Package className="w-10 h-10 text-primary mb-2" />
              <CardTitle>Manajemen Aset</CardTitle>
              <CardDescription>Kelola data aset sarana prasarana dengan mudah</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Users className="w-10 h-10 text-primary mb-2" />
              <CardTitle>Sistem Peminjaman</CardTitle>
              <CardDescription>Ajukan peminjaman aset secara online</CardDescription>
            </CardHeader>
          </Card>

          <Card>
            <CardHeader>
              <Building2 className="w-10 h-10 text-primary mb-2" />
              <CardTitle>Laporan Lengkap</CardTitle>
              <CardDescription>Pantau status peminjaman dan ketersediaan aset</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <div className="max-w-md mx-auto">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">Selamat Datang</CardTitle>
              <CardDescription className="text-center">Silakan login untuk melanjutkan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full" size="lg" onClick={() => router.push("/login")}>
                Login
              </Button>
              <Button
                className="w-full bg-transparent"
                variant="outline"
                size="lg"
                onClick={() => router.push("/register")}
              >
                Daftar sebagai Mahasiswa
              </Button>
            </CardContent>
          </Card>

          <div className="mt-6 p-4 bg-white rounded-lg border border-gray-200">
            <p className="text-sm text-gray-600 font-semibold mb-2">Akun Demo:</p>
            <div className="text-sm text-gray-700 space-y-1">
              <p>
                <strong>Admin:</strong> admin@sarpras.ac.id / admin123
              </p>
              <p>
                <strong>Mahasiswa:</strong> budi@mahasiswa.ac.id / mahasiswa123
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
