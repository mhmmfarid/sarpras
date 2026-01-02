"use client"

import { useEffect, useState } from "react"
import { MahasiswaLayout } from "@/components/mahasiswa-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { getBorrowings, checkLateReturns, type BorrowingRequest } from "@/lib/database"
import { useAuth } from "@/components/auth-provider"
import { FileText, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"

export default function MahasiswaDashboardPage() {
  const { user } = useAuth()
  const [borrowings, setBorrowings] = useState<BorrowingRequest[]>([])

  useEffect(() => {
    if (user) {
      checkLateReturns()
      const allBorrowings = getBorrowings()
      const userBorrowings = allBorrowings.filter((b) => b.userId === user.id)
      setBorrowings(userBorrowings)
    }
  }, [user])

  const getStatusBadge = (status: string) => {
    const badges = {
      pending: { label: "Menunggu", variant: "secondary" as const, icon: Clock },
      approved: { label: "Disetujui", variant: "default" as const, icon: CheckCircle },
      rejected: { label: "Ditolak", variant: "destructive" as const, icon: XCircle },
      returned: { label: "Dikembalikan", variant: "outline" as const, icon: CheckCircle },
      late: { label: "Terlambat", variant: "destructive" as const, icon: AlertCircle },
    }
    return badges[status as keyof typeof badges] || badges.pending
  }

  const stats = {
    total: borrowings.length,
    pending: borrowings.filter((b) => b.status === "pending").length,
    approved: borrowings.filter((b) => b.status === "approved").length,
    late: borrowings.filter((b) => b.status === "late").length,
  }

  return (
    <MahasiswaLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Dashboard</h2>
          <p className="text-gray-500 mt-1">Selamat datang, {user?.name}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Total Peminjaman</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stats.total}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Menunggu</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Disetujui</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{stats.approved}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">Terlambat</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600">{stats.late}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Riwayat Peminjaman</CardTitle>
          </CardHeader>
          <CardContent>
            {borrowings.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">Belum ada riwayat peminjaman</p>
              </div>
            ) : (
              <div className="space-y-3">
                {borrowings.map((borrowing) => {
                  const statusInfo = getStatusBadge(borrowing.status)
                  const StatusIcon = statusInfo.icon
                  return (
                    <div key={borrowing.id} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{borrowing.assetName}</h3>
                          <p className="text-sm text-gray-500">Jumlah: {borrowing.quantity} unit</p>
                        </div>
                        <Badge variant={statusInfo.variant}>
                          <StatusIcon className="w-3 h-3 mr-1" />
                          {statusInfo.label}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                        <div>
                          <span className="text-gray-600">Tgl Pinjam:</span>
                          <p className="font-medium">
                            {format(new Date(borrowing.borrowDate), "dd MMM yyyy", { locale: id })}
                          </p>
                        </div>
                        <div>
                          <span className="text-gray-600">Tgl Kembali:</span>
                          <p className="font-medium">
                            {format(new Date(borrowing.returnDate), "dd MMM yyyy", { locale: id })}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2 text-sm">
                        <span className="text-gray-600">Keperluan:</span>
                        <p className="font-medium">{borrowing.purpose}</p>
                      </div>
                      {borrowing.notes && (
                        <div className="mt-2 text-sm">
                          <span className="text-gray-600">Catatan Admin:</span>
                          <p className="font-medium">{borrowing.notes}</p>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </MahasiswaLayout>
  )
}
