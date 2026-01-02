"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { MahasiswaLayout } from "@/components/mahasiswa-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { getAssets, addBorrowing, type Asset } from "@/lib/database"
import { useAuth } from "@/components/auth-provider"
import { Package, Calendar, FileText } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function BorrowPage() {
  const { user } = useAuth()
  const router = useRouter()
  const { toast } = useToast()
  const [assets, setAssets] = useState<Asset[]>([])
  const [formData, setFormData] = useState({
    assetId: "",
    quantity: "",
    purpose: "",
    borrowDate: "",
    returnDate: "",
  })

  useEffect(() => {
    const availableAssets = getAssets().filter((a) => a.available > 0 && a.condition === "baik")
    setAssets(availableAssets)
  }, [])

  const selectedAsset = assets.find((a) => a.id === formData.assetId)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (!user) return

    const quantity = Number.parseInt(formData.quantity)
    const asset = assets.find((a) => a.id === formData.assetId)

    if (!asset) {
      toast({
        title: "Error",
        description: "Aset tidak ditemukan",
        variant: "destructive",
      })
      return
    }

    if (quantity > asset.available) {
      toast({
        title: "Error",
        description: `Jumlah melebihi ketersediaan. Tersedia: ${asset.available} unit`,
        variant: "destructive",
      })
      return
    }

    const borrowDate = new Date(formData.borrowDate)
    const returnDate = new Date(formData.returnDate)

    if (returnDate <= borrowDate) {
      toast({
        title: "Error",
        description: "Tanggal kembali harus setelah tanggal pinjam",
        variant: "destructive",
      })
      return
    }

    addBorrowing({
      userId: user.id,
      userName: user.name,
      userPhone: user.phone || "",
      assetId: formData.assetId,
      assetName: asset.name,
      quantity,
      purpose: formData.purpose,
      borrowDate: formData.borrowDate,
      returnDate: formData.returnDate,
      status: "pending",
    })

    toast({
      title: "Berhasil",
      description: "Pengajuan peminjaman berhasil dikirim. Menunggu persetujuan admin.",
    })

    setTimeout(() => {
      router.push("/mahasiswa/dashboard")
    }, 1000)
  }

  return (
    <MahasiswaLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div>
          <h2 className="text-3xl font-bold">Ajukan Peminjaman</h2>
          <p className="text-gray-500 mt-1">Isi form di bawah ini untuk mengajukan peminjaman aset</p>
        </div>

        <div className="grid md:grid-cols-3 gap-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="bg-blue-100 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <CardTitle className="text-sm">Pilih Aset</CardTitle>
              <CardDescription className="text-xs">Pilih aset yang ingin dipinjam</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <div className="bg-green-100 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                <Calendar className="w-5 h-5 text-green-600" />
              </div>
              <CardTitle className="text-sm">Tentukan Waktu</CardTitle>
              <CardDescription className="text-xs">Atur tanggal pinjam dan kembali</CardDescription>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-3">
              <div className="bg-purple-100 w-10 h-10 rounded-lg flex items-center justify-center mb-2">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
              <CardTitle className="text-sm">Isi Keperluan</CardTitle>
              <CardDescription className="text-xs">Jelaskan tujuan peminjaman</CardDescription>
            </CardHeader>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Form Peminjaman</CardTitle>
            <CardDescription>Lengkapi semua field yang tersedia</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="asset">Aset yang Dipinjam</Label>
                <Select
                  value={formData.assetId}
                  onValueChange={(value) => setFormData({ ...formData, assetId: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih aset" />
                  </SelectTrigger>
                  <SelectContent>
                    {assets.map((asset) => (
                      <SelectItem key={asset.id} value={asset.id}>
                        {asset.name} - Tersedia: {asset.available} unit
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedAsset && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-gray-600">Kategori:</span>
                      <p className="font-semibold">{selectedAsset.category}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Lokasi:</span>
                      <p className="font-semibold">{selectedAsset.location}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Tersedia:</span>
                      <p className="font-semibold text-green-600">{selectedAsset.available} unit</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Kondisi:</span>
                      <p className="font-semibold">Baik</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="quantity">Jumlah</Label>
                <Input
                  id="quantity"
                  type="number"
                  min="1"
                  max={selectedAsset?.available || 1}
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  placeholder="Masukkan jumlah"
                  required
                />
                {selectedAsset && <p className="text-xs text-gray-500">Maksimal: {selectedAsset.available} unit</p>}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="borrowDate">Tanggal Pinjam</Label>
                  <Input
                    id="borrowDate"
                    type="date"
                    value={formData.borrowDate}
                    onChange={(e) => setFormData({ ...formData, borrowDate: e.target.value })}
                    min={new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="returnDate">Tanggal Kembali</Label>
                  <Input
                    id="returnDate"
                    type="date"
                    value={formData.returnDate}
                    onChange={(e) => setFormData({ ...formData, returnDate: e.target.value })}
                    min={formData.borrowDate || new Date().toISOString().split("T")[0]}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="purpose">Keperluan</Label>
                <Textarea
                  id="purpose"
                  value={formData.purpose}
                  onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
                  placeholder="Jelaskan keperluan peminjaman..."
                  rows={4}
                  required
                />
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <p className="text-sm text-gray-700">
                  <strong>Catatan:</strong> Admin akan menghubungi Anda melalui WhatsApp di nomor{" "}
                  <strong>{user?.phone}</strong> jika terlambat mengembalikan aset. Pastikan nomor Anda aktif.
                </p>
              </div>

              <div className="flex gap-3 pt-4">
                <Button type="submit" className="flex-1">
                  Ajukan Peminjaman
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.push("/mahasiswa/dashboard")}
                  className="bg-transparent"
                >
                  Batal
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </MahasiswaLayout>
  )
}
