"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { AdminLogin } from "@/components/admin-login"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import {
  Calendar,
  Clock,
  Phone,
  Mail,
  Eye,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  Plus,
  Edit,
  Trash2,
  Package,
  ShoppingBag,
  Heart,
  MessageCircle,
  CheckCircle,
  XCircle,
} from "lucide-react"
import { createBrowserClient } from "@/lib/supabase/client" // Changed from createClient

interface BookingData {
  id: string
  pet_name: string
  pet_type: string
  owner_name: string
  phone: string
  email: string | null
  service: string
  preferred_date: string
  preferred_time: string
  special_requests: string | null
  status: string
  created_at: string
  updated_at: string
}

interface Product {
  id: number
  name: string
  category: string
  type: "service" | "product"
  price: number
  original_price: number
  duration?: string
  image_url: string
  description: string
  features: string[]
  rating: number
  reviews_count: number
  is_popular: boolean
  is_active: boolean
  created_at: string
  updated_at: string
}

// Added pet shares interface
interface PetShare {
  id: number
  pet_name: string
  owner_name: string
  owner_contact?: string
  image_url?: string
  description: string
  service?: string
  tags: string[]
  likes_count: number
  comments_count: number
  status: "pending" | "approved" | "rejected"
  created_at: string
  reviewed_at?: string
  reviewed_by?: string
}

