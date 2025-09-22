"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Heart, MessageCircle, Share2, Upload, Camera, Search, Plus, Clock } from "lucide-react"
import { createBrowserClient } from "@supabase/ssr"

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
}

const categories = ["全部", "基础美容", "专业造型", "SPA护理", "宠物摄影", "节日主题", "健康护理"]

export default function GalleryPage() {
  const [selectedCategory, setSelectedCategory] = useState("全部")
  const [searchQuery, setSearchQuery] = useState("")
  const [isUploadOpen, setIsUploadOpen] = useState(false)
  const [likedPosts, setLikedPosts] = useState<number[]>([])
  const [petShares, setPetShares] = useState<PetShare[]>([])
  const [loading, setLoading] = useState(true)
  const [uploadForm, setUploadForm] = useState({
    petName: "",
    ownerName: "",
    ownerContact: "",
    description: "",
    service: "",
    tags: "",
    imageUrl: "",
  })

  const supabase = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  )

  const fetchPetShares = async () => {
    try {
      const { data, error } = await supabase
        .from("pet_shares")
        .select("*")
        .eq("status", "approved")
        .order("created_at", { ascending: false })

      if (error) {
        console.error("Error fetching pet shares:", error)
        return
      }

      setPetShares(data || [])
    } catch (error) {
      console.error("Error:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPetShares()
  }, [])

  const handleLike = (postId: number) => {
    setLikedPosts((prev) => (prev.includes(postId) ? prev.filter((id) => id !== postId) : [...prev, postId]))
  }

  const handleUpload = async () => {
    if (!uploadForm.petName || !uploadForm.description || !uploadForm.ownerName || !uploadForm.imageUrl) {
      alert("请填写必要信息")
      return
    }

    // 验证图片链接格式
    try {
      new URL(uploadForm.imageUrl);
    } catch {
      alert("请输入有效的图片链接");
      return;
    }

    try {
      const tagsArray = uploadForm.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag)

      const { error } = await supabase.from("pet_shares").insert([
        {
          pet_name: uploadForm.petName,
          owner_name: uploadForm.ownerName,
          owner_contact: uploadForm.ownerContact,
          image_url: uploadForm.imageUrl,
          description: uploadForm.description,
          service: uploadForm.service,
          tags: tagsArray,
          status: "pending",
        },
      ])

      if (error) {
        console.error("Error uploading pet share:", error)
        alert("上传失败，请重试")
        return
      }

      setIsUploadOpen(false)
      setUploadForm({ 
        petName: "", 
        ownerName: "", 
        ownerContact: "", 
        description: "", 
        service: "", 
        tags: "",
        imageUrl: ""
      })
      alert("照片分享已提交！管理员审核通过后将会展示")
      // 重新获取数据以显示新提交的内容
      fetchPetShares()
    } catch (error) {
      console.error("Error:", error)
      alert("上传失败，请重试")
    }
  }

  const filteredPosts = petShares.filter((post) => {
    const matchesCategory = selectedCategory === "全部" || (post.service && post.service.includes(selectedCategory))
    const matchesSearch =
      post.pet_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesCategory && matchesSearch
  })

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "刚刚"
    if (diffInHours < 24) return `${diffInHours}小时前`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}天前`
    return date.toLocaleDateString("zh-CN")
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">加载中...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">宠物分享</h1>
          <p className="text-xl text-muted-foreground mb-8">分享您宠物的美丽瞬间，与其他宠物主人交流美容心得</p>

          <Dialog open={isUploadOpen} onOpenChange={setIsUploadOpen}>
            <DialogTrigger asChild>
              <Button size="lg" className="text-lg px-8">
                <Plus className="h-5 w-5 mr-2" />
                分享照片
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>分享您的宠物照片</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                  <div className="flex items-center gap-2 text-yellow-800">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm font-medium">审核提醒</span>
                  </div>
                  <p className="text-sm text-yellow-700 mt-1">您的分享将在管理员审核通过后展示给其他用户</p>
                </div>

                <div>
                  <Label htmlFor="image-url">照片链接 *</Label>
                  <Input
                    id="image-url"
                    value={uploadForm.imageUrl}
                    onChange={(e) => setUploadForm({ ...uploadForm, imageUrl: e.target.value })}
                    placeholder="请输入照片的网络链接"
                    required
                  />
                  <p className="text-sm text-muted-foreground mt-1">请确保链接可访问，建议使用图床服务上传照片后获取链接</p>
                </div>

                <div>
                  <Label htmlFor="owner-name">您的姓名 *</Label>
                  <Input
                    id="owner-name"
                    value={uploadForm.ownerName}
                    onChange={(e) => setUploadForm({ ...uploadForm, ownerName: e.target.value })}
                    placeholder="请输入您的姓名"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="owner-contact">联系方式</Label>
                  <Input
                    id="owner-contact"
                    value={uploadForm.ownerContact}
                    onChange={(e) => setUploadForm({ ...uploadForm, ownerContact: e.target.value })}
                    placeholder="手机号或微信（可选）"
                  />
                </div>

                <div>
                  <Label htmlFor="pet-name">宠物姓名 *</Label>
                  <Input
                    id="pet-name"
                    value={uploadForm.petName}
                    onChange={(e) => setUploadForm({ ...uploadForm, petName: e.target.value })}
                    placeholder="请输入宠物姓名"
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="service">服务项目</Label>
                  <Input
                    id="service"
                    value={uploadForm.service}
                    onChange={(e) => setUploadForm({ ...uploadForm, service: e.target.value })}
                    placeholder="例如：精致造型套餐"
                  />
                </div>

                <div>
                  <Label htmlFor="description">照片描述 *</Label>
                  <Textarea
                    id="description"
                    value={uploadForm.description}
                    onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                    placeholder="分享您的美容体验..."
                    rows={3}
                    required
                  />
                </div>

                <div>
                  <Label htmlFor="tags">标签</Label>
                  <Input
                    id="tags"
                    value={uploadForm.tags}
                    onChange={(e) => setUploadForm({ ...uploadForm, tags: e.target.value })}
                    placeholder="用逗号分隔，例如：SPA护理,小型犬"
                  />
                </div>

                <Button onClick={handleUpload} className="w-full">
                  <Upload className="h-4 w-4 mr-2" />
                  提交审核
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </section>

      {/* Filters and Search */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between mb-8">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                >
                  {category}
                </Button>
              ))}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索宠物名字或标签..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <Card key={post.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                {/* Post Header */}
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src="/pet-owner-avatar.png" />
                      <AvatarFallback>{post.owner_name[0]}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="font-medium">{post.owner_name}</div>
                      <div className="text-sm text-muted-foreground">{formatTimeAgo(post.created_at)}</div>
                    </div>
                    {post.service && (
                      <Badge variant="secondary" className="text-xs">
                        {post.service}
                      </Badge>
                    )}
                  </div>
                </CardHeader>

                {/* Post Image */}
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={
                      post.image_url ||
                      `/placeholder.svg?height=400&width=400&query=${post.pet_name} pet after grooming`
                    }
                    alt={`${post.pet_name}的照片`}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>

                {/* Post Content */}
                <CardContent className="p-4">
                  <div className="mb-3">
                    <h3 className="font-medium mb-1">{post.pet_name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{post.description}</p>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 mb-4">
                    {post.tags.map((tag, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        #{tag}
                      </Badge>
                    ))}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLike(post.id)}
                        className={likedPosts.includes(post.id) ? "text-red-500" : ""}
                      >
                        <Heart className={`h-4 w-4 mr-1 ${likedPosts.includes(post.id) ? "fill-current" : ""}`} />
                        {post.likes_count + (likedPosts.includes(post.id) ? 1 : 0)}
                      </Button>
                      <Button variant="ghost" size="sm">
                        <MessageCircle className="h-4 w-4 mr-1" />
                        {post.comments_count}
                      </Button>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Share2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredPosts.length === 0 && (
            <div className="text-center py-16">
              <Camera className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
              <h3 className="text-xl font-medium mb-2">暂无相关内容</h3>
              <p className="text-muted-foreground mb-6">
                {searchQuery || selectedCategory !== "全部"
                  ? "尝试调整搜索条件或分类筛选"
                  : "成为第一个分享宠物照片的用户吧！"}
              </p>
              <Button onClick={() => setIsUploadOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                分享照片
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* Community Stats */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">社区数据</h2>
            <p className="text-lg text-muted-foreground">看看我们温馨的宠物社区</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-4xl font-bold text-primary mb-2">{petShares.length}</div>
              <div className="text-muted-foreground">分享照片</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {new Set(petShares.map((p) => p.owner_name)).size}
              </div>
              <div className="text-muted-foreground">活跃用户</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {petShares.reduce((sum, p) => sum + p.likes_count, 0)}
              </div>
              <div className="text-muted-foreground">点赞数</div>
            </div>
            <div>
              <div className="text-4xl font-bold text-primary mb-2">
                {petShares.reduce((sum, p) => sum + p.comments_count, 0)}
              </div>
              <div className="text-muted-foreground">评论数</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
