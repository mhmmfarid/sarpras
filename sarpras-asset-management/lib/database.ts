export interface Asset {
  id: string
  name: string
  category: string
  quantity: number
  available: number
  condition: "baik" | "rusak" | "perlu_perbaikan"
  location: string
  image?: string
  createdAt: string
}

export interface BorrowingRequest {
  id: string
  userId: string
  userName: string
  userPhone: string
  assetId: string
  assetName: string
  quantity: number
  purpose: string
  borrowDate: string
  returnDate: string
  actualReturnDate?: string
  status: "pending" | "approved" | "rejected" | "returned" | "late"
  notes?: string
  createdAt: string
}

// Initialize default assets
export const initializeDefaultAssets = () => {
  if (typeof window === "undefined") return

  const assets = localStorage.getItem("sarpras_assets")
  if (!assets) {
    const defaultAssets: Asset[] = [
      {
        id: "1",
        name: "Proyektor Epson EB-X41",
        category: "Elektronik",
        quantity: 5,
        available: 5,
        condition: "baik",
        location: "Ruang Peralatan A",
        createdAt: new Date().toISOString(),
      },
      {
        id: "2",
        name: "Laptop ASUS VivoBook",
        category: "Elektronik",
        quantity: 10,
        available: 10,
        condition: "baik",
        location: "Ruang Peralatan B",
        createdAt: new Date().toISOString(),
      },
      {
        id: "3",
        name: "Kamera Canon EOS",
        category: "Elektronik",
        quantity: 3,
        available: 3,
        condition: "baik",
        location: "Ruang Media",
        createdAt: new Date().toISOString(),
      },
      {
        id: "4",
        name: "Kursi Lipat",
        category: "Furniture",
        quantity: 50,
        available: 50,
        condition: "baik",
        location: "Gudang Utama",
        createdAt: new Date().toISOString(),
      },
      {
        id: "5",
        name: "Mic Wireless",
        category: "Audio",
        quantity: 8,
        available: 8,
        condition: "baik",
        location: "Ruang Audio",
        createdAt: new Date().toISOString(),
      },
    ]
    localStorage.setItem("sarpras_assets", JSON.stringify(defaultAssets))
  }
}

// Asset CRUD operations
export const getAssets = (): Asset[] => {
  if (typeof window === "undefined") return []
  const assets = localStorage.getItem("sarpras_assets")
  return assets ? JSON.parse(assets) : []
}

export const addAsset = (asset: Omit<Asset, "id" | "createdAt">): Asset => {
  const assets = getAssets()
  const newAsset: Asset = {
    ...asset,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  assets.push(newAsset)
  localStorage.setItem("sarpras_assets", JSON.stringify(assets))
  return newAsset
}

export const updateAsset = (id: string, updates: Partial<Asset>): Asset | null => {
  const assets = getAssets()
  const index = assets.findIndex((a) => a.id === id)
  if (index === -1) return null

  assets[index] = { ...assets[index], ...updates }
  localStorage.setItem("sarpras_assets", JSON.stringify(assets))
  return assets[index]
}

export const deleteAsset = (id: string): boolean => {
  const assets = getAssets()
  const filtered = assets.filter((a) => a.id !== id)
  if (filtered.length === assets.length) return false

  localStorage.setItem("sarpras_assets", JSON.stringify(filtered))
  return true
}

// Borrowing CRUD operations
export const getBorrowings = (): BorrowingRequest[] => {
  if (typeof window === "undefined") return []
  const borrowings = localStorage.getItem("sarpras_borrowings")
  return borrowings ? JSON.parse(borrowings) : []
}

export const addBorrowing = (borrowing: Omit<BorrowingRequest, "id" | "createdAt">): BorrowingRequest => {
  const borrowings = getBorrowings()
  const newBorrowing: BorrowingRequest = {
    ...borrowing,
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
  }
  borrowings.push(newBorrowing)
  localStorage.setItem("sarpras_borrowings", JSON.stringify(borrowings))

  // Update asset availability
  const assets = getAssets()
  const asset = assets.find((a) => a.id === borrowing.assetId)
  if (asset) {
    asset.available -= borrowing.quantity
    localStorage.setItem("sarpras_assets", JSON.stringify(assets))
  }

  return newBorrowing
}

export const updateBorrowing = (id: string, updates: Partial<BorrowingRequest>): BorrowingRequest | null => {
  const borrowings = getBorrowings()
  const index = borrowings.findIndex((b) => b.id === id)
  if (index === -1) return null

  const oldBorrowing = borrowings[index]
  borrowings[index] = { ...oldBorrowing, ...updates }

  // If status changed to returned, update asset availability
  if (updates.status === "returned" && oldBorrowing.status !== "returned") {
    const assets = getAssets()
    const asset = assets.find((a) => a.id === oldBorrowing.assetId)
    if (asset) {
      asset.available += oldBorrowing.quantity
      localStorage.setItem("sarpras_assets", JSON.stringify(assets))
    }
  }

  localStorage.setItem("sarpras_borrowings", JSON.stringify(borrowings))
  return borrowings[index]
}

// Check for late returns
export const checkLateReturns = () => {
  const borrowings = getBorrowings()
  const today = new Date()

  borrowings.forEach((borrowing) => {
    if (borrowing.status === "approved" && !borrowing.actualReturnDate) {
      const returnDate = new Date(borrowing.returnDate)
      if (today > returnDate) {
        borrowing.status = "late"
      }
    }
  })

  localStorage.setItem("sarpras_borrowings", JSON.stringify(borrowings))
}
