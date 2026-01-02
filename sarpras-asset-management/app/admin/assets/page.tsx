"use client"

import type React from "react"

import { useEffect, useState } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { getAssets, addAsset, updateAsset, deleteAsset, type Asset } from "@/lib/database"
import { Plus, Pencil, Trash2, Package } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

export default function AdminAssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null)
  const [deletingAsset, setDeletingAsset] = useState<Asset | null>(null)
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    quantity: "",
    available: "",
    condition: "baik" as "baik" | "rusak" | "perlu_perbaikan",
    location: "",
  })
  const { toast } = useToast()

  useEffect(() => {
    loadAssets()
  }, [])

  const loadAssets = () => {
    const data = getAssets()
    setAssets(data)
  }

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      quantity: "",
      available: "",
      condition: "baik",
      location: "",
    })
    setEditingAsset(null)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const assetData = {
      name: formData.name,
      category: formData.category,
      quantity: Number.parseInt(formData.quantity),
      available: Number.parseInt(formData.available),
      condition: formData.condition,
      location: formData.location,
    }

    if (editingAsset) {
      updateAsset(editingAsset.id, assetData)
      toast({ title: "Berhasil", description: "Aset berhasil diperbarui" })
    } else {
      addAsset(assetData)
      toast({ title: "Berhasil", description: "Aset berhasil ditambahkan" })
    }

    loadAssets()
    setIsAddDialogOpen(false)
    resetForm()
  }

  const handleEdit = (asset: Asset) => {
    setEditingAsset(asset)
    setFormData({
      name: asset.name,
      category: asset.category,
      quantity: asset.quantity.toString(),
      available: asset.available.toString(),
      condition: asset.condition,
      location: asset.location,
    })
    setIsAddDialogOpen(true)
  }

  const handleDelete = () => {
    if (deletingAsset) {
      deleteAsset(deletingAsset.id)
      toast({ title: "Berhasil", description: "Aset berhasil dihapus" })
      loadAssets()
      setDeletingAsset(null)
    }
  }

  const getConditionBadge = (condition: string) => {
    const badges = {
      baik: "bg-green-100 text-green-800",
      rusak: "bg-red-100 text-red-800",
      perlu_perbaikan: "bg-yellow-100 text-yellow-800",
    }
    return badges[condition as keyof typeof badges]
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold">Kelola Aset</h2>
            <p className="text-gray-500 mt-1">Tambah, edit, atau hapus aset sarana prasarana</p>
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="w-4 h-4 mr-2" />
                Tambah Aset
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>{editingAsset ? "Edit Aset" : "Tambah Aset Baru"}</DialogTitle>
                <DialogDescription>Lengkapi form di bawah ini untuk menambahkan aset</DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nama Aset</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Kategori</Label>
                  <Input
                    id="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    placeholder="Elektronik, Furniture, Audio, dll"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="quantity">Jumlah Total</Label>
                    <Input
                      id="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="available">Tersedia</Label>
                    <Input
                      id="available"
                      type="number"
                      value={formData.available}
                      onChange={(e) => setFormData({ ...formData, available: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="condition">Kondisi</Label>
                  <Select
                    value={formData.condition}
                    onValueChange={(value: any) => setFormData({ ...formData, condition: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="baik">Baik</SelectItem>
                      <SelectItem value="perlu_perbaikan">Perlu Perbaikan</SelectItem>
                      <SelectItem value="rusak">Rusak</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="location">Lokasi</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                  />
                </div>
                <div className="flex gap-2 pt-4">
                  <Button type="submit" className="flex-1">
                    {editingAsset ? "Simpan Perubahan" : "Tambah Aset"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsAddDialogOpen(false)
                      resetForm()
                    }}
                  >
                    Batal
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {assets.map((asset) => (
            <Card key={asset.id}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="bg-primary/10 p-3 rounded-lg">
                      <Package className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{asset.name}</CardTitle>
                      <p className="text-sm text-gray-500">{asset.category}</p>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Jumlah:</span>
                  <span className="font-semibold">{asset.quantity} unit</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tersedia:</span>
                  <span className="font-semibold text-green-600">{asset.available} unit</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Lokasi:</span>
                  <span className="font-semibold">{asset.location}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Kondisi:</span>
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${getConditionBadge(asset.condition)}`}>
                    {asset.condition === "baik" ? "Baik" : asset.condition === "rusak" ? "Rusak" : "Perlu Perbaikan"}
                  </span>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 bg-transparent"
                    onClick={() => handleEdit(asset)}
                  >
                    <Pencil className="w-4 h-4 mr-1" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => setDeletingAsset(asset)}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {assets.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center">
              <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">Belum ada aset. Tambahkan aset pertama Anda.</p>
            </CardContent>
          </Card>
        )}
      </div>

      <AlertDialog open={!!deletingAsset} onOpenChange={() => setDeletingAsset(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Hapus Aset</AlertDialogTitle>
            <AlertDialogDescription>
              Apakah Anda yakin ingin menghapus aset <strong>{deletingAsset?.name}</strong>? Tindakan ini tidak dapat
              dibatalkan.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete}>Hapus</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  )
}
