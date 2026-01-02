"use client"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getAssets, getBorrowings, checkLateReturns } from "@/lib/database"
import { Package, Users, Clock, CheckCircle } from "lucide-react"

export default function AdminDashboardPage() {
  const [stats, setStats] = useState({
    totalAssets: 0,
    totalBorrowings: 0,
    pendingBorrowings: 0,
    lateBorrowings: 0,
  })

  useEffect(() => {
    checkLateReturns()
    const assets = getAssets()
    const borrowings = getBorrowings()

    setStats({
      totalAssets: assets.length,
      totalBorrowings: borrowings.length,
      pendingBorrowings: borrowings.filter((b) => b.status === "pending").length,
      lateBorrowings: borrowings.filter((b) => b.status === "late").length,
    })
  }, [])

  const statCards = [
    {
      title: "Total Aset",
      value: stats.totalAssets,
      icon: Package,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total Peminjaman",
      value: stats.totalBorrowings,
      icon: Users,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Menunggu Persetujuan",
      value: stats.pendingBorrowings,
      icon: Clock,
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
    },
    {
      title: "Terlambat",
      value: stats.lateBorrowings,
      icon: CheckCircle,
      color: "text-red-600",
      bgColor: "bg-red-100",
    },
  ]

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Dashboard</h2>
          <p className="text-gray-500 mt-1">Selamat datang di panel administrator SARPRAS</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon
            return (
              <Card key={stat.title}>
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-medium text-gray-600">{stat.title}</CardTitle>
                  <div className={`${stat.bgColor} p-2 rounded-lg`}>
                    <Icon className={`w-5 h-5 ${stat.color}`} />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{stat.value}</div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Informasi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-gray-600">
              <p>• Gunakan menu Kelola Aset untuk menambah, mengedit, atau menghapus aset</p>
              <p>• Gunakan menu Peminjaman untuk menyetujui atau menolak pengajuan peminjaman</p>
              <p>• Sistem akan otomatis menandai peminjaman yang terlambat</p>
              <p>• Anda dapat menghubungi mahasiswa yang terlambat melalui WhatsApp</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