export default function AdminPage() {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [activeTab, setActiveTab] = useState("bookings")

  // Booking states
  const [bookings, setBookings] = useState<BookingData[]>([])
  const [filteredBookings, setFilteredBookings] = useState<BookingData[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedBooking, setSelectedBooking] = useState<BookingData | null>(null)
  const [bookingLoading, setBookingLoading] = useState(true)

  // Product states
  const [products, setProducts] = useState<Product[]>([])
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([])
  const [productSearchTerm, setProductSearchTerm] = useState("")
  const [productTypeFilter, setProductTypeFilter] = useState("all")
  const [productCategoryFilter, setProductCategoryFilter] = useState("all")
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [productLoading, setProductLoading] = useState(true)
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)

  const [petShares, setPetShares] = useState<PetShare[]>([])
  const [filteredPetShares, setFilteredPetShares] = useState<PetShare[]>([])
  const [shareSearchTerm, setShareSearchTerm] = useState("")
  const [shareStatusFilter, setShareStatusFilter] = useState("all")
  const [selectedPetShare, setSelectedPetShare] = useState<PetShare | null>(null)
  const [shareLoading, setShareLoading] = useState(true)

  // Product form states
  const [productForm, setProductForm] = useState({
    name: "",
    category: "",
    type: "service" as "service" | "product",
    price: "",
    original_price: "",
    duration: "",
    image_url: "",
    description: "",
    features: "",
    is_popular: false,
    is_active: true,
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  useEffect(() => {
    const checkAuth = () => {
      const loggedIn = localStorage.getItem("adminLoggedIn") === "true"
      setIsLoggedIn(loggedIn)
      setCheckingAuth(false)
    }
    checkAuth()
  }, [])

  const handleLogin = (success: boolean) => {
    setIsLoggedIn(success)
  }

  const handleLogout = () => {
    localStorage.removeItem("adminLoggedIn")
    setIsLoggedIn(false)
  }

  const loadBookings = async () => {
    if (!isLoggedIn) return

    setBookingLoading(true)
    try {
      const { data, error } = await supabase.from("bookings").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Error loading bookings:", error)
        return
      }

      setBookings(data || [])
      setFilteredBookings(data || [])
    } catch (error) {
      console.error("Unexpected error loading bookings:", error)
    } finally {
      setBookingLoading(false)
    }
  }

  const loadProducts = async () => {
    if (!isLoggedIn) return

    setProductLoading(true)
    try {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Error loading products:", error)
        return
      }

      setProducts(data || [])
      setFilteredProducts(data || [])
    } catch (error) {
      console.error("Unexpected error loading products:", error)
    } finally {
      setProductLoading(false)
    }
  }

  const fetchPetShares = async () => {
    try {
      const { data, error } = await supabase.from("pet_shares").select("*").order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching pet shares:", error)
        return
      }

      setPetShares(data || [])
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setShareLoading(false)
    }
  }

  const handleReviewPetShare = async (shareId: number, status: "approved" | "rejected") => {
    try {
      const { error } = await supabase
        .from("pet_shares")
        .update({
          status,
          reviewed_at: new Date().toISOString(),
          reviewed_by: "admin",
        })
        .eq("id", shareId)

      if (error) {
        console.error("Error updating pet share:", error)
        alert("操作失败，请重试")
        return
      }

      await fetchPetShares()
      setSelectedPetShare(null)
      alert(`已${status === "approved" ? "通过" : "拒绝"}该分享`)
    } catch (error) {
      console.error("Error:", error)
      alert("操作失败，请重试")
    }
  }

  const deletePetShare = async (shareId: number) => {
    if (!confirm("确定要删除这个分享吗？此操作不可撤销。")) {
      return
    }

    try {
      const { error } = await supabase.from("pet_shares").delete().eq("id", shareId)

      if (error) {
        console.error("Error deleting pet share:", error)
        alert("删除失败，请重试")
        return
      }

      await fetchPetShares()
      setSelectedPetShare(null)
      alert("分享已删除")
    } catch (error) {
      console.error("Error:", error)
      alert("删除失败，请重试")
    }
  }

  useEffect(() => {
    // Renamed checkAuth to checkAuthStatus for clarity
    const checkAuthStatus = () => {
      const loggedIn = localStorage.getItem("adminLoggedIn") === "true"
      setIsLoggedIn(loggedIn)
      setCheckingAuth(false)
    }
    checkAuthStatus()
  }, [])

  useEffect(() => {
    if (isLoggedIn) {
      loadBookings()
      loadProducts()
      fetchPetShares() // Added pet shares fetch
    }
  }, [isLoggedIn])

  useEffect(() => {
    // Filter bookings based on search term and status
    let filtered = bookings

    if (searchTerm) {
      filtered = filtered.filter(
        (booking) =>
          booking.pet_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.owner_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          booking.phone.includes(searchTerm) ||
          booking.service.toLowerCase().includes(searchTerm.toLowerCase()),
      )
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter((booking) => booking.status === statusFilter)
    }

    setFilteredBookings(filtered)
  }, [bookings, searchTerm, statusFilter])

  useEffect(() => {
    let filtered = products

    if (productSearchTerm) {
      filtered = filtered.filter(
        (product) =>
          product.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
          product.category.toLowerCase().includes(productSearchTerm.toLowerCase()),
      )
    }

    if (productTypeFilter !== "all") {
      filtered = filtered.filter((product) => product.type === productTypeFilter)
    }

    if (productCategoryFilter !== "all") {
      filtered = filtered.filter((product) => product.category === productCategoryFilter)
    }

    setFilteredProducts(filtered)
  }, [products, productSearchTerm, productTypeFilter, productCategoryFilter])

  useEffect(() => {
    let filtered = petShares

    if (shareStatusFilter !== "all") {
      filtered = filtered.filter((share) => share.status === shareStatusFilter)
    }

    if (shareSearchTerm) {
      filtered = filtered.filter(
        (share) =>
          share.pet_name.toLowerCase().includes(shareSearchTerm.toLowerCase()) ||
          share.owner_name.toLowerCase().includes(shareSearchTerm.toLowerCase()) ||
          share.description.toLowerCase().includes(shareSearchTerm.toLowerCase()),
      )
    }

    setFilteredPetShares(filtered)
  }, [petShares, shareStatusFilter, shareSearchTerm])

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from("bookings")
        .update({
          status: newStatus,
          updated_at: new Date().toISOString(),
        })
        .eq("id", bookingId)

      if (error) {
        console.error("Error updating booking status:", error)
        return
      }

      // Update local state
      const updatedBookings = bookings.map((booking) =>
        booking.id === bookingId ? { ...booking, status: newStatus } : booking,
      )
      setBookings(updatedBookings)
    } catch (error) {
      console.error("Unexpected error updating booking:", error)
    }
  }

  const exportBookings = () => {
    const csvContent = [
      [
        "预约ID",
        "宠物姓名",
        "主人姓名",
        "联系电话",
        "邮箱",
        "服务项目",
        "预约日期",
        "预约时间",
        "状态",
        "特殊需求",
        "创建时间",
      ],
      ...filteredBookings.map((booking) => [
        booking.id,
        booking.pet_name,
        booking.owner_name,
        booking.phone,
        booking.email || "",
        booking.service,
        booking.preferred_date,
        booking.preferred_time,
        booking.status,
        booking.special_requests || "",
        new Date(booking.created_at).toLocaleString("zh-CN"),
      ]),
    ]
      .map((row) => row.join(","))
      .join("\n")

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = `预约数据_${new Date().toLocaleDateString("zh-CN")}.csv`
    link.click()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800"
      case "confirmed":
        return "bg-green-100 text-green-800"
      case "completed":
        return "bg-blue-100 text-blue-800"
      case "cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "待确认"
      case "confirmed":
        return "已确认"
      case "completed":
        return "已完成"
      case "cancelled":
        return "已取消"
      default:
        return status
    }
  }

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      const productData = {
        name: productForm.name,
        category: productForm.category,
        type: productForm.type,
        price: Number.parseFloat(productForm.price),
        original_price: productForm.original_price ? Number.parseFloat(productForm.original_price) : null,
        duration: productForm.duration || null,
        image_url: productForm.image_url,
        description: productForm.description,
        features: productForm.features
          .split(",")
          .map((f) => f.trim())
          .filter((f) => f),
        is_popular: productForm.is_popular,
        is_active: productForm.is_active,
        updated_at: new Date().toISOString(),
      }

      let error
      if (editingProduct) {
        const result = await supabase.from("products").update(productData).eq("id", editingProduct.id)
        error = result.error
      } else {
        const result = await supabase.from("products").insert([productData])
        error = result.error
      }

      if (error) {
        console.error("Error saving product:", error)
        return
      }

      // Reset form and reload products
      setProductForm({
        name: "",
        category: "",
        type: "service",
        price: "",
        original_price: "",
        duration: "",
        image_url: "",
        description: "",
        features: "",
        is_popular: false,
        is_active: true,
      })
      setEditingProduct(null)
      setIsProductDialogOpen(false)
      loadProducts()
    } catch (error) {
      console.error("Unexpected error saving product:", error)
    }
  }

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product)
    setProductForm({
      name: product.name,
      category: product.category,
      type: product.type,
      price: product.price.toString(),
      original_price: product.original_price?.toString() || "",
      duration: product.duration || "",
      image_url: product.image_url,
      description: product.description,
      features: product.features.join(", "),
      is_popular: product.is_popular,
      is_active: product.is_active,
    })
    setIsProductDialogOpen(true)
  }

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm("确定要删除这个产品吗？")) return

    try {
      const { error } = await supabase.from("products").delete().eq("id", productId)

      if (error) {
        console.error("Error deleting product:", error)
        return
      }

      loadProducts()
    } catch (error) {
      console.error("Unexpected error deleting product:", error)
    }
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex items-center gap-2">
          <RefreshCw className="h-4 w-4 animate-spin" />
          <span>检查登录状态...</span>
        </div>
      </div>
    )
  }

  if (!isLoggedIn) {
    return <AdminLogin onLogin={handleLogin} />
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Admin Header */}
      <section className="py-8 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">管理后台</h1>
              <p className="text-muted-foreground mt-1">管理预约、服务和宠物分享内容</p>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="secondary">管理员</Badge>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4" />
                退出登录
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-3 max-w-lg mx-auto mb-8">
              <TabsTrigger value="bookings" className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                预约管理
              </TabsTrigger>
              <TabsTrigger value="products" className="flex items-center gap-2">
                <Package className="h-4 w-4" />
                服务管理
              </TabsTrigger>
              <TabsTrigger value="shares" className="flex items-center gap-2">
                <Heart className="h-4 w-4" />
                分享审核
              </TabsTrigger>
            </TabsList>

            {/* Bookings Tab */}
            <TabsContent value="bookings">
              {bookingLoading ? (
                <div className="min-h-[50vh] flex items-center justify-center">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>加载中...</span>
                  </div>
                </div>
              ) : (
                <>
                  {/* Stats Cards */}
                  <section className="py-8 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground">总预约数</p>
                                <p className="text-2xl font-bold">{bookings.length}</p>
                              </div>
                              <Calendar className="h-8 w-8 text-muted-foreground" />
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground">待确认</p>
                                <p className="text-2xl font-bold text-yellow-600">
                                  {bookings.filter((b) => b.status === "pending").length}
                                </p>
                              </div>
                              <Clock className="h-8 w-8 text-yellow-600" />
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground">已确认</p>
                                <p className="text-2xl font-bold text-green-600">
                                  {bookings.filter((b) => b.status === "confirmed").length}
                                </p>
                              </div>
                              <div className="h-8 w-8 bg-green-600 rounded-full flex items-center justify-center">
                                <div className="h-4 w-4 bg-white rounded-full" />
                              </div>
                            </div>
                          </CardContent>
                        </Card>

                        <Card>
                          <CardContent className="p-6">
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-sm font-medium text-muted-foreground">已完成</p>
                                <p className="text-2xl font-bold text-blue-600">
                                  {bookings.filter((b) => b.status === "completed").length}
                                </p>
                              </div>
                              <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm">
                                ✓
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </div>
                    </div>
                  </section>

                  {/* Filters and Search */}
                  <section className="px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                      <Card className="mb-6">
                        <CardContent className="p-6">
                          <div className="flex flex-col md:flex-row gap-4">
                            <div className="flex-1">
                              <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                  placeholder="搜索宠物姓名、主人姓名、电话或服务项目..."
                                  value={searchTerm}
                                  onChange={(e) => setSearchTerm(e.target.value)}
                                  className="pl-10"
                                />
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Filter className="h-4 w-4 text-muted-foreground" />
                              <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-40">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="all">所有状态</SelectItem>
                                  <SelectItem value="pending">待确认</SelectItem>
                                  <SelectItem value="confirmed">已确认</SelectItem>
                                  <SelectItem value="completed">已完成</SelectItem>
                                  <SelectItem value="cancelled">已取消</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </section>

                  {/* Bookings Table */}
                  <section className="pb-16 px-4 sm:px-6 lg:px-8">
                    <div className="max-w-7xl mx-auto">
                      <Card>
                        <CardHeader>
                          <CardTitle>预约列表 ({filteredBookings.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="overflow-x-auto">
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>预约ID</TableHead>
                                  <TableHead>宠物信息</TableHead>
                                  <TableHead>主人信息</TableHead>
                                  <TableHead>服务项目</TableHead>
                                  <TableHead>预约时间</TableHead>
                                  <TableHead>状态</TableHead>
                                  <TableHead>创建时间</TableHead>
                                  <TableHead>操作</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {filteredBookings.map((booking) => (
                                  <TableRow key={booking.id}>
                                    <TableCell className="font-mono text-sm">#{booking.id.slice(-6)}</TableCell>
                                    <TableCell>
                                      <div>
                                        <div className="font-medium">{booking.pet_name}</div>
                                        <div className="text-sm text-muted-foreground">{booking.pet_type}</div>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div>
                                        <div className="font-medium">{booking.owner_name}</div>
                                        <div className="text-sm text-muted-foreground">{booking.phone}</div>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <div className="font-medium">{booking.service}</div>
                                    </TableCell>
                                    <TableCell>
                                      <div>
                                        <div className="font-medium">{booking.preferred_date}</div>
                                        <div className="text-sm text-muted-foreground">{booking.preferred_time}</div>
                                      </div>
                                    </TableCell>
                                    <TableCell>
                                      <Select
                                        value={booking.status}
                                        onValueChange={(value) => updateBookingStatus(booking.id, value)}
                                      >
                                        <SelectTrigger className="w-28">
                                          <Badge className={getStatusColor(booking.status)}>
                                            {getStatusText(booking.status)}
                                          </Badge>
                                        </SelectTrigger>
                                        <SelectContent>
                                          <SelectItem value="pending">待确认</SelectItem>
                                          <SelectItem value="confirmed">已确认</SelectItem>
                                          <SelectItem value="completed">已完成</SelectItem>
                                          <SelectItem value="cancelled">已取消</SelectItem>
                                        </SelectContent>
                                      </Select>
                                    </TableCell>
                                    <TableCell className="text-sm text-muted-foreground">
                                      {new Date(booking.created_at).toLocaleString("zh-CN")}
                                    </TableCell>
                                    <TableCell>
                                      <Dialog>
                                        <DialogTrigger asChild>
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => setSelectedBooking(booking)}
                                          >
                                            <Eye className="h-4 w-4" />
                                          </Button>
                                        </DialogTrigger>
                                        <DialogContent className="max-w-2xl">
                                          <DialogHeader>
                                            <DialogTitle>预约详情 #{booking.id.slice(-6)}</DialogTitle>
                                          </DialogHeader>
                                          {selectedBooking && (
                                            <div className="space-y-6">
                                              <div className="grid md:grid-cols-2 gap-6">
                                                <div className="space-y-4">
                                                  <div>
                                                    <h4 className="font-medium mb-2">宠物信息</h4>
                                                    <div className="p-3 bg-muted/50 rounded-lg space-y-1 text-sm">
                                                      <div>
                                                        <strong>姓名:</strong> {selectedBooking.pet_name}
                                                      </div>
                                                      <div>
                                                        <strong>类型:</strong> {selectedBooking.pet_type}
                                                      </div>
                                                    </div>
                                                  </div>

                                                  <div>
                                                    <h4 className="font-medium mb-2">主人信息</h4>
                                                    <div className="p-3 bg-muted/50 rounded-lg space-y-1 text-sm">
                                                      <div>
                                                        <strong>姓名:</strong> {selectedBooking.owner_name}
                                                      </div>
                                                      <div className="flex items-center gap-1">
                                                        <Phone className="h-3 w-3" />
                                                        {selectedBooking.phone}
                                                      </div>
                                                      {selectedBooking.email && (
                                                        <div className="flex items-center gap-1">
                                                          <Mail className="h-3 w-3" />
                                                          {selectedBooking.email}
                                                        </div>
                                                      )}
                                                    </div>
                                                  </div>
                                                </div>

                                                <div className="space-y-4">
                                                  <div>
                                                    <h4 className="font-medium mb-2">服务信息</h4>
                                                    <div className="p-3 bg-muted/50 rounded-lg space-y-1 text-sm">
                                                      <div>
                                                        <strong>项目:</strong> {selectedBooking.service}
                                                      </div>
                                                    </div>
                                                  </div>

                                                  <div>
                                                    <h4 className="font-medium mb-2">预约时间</h4>
                                                    <div className="p-3 bg-muted/50 rounded-lg space-y-1 text-sm">
                                                      <div>
                                                        <strong>日期:</strong> {selectedBooking.preferred_date}
                                                      </div>
                                                      <div>
                                                        <strong>时间:</strong> {selectedBooking.preferred_time}
                                                      </div>
                                                      <div>
                                                        <strong>状态:</strong>
                                                        <Badge
                                                          className={`ml-2 ${getStatusColor(selectedBooking.status)}`}
                                                        >
                                                          {getStatusText(selectedBooking.status)}
                                                        </Badge>
                                                      </div>
                                                    </div>
                                                  </div>
                                                </div>
                                              </div>

                                              {selectedBooking.special_requests && (
                                                <div>
                                                  <h4 className="font-medium mb-2">特殊需求</h4>
                                                  <div className="p-3 bg-muted/50 rounded-lg text-sm">
                                                    {selectedBooking.special_requests}
                                                  </div>
                                                </div>
                                              )}

                                              <div className="text-xs text-muted-foreground">
                                                创建时间: {new Date(selectedBooking.created_at).toLocaleString("zh-CN")}
                                              </div>
                                            </div>
                                          )}
                                        </DialogContent>
                                      </Dialog>
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>
                            </Table>

                            {filteredBookings.length === 0 && (
                              <div className="text-center py-12">
                                <div className="text-muted-foreground">暂无预约数据</div>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </section>
                </>
              )}
            </TabsContent>

            {/* Products Tab */}
            <TabsContent value="products">
              {/* Product Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">总服务数</p>
                        <p className="text-2xl font-bold">{products.length}</p>
                      </div>
                      <Package className="h-8 w-8 text-muted-foreground" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">启用服务</p>
                        <p className="text-2xl font-bold text-blue-600">{products.filter((p) => p.is_active).length}</p>
                      </div>
                      <ShoppingBag className="h-8 w-8 text-blue-600" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground">热门推荐</p>
                        <p className="text-2xl font-bold text-orange-600">
                          {products.filter((p) => p.is_popular).length}
                        </p>
                      </div>
                      <div className="h-8 w-8 bg-orange-600 rounded-full flex items-center justify-center text-white text-sm">
                        ★
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Product Filters and Actions */}
              <Card className="mb-6">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                    <div className="flex flex-col md:flex-row gap-4 flex-1">
                      <div className="flex-1">
                        <div className="relative">
                          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            placeholder="搜索服务名称、描述或分类..."
                            value={productSearchTerm}
                            onChange={(e) => setProductSearchTerm(e.target.value)}
                            className="pl-10"
                          />
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Filter className="h-4 w-4 text-muted-foreground" />
                        <Select value={productCategoryFilter} onValueChange={setProductCategoryFilter}>
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">所有分类</SelectItem>
                            <SelectItem value="basic">基础美容</SelectItem>
                            <SelectItem value="styling">专业造型</SelectItem>
                            <SelectItem value="spa">SPA护理</SelectItem>
                            <SelectItem value="photo">摄影服务</SelectItem>
                            <SelectItem value="health">健康护理</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        onClick={loadProducts}
                        variant="outline"
                        className="flex items-center gap-2 bg-transparent"
                      >
                        <RefreshCw className="h-4 w-4" />
                        刷新
                      </Button>
                      <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                        <DialogTrigger asChild>
                          <Button
                            className="flex items-center gap-2"
                            onClick={() => {
                              setEditingProduct(null)
                              setProductForm({
                                name: "",
                                category: "",
                                type: "service", // Default to service only
                                price: "",
                                original_price: "",
                                duration: "",
                                image_url: "",
                                description: "",
                                features: "",
                                is_popular: false,
                                is_active: true,
                              })
                            }}
                          >
                            <Plus className="h-4 w-4" />
                            添加服务
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{editingProduct ? "编辑服务" : "添加新服务"}</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={handleProductSubmit} className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="name">服务名称</Label>
                                <Input
                                  id="name"
                                  value={productForm.name}
                                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                                  required
                                />
                              </div>
                              <div>
                                <Label htmlFor="category">分类</Label>
                                <Select
                                  value={productForm.category}
                                  onValueChange={(value) => setProductForm({ ...productForm, category: value })}
                                >
                                  <SelectTrigger>
                                    <SelectValue placeholder="选择分类" />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="basic">基础美容</SelectItem>
                                    <SelectItem value="styling">专业造型</SelectItem>
                                    <SelectItem value="spa">SPA护理</SelectItem>
                                    <SelectItem value="photo">摄影服务</SelectItem>
                                    <SelectItem value="health">健康护理</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>

                            <div className="grid md:grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="duration">服务时长</Label>
                                <Input
                                  id="duration"
                                  value={productForm.duration}
                                  onChange={(e) => setProductForm({ ...productForm, duration: e.target.value })}
                                  placeholder="例如：60分钟"
                                />
                              </div>
                              <div>
                                <Label htmlFor="price">价格</Label>
                                <Input
                                  id="price"
                                  type="number"
                                  step="0.01"
                                  value={productForm.price}
                                  onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                                  required
                                />
                              </div>
                            </div>

                            <div>
                              <Label htmlFor="original_price">原价（可选）</Label>
                              <Input
                                id="original_price"
                                type="number"
                                step="0.01"
                                value={productForm.original_price}
                                onChange={(e) => setProductForm({ ...productForm, original_price: e.target.value })}
                              />
                            </div>

                            <div>
                              <Label htmlFor="image_url">图片URL</Label>
                              <Input
                                id="image_url"
                                value={productForm.image_url}
                                onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                                placeholder="图片链接地址"
                              />
                            </div>

                            <div>
                              <Label htmlFor="description">服务描述</Label>
                              <Textarea
                                id="description"
                                value={productForm.description}
                                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                                rows={3}
                              />
                            </div>

                            <div>
                              <Label htmlFor="features">服务特点（用逗号分隔）</Label>
                              <Textarea
                                id="features"
                                value={productForm.features}
                                onChange={(e) => setProductForm({ ...productForm, features: e.target.value })}
                                placeholder="特点1, 特点2, 特点3"
                                rows={2}
                              />
                            </div>

                            <div className="flex items-center space-x-4">
                              <div className="flex items-center space-x-2">
                                <Switch
                                  id="is_popular"
                                  checked={productForm.is_popular}
                                  onCheckedChange={(checked) => setProductForm({ ...productForm, is_popular: checked })}
                                />
                                <Label htmlFor="is_popular">热门推荐</Label>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Switch
                                  id="is_active"
                                  checked={productForm.is_active}
                                  onCheckedChange={(checked) => setProductForm({ ...productForm, is_active: checked })}
                                />
                                <Label htmlFor="is_active">启用状态</Label>
                              </div>
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                              <Button type="button" variant="outline" onClick={() => setIsProductDialogOpen(false)}>
                                取消
                              </Button>
                              <Button type="submit">{editingProduct ? "更新" : "添加"}</Button>
                            </div>
                          </form>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Products Table */}
              <Card>
                <CardHeader>
                  <CardTitle>服务列表 ({filteredProducts.length})</CardTitle>
                </CardHeader>
                <CardContent>
                  {productLoading ? (
                    <div className="flex items-center justify-center py-12">
                      <RefreshCw className="h-6 w-6 animate-spin mr-2" />
                      <span>加载中...</span>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>服务信息</TableHead>
                            <TableHead>分类</TableHead>
                            <TableHead>价格</TableHead>
                            <TableHead>时长</TableHead>
                            <TableHead>评分</TableHead>
                            <TableHead>状态</TableHead>
                            <TableHead>创建时间</TableHead>
                            <TableHead>操作</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredProducts.map((product) => (
                            <TableRow key={product.id}>
                              <TableCell>
                                <div className="flex items-center gap-3">
                                  <img
                                    src={product.image_url || "/placeholder.svg?height=40&width=40"}
                                    alt={product.name}
                                    className="w-10 h-10 rounded object-cover"
                                  />
                                  <div>
                                    <div className="font-medium">{product.name}</div>
                                    <div className="text-sm text-muted-foreground line-clamp-1">
                                      {product.description}
                                    </div>
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <Badge variant="default">{product.category}</Badge>
                              </TableCell>
                              <TableCell>
                                <div>
                                  <div className="font-medium">¥{product.price}</div>
                                  {product.original_price && (
                                    <div className="text-sm text-muted-foreground line-through">
                                      ¥{product.original_price}
                                    </div>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell>
                                <span className="text-sm">{product.duration || "-"}</span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-1">
                                  <span className="text-sm font-medium">{product.rating}</span>
                                  <span className="text-sm text-muted-foreground">({product.reviews_count})</span>
                                </div>
                              </TableCell>
                              <TableCell>
                                <div className="flex flex-col gap-1">
                                  <Badge variant={product.is_active ? "default" : "secondary"}>
                                    {product.is_active ? "启用" : "禁用"}
                                  </Badge>
                                  {product.is_popular && (
                                    <Badge variant="outline" className="text-xs">
                                      热门
                                    </Badge>
                                  )}
                                </div>
                              </TableCell>
                              <TableCell className="text-sm text-muted-foreground">
                                {new Date(product.created_at).toLocaleDateString("zh-CN")}
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2">
                                  <Button variant="outline" size="sm" onClick={() => handleEditProduct(product)}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleDeleteProduct(product.id)}
                                    className="text-red-600 hover:text-red-700"
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>

                      {filteredProducts.length === 0 && (
                        <div className="text-center py-12">
                          <div className="text-muted-foreground">暂无服务数据</div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* Pet Shares Tab */}
            <TabsContent value="shares">
              {shareLoading ? (
                <div className="min-h-[50vh] flex items-center justify-center">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    <span>加载中...</span>
                  </div>
                </div>
              ) : (
                <div className="space-y-6">
                  {/* Stats Cards */}
                  <div className="grid md:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">待审核</p>
                            <p className="text-2xl font-bold text-orange-600">
                              {petShares.filter((s) => s.status === "pending").length}
                            </p>
                          </div>
                          <Clock className="h-8 w-8 text-orange-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">已通过</p>
                            <p className="text-2xl font-bold text-green-600">
                              {petShares.filter((s) => s.status === "approved").length}
                            </p>
                          </div>
                          <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">已拒绝</p>
                            <p className="text-2xl font-bold text-red-600">
                              {petShares.filter((s) => s.status === "rejected").length}
                            </p>
                          </div>
                          <XCircle className="h-8 w-8 text-red-600" />
                        </div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-muted-foreground">总分享数</p>
                            <p className="text-2xl font-bold">{petShares.length}</p>
                          </div>
                          <Heart className="h-8 w-8 text-primary" />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Filters */}
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="搜索宠物名字、主人或描述..."
                          value={shareSearchTerm}
                          onChange={(e) => setShareSearchTerm(e.target.value)}
                          className="pl-10"
                        />
                      </div>
                    </div>
                    <Select value={shareStatusFilter} onValueChange={setShareStatusFilter}>
                      <SelectTrigger className="w-full md:w-48">
                        <SelectValue placeholder="筛选状态" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">全部状态</SelectItem>
                        <SelectItem value="pending">待审核</SelectItem>
                        <SelectItem value="approved">已通过</SelectItem>
                        <SelectItem value="rejected">已拒绝</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Shares List */}
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredPetShares.map((share) => (
                      <Card key={share.id} className="overflow-hidden">
                        <div className="relative aspect-square">
                          <img
                            src={share.image_url || `/placeholder.svg?height=300&width=300&query=${share.pet_name} pet`}
                            alt={`${share.pet_name}的照片`}
                            className="w-full h-full object-cover"
                          />
                          <Badge
                            className={`absolute top-2 right-2 ${
                              share.status === "pending"
                                ? "bg-orange-500"
                                : share.status === "approved"
                                  ? "bg-green-500"
                                  : "bg-red-500"
                            }`}
                          >
                            {share.status === "pending" ? "待审核" : share.status === "approved" ? "已通过" : "已拒绝"}
                          </Badge>
                        </div>
                        <CardContent className="p-4">
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <h3 className="font-medium">{share.pet_name}</h3>
                              <span className="text-sm text-muted-foreground">
                                {new Date(share.created_at).toLocaleDateString("zh-CN")}
                              </span>
                            </div>
                            <p className="text-sm text-muted-foreground">主人：{share.owner_name}</p>
                            {share.service && (
                              <Badge variant="outline" className="text-xs">
                                {share.service}
                              </Badge>
                            )}
                            <p className="text-sm line-clamp-2">{share.description}</p>
                            <div className="flex items-center gap-4 text-sm text-muted-foreground">
                              <span className="flex items-center gap-1">
                                <Heart className="h-3 w-3" />
                                {share.likes_count}
                              </span>
                              <span className="flex items-center gap-1">
                                <MessageCircle className="h-3 w-3" />
                                {share.comments_count}
                              </span>
                            </div>
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedPetShare(share)}
                              className="flex-1"
                            >
                              <Eye className="h-3 w-3 mr-1" />
                              查看
                            </Button>
                            {share.status === "pending" && (
                              <>
                                <Button
                                  size="sm"
                                  onClick={() => handleReviewPetShare(share.id, "approved")}
                                  className="bg-green-600 hover:bg-green-700"
                                >
                                  <CheckCircle className="h-3 w-3" />
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  onClick={() => handleReviewPetShare(share.id, "rejected")}
                                >
                                  <XCircle className="h-3 w-3" />
                                </Button>
                              </>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>

                  {filteredPetShares.length === 0 && (
                    <div className="text-center py-16">
                      <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                      <h3 className="text-xl font-medium mb-2">暂无分享内容</h3>
                      <p className="text-muted-foreground">
                        {shareSearchTerm || shareStatusFilter !== "all"
                          ? "尝试调整搜索条件或筛选条件"
                          : "还没有用户分享宠物照片"}
                      </p>
                    </div>
                  )}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* Pet Share Detail Dialog */}
      <Dialog open={!!selectedPetShare} onOpenChange={() => setSelectedPetShare(null)}>
        <DialogContent className="max-w-2xl">
          {selectedPetShare && (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  分享详情
                  <Badge
                    className={
                      selectedPetShare.status === "pending"
                        ? "bg-orange-500"
                        : selectedPetShare.status === "approved"
                          ? "bg-green-500"
                          : "bg-red-500"
                    }
                  >
                    {selectedPetShare.status === "pending"
                      ? "待审核"
                      : selectedPetShare.status === "approved"
                        ? "已通过"
                        : "已拒绝"}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="aspect-video overflow-hidden rounded-lg">
                  <img
                    src={
                      selectedPetShare.image_url ||
                      `/placeholder.svg?height=400&width=600&query=${selectedPetShare.pet_name} pet`
                    }
                    alt={`${selectedPetShare.pet_name}的照片`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label>宠物姓名</Label>
                    <p className="font-medium">{selectedPetShare.pet_name}</p>
                  </div>
                  <div>
                    <Label>主人姓名</Label>
                    <p className="font-medium">{selectedPetShare.owner_name}</p>
                  </div>
                  {selectedPetShare.owner_contact && (
                    <div>
                      <Label>联系方式</Label>
                      <p className="font-medium">{selectedPetShare.owner_contact}</p>
                    </div>
                  )}
                  {selectedPetShare.service && (
                    <div>
                      <Label>服务项目</Label>
                      <p className="font-medium">{selectedPetShare.service}</p>
                    </div>
                  )}
                </div>
                <div>
                  <Label>描述</Label>
                  <p className="mt-1">{selectedPetShare.description}</p>
                </div>
                {selectedPetShare.tags.length > 0 && (
                  <div>
                    <Label>标签</Label>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {selectedPetShare.tags.map((tag, index) => (
                        <Badge key={index} variant="outline">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                <div className="grid md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <Label>提交时间</Label>
                    <p>{new Date(selectedPetShare.created_at).toLocaleString("zh-CN")}</p>
                  </div>
                  <div>
                    <Label>点赞数</Label>
                    <p>{selectedPetShare.likes_count}</p>
                  </div>
                  <div>
                    <Label>评论数</Label>
                    <p>{selectedPetShare.comments_count}</p>
                  </div>
                </div>
                {selectedPetShare.status === "pending" && (
                  <div className="flex gap-2 pt-4">
                    <Button
                      onClick={() => handleReviewPetShare(selectedPetShare.id, "approved")}
                      className="flex-1 bg-green-600 hover:bg-green-700"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      通过审核
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleReviewPetShare(selectedPetShare.id, "rejected")}
                      className="flex-1"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      拒绝审核
                    </Button>
                  </div>
                )}
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    onClick={() => deletePetShare(selectedPetShare.id)}
                    className="flex-1 text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    删除分享
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
