"use client"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { getBorrowings, updateBorrowing, checkLateReturns, type BorrowingRequest } from "@/lib/database"
import { CheckCircle, XCircle, Clock, AlertCircle, MessageCircle, Package } from "lucide-react"
import { format } from "date-fns"
import { id } from "date-fns/locale"
import { useToast } from "@/hooks/use-toast"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function AdminBorrowingsPage() {
  const [borrowings, setBorrowings] = useState<BorrowingRequest[]>([])
  const [selectedBorrowing, setSelectedBorrowing] = useState<BorrowingRequest | null>(null)
  const [notes, setNotes] = useState("")
  const [actionType, setActionType] = useState<"approve" | "reject" | "return" | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    loadBorrowings()
  }, [])

  const loadBorrowings = () => {
    checkLateReturns()
    const data = getBorrowings()
    setBorrowings(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
  }

  const openActionDialog = (borrowing: BorrowingRequest, action: "approve" | "reject" | "return") => {
    setSelectedBorrowing(borrowing)
    setActionType(action)
    setNotes("")
  }

  const handleAction = () => {
    if (!selectedBorrowing || !actionType) return

    let status: BorrowingRequest["status"] = "pending"
    let message = ""

    if (actionType === "approve") {
      status = "approved"
      message = "Peminjaman berhasil disetujui"
    } else if (actionType === "reject") {
      status = "rejected"
      message = "Peminjaman berhasil ditolak"
    } else if (actionType === "return") {
      status = "returned"
      message = "Aset berhasil ditandai sebagai dikembalikan"
    }

    updateBorrowing(selectedBorrowing.id, {
      status,
      notes: notes || undefined,
      actualReturnDate: actionType === "return" ? new Date().toISOString() : undefined,
    })

    toast({ title: "Berhasil", description: message })
    loadBorrowings()
    setSelectedBorrowing(null)
    setActionType(null)
  }

  const sendWhatsApp = (borrowing: BorrowingRequest) => {
    const message = `Halo ${borrowing.userName}, ini pengingat dari SARPRAS bahwa peminjaman ${borrowing.assetName} Anda telah melewati batas waktu pengembalian (${format(new Date(borrowing.returnDate), "dd MMM yyyy", { locale: id })}). Mohon segera mengembalikan aset tersebut. Terima kasih.`
    const whatsappUrl = `https://wa.me/${borrowing.userPhone}?text=${encodeURIComponent(message)}`
    window.open(whatsappUrl, "_blank")
  }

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

  const filterBorrowings = (filter: string) => {
    if (filter === "all") return borrowings
    return borrowings.filter((b) => b.status === filter)
  }

  const BorrowingCard = ({ borrowing }: { borrowing: BorrowingRequest }) => {
    const statusInfo = getStatusBadge(borrowing.status)
    const StatusIcon = statusInfo.icon

    return (
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3 flex-1">
              <div className="bg-primary/10 p-3 rounded-lg">
                <Package className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-lg">{borrowing.assetName}</CardTitle>
                <p className="text-sm text-gray-500">
                  {borrowing.userName} - {borrowing.userPhone}
                </p>
              </div>
            </div>
            <Badge variant={statusInfo.variant}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusInfo.label}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div>
              <span className="text-gray-600">Jumlah:</span>
              <p className="font-semibold">{borrowing.quantity} unit</p>
            </div>
            <div>
              <span className="text-gray-600">Tgl Pinjam:</span>
              <p className="font-semibold">{format(new Date(borrowing.borrowDate), "dd MMM yyyy", { locale: id })}</p>
            </div>
            <div>
              <span className="text-gray-600">Tgl Kembali:</span>
              <p className="font-semibold">{format(new Date(borrowing.returnDate), "dd MMM yyyy", { locale: id })}</p>
            </div>
            <div>
              <span className="text-gray-600">Diajukan:</span>
              <p className="font-semibold">{format(new Date(borrowing.createdAt), "dd MMM yyyy", { locale: id })}</p>
            </div>
          </div>
          <div className="text-sm">
            <span className="text-gray-600">Keperluan:</span>
            <p className="font-medium">{borrowing.purpose}</p>
          </div>
          {borrowing.notes && (
            <div className="text-sm bg-gray-50 p-2 rounded">
              <span className="text-gray-600">Catatan Admin:</span>
              <p className="font-medium">{borrowing.notes}</p>
            </div>
          )}

          <div className="flex gap-2 pt-2">
            {borrowing.status === "pending" && (
              <>
                <Button size="sm" onClick={() => openActionDialog(borrowing, "approve")} className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Setujui
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => openActionDialog(borrowing, "reject")}
                  className="flex-1"
                >
                  <XCircle className="w-4 h-4 mr-1" />
                  Tolak
                </Button>
              </>
            )}
            {borrowing.status === "approved" && (
              <Button size="sm" onClick={() => openActionDialog(borrowing, "return")} className="flex-1">
                <CheckCircle className="w-4 h-4 mr-1" />
                Tandai Dikembalikan
              </Button>
            )}
            {borrowing.status === "late" && (
              <>
                <Button size="sm" onClick={() => openActionDialog(borrowing, "return")} className="flex-1">
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Tandai Dikembalikan
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => sendWhatsApp(borrowing)}
                  className="bg-green-600 text-white hover:bg-green-700"
                >
                  <MessageCircle className="w-4 h-4 mr-1" />
                  WhatsApp
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Kelola Peminjaman</h2>
          <p className="text-gray-500 mt-1">Setujui, tolak, atau kelola status peminjaman</p>
        </div>

        <Tabs defaultValue="all" className="w-full">
          <TabsList>
            <TabsTrigger value="all">Semua ({borrowings.length})</TabsTrigger>
            <TabsTrigger value="pending">
              Menunggu ({borrowings.filter((b) => b.status === "pending").length})
            </TabsTrigger>
            <TabsTrigger value="approved">
              Disetujui ({borrowings.filter((b) => b.status === "approved").length})
            </TabsTrigger>
            <TabsTrigger value="late">Terlambat ({borrowings.filter((b) => b.status === "late").length})</TabsTrigger>
            <TabsTrigger value="returned">
              Dikembalikan ({borrowings.filter((b) => b.status === "returned").length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filterBorrowings("all").map((borrowing) => (
                <BorrowingCard key={borrowing.id} borrowing={borrowing} />
              ))}
            </div>
            {borrowings.length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Belum ada peminjaman</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="pending" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filterBorrowings("pending").map((borrowing) => (
                <BorrowingCard key={borrowing.id} borrowing={borrowing} />
              ))}
            </div>
            {filterBorrowings("pending").length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Tidak ada peminjaman yang menunggu persetujuan</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="approved" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filterBorrowings("approved").map((borrowing) => (
                <BorrowingCard key={borrowing.id} borrowing={borrowing} />
              ))}
            </div>
            {filterBorrowings("approved").length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Tidak ada peminjaman yang disetujui</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="late" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filterBorrowings("late").map((borrowing) => (
                <BorrowingCard key={borrowing.id} borrowing={borrowing} />
              ))}
            </div>
            {filterBorrowings("late").length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <AlertCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Tidak ada peminjaman yang terlambat</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="returned" className="space-y-4 mt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filterBorrowings("returned").map((borrowing) => (
                <BorrowingCard key={borrowing.id} borrowing={borrowing} />
              ))}
            </div>
            {filterBorrowings("returned").length === 0 && (
              <Card>
                <CardContent className="py-12 text-center">
                  <CheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500">Tidak ada peminjaman yang sudah dikembalikan</p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>

      <Dialog open={!!selectedBorrowing} onOpenChange={() => setSelectedBorrowing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {actionType === "approve"
                ? "Setujui Peminjaman"
                : actionType === "reject"
                  ? "Tolak Peminjaman"
                  : "Tandai Dikembalikan"}
            </DialogTitle>
            <DialogDescription>
              {actionType === "approve"
                ? "Apakah Anda yakin ingin menyetujui peminjaman ini?"
                : actionType === "reject"
                  ? "Apakah Anda yakin ingin menolak peminjaman ini?"
                  : "Apakah aset sudah dikembalikan?"}
            </DialogDescription>
          </DialogHeader>

          {selectedBorrowing && (
            <div className="space-y-4">
              <div className="bg-gray-50 p-4 rounded-lg space-y-2 text-sm">
                <p>
                  <strong>Aset:</strong> {selectedBorrowing.assetName}
                </p>
                <p>
                  <strong>Peminjam:</strong> {selectedBorrowing.userName}
                </p>
                <p>
                  <strong>Jumlah:</strong> {selectedBorrowing.quantity} unit
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Catatan (opsional)</label>
                <Textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Tambahkan catatan jika diperlukan..."
                  rows={3}
                />
              </div>

              <div className="flex gap-2">
                <Button onClick={handleAction} className="flex-1">
                  Konfirmasi
                </Button>
                <Button variant="outline" onClick={() => setSelectedBorrowing(null)} className="bg-transparent">
                  Batal
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  )
}
