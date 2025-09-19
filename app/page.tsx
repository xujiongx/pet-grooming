import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, Scissors, Sparkles, Calendar, ShoppingBag, Share2, Star, Users, Award } from "lucide-react"
import Link from "next/link"

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold text-foreground mb-6 text-balance">
              给您的爱宠最好的
              <span className="text-primary"> 美容护理</span>
            </h1>
            <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto text-pretty">
              专业的宠物美容师，温馨的服务环境，让您的毛孩子享受五星级的美容体验
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/booking">
                <Button size="lg" className="text-lg px-8">
                  <Calendar className="h-5 w-5 mr-2" />
                  立即预约
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="outline" size="lg" className="text-lg px-8 bg-transparent">
                  <ShoppingBag className="h-5 w-5 mr-2" />
                  查看产品
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Hero Image */}
        <div className="mt-16 max-w-5xl mx-auto">
          <div className="relative rounded-2xl overflow-hidden shadow-2xl">
            <img
              src="/happy-pets-being-groomed-in-a-bright--clean-pet-sp.jpg"
              alt="专业宠物美容服务"
              className="w-full h-[400px] md:h-[600px] object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">我们的专业服务</h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              从基础清洁到专业造型，为每一只宠物提供个性化的美容方案
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Sparkles className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>基础美容</CardTitle>
                <CardDescription>专业洗浴、吹干、指甲修剪、耳部清洁</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">使用天然无刺激的洗护产品，让您的宠物享受舒适的清洁体验</p>
                <p className="text-2xl font-bold text-primary">¥88起</p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Scissors className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>专业造型</CardTitle>
                <CardDescription>个性化造型设计、毛发修剪、造型打理</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">根据宠物品种和主人喜好，打造独特的个性造型</p>
                <p className="text-2xl font-bold text-primary">¥168起</p>
              </CardContent>
            </Card>

            <Card className="text-center hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                  <Heart className="h-8 w-8 text-primary" />
                </div>
                <CardTitle>SPA护理</CardTitle>
                <CardDescription>深层护理、皮肤保养、香薰SPA体验</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">奢华SPA体验，让您的宠物享受全方位的放松护理</p>
                <p className="text-2xl font-bold text-primary">¥288起</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground mb-4">开始您的美容之旅</h2>
            <p className="text-lg text-muted-foreground">三个简单步骤，让您的宠物享受专业服务</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <Link href="/products" className="group">
              <Card className="text-center hover:shadow-lg transition-all group-hover:scale-105">
                <CardHeader>
                  <div className="mx-auto w-20 h-20 bg-secondary/10 rounded-full flex items-center justify-center mb-4">
                    <ShoppingBag className="h-10 w-10 text-secondary" />
                  </div>
                  <CardTitle className="text-xl">浏览产品</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">查看我们的专业美容产品和服务套餐，选择最适合您宠物的方案</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/booking" className="group">
              <Card className="text-center hover:shadow-lg transition-all group-hover:scale-105">
                <CardHeader>
                  <div className="mx-auto w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
                    <Calendar className="h-10 w-10 text-primary" />
                  </div>
                  <CardTitle className="text-xl">预约服务</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">选择合适的时间和服务项目，在线预约您的宠物美容服务</p>
                </CardContent>
              </Card>
            </Link>

            <Link href="/gallery" className="group">
              <Card className="text-center hover:shadow-lg transition-all group-hover:scale-105">
                <CardHeader>
                  <div className="mx-auto w-20 h-20 bg-accent/10 rounded-full flex items-center justify-center mb-4">
                    <Share2 className="h-10 w-10 text-accent" />
                  </div>
                  <CardTitle className="text-xl">分享美照</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">上传您宠物的美容前后对比照，与其他宠物主人分享美好时刻</p>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-primary text-primary-foreground">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="flex items-center justify-center mb-4">
                <Users className="h-12 w-12" />
              </div>
              <div className="text-4xl font-bold mb-2">5000+</div>
              <div className="text-lg opacity-90">满意客户</div>
            </div>
            <div>
              <div className="flex items-center justify-center mb-4">
                <Star className="h-12 w-12" />
              </div>
              <div className="text-4xl font-bold mb-2">4.9</div>
              <div className="text-lg opacity-90">平均评分</div>
            </div>
            <div>
              <div className="flex items-center justify-center mb-4">
                <Award className="h-12 w-12" />
              </div>
              <div className="text-4xl font-bold mb-2">3</div>
              <div className="text-lg opacity-90">年专业经验</div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Heart className="h-6 w-6 text-primary" />
                <span className="text-lg font-bold">PawSpa</span>
              </div>
              <p className="text-muted-foreground">专业的宠物美容服务，让每一只宠物都能享受最好的护理</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">服务项目</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>基础美容</li>
                <li>专业造型</li>
                <li>SPA护理</li>
                <li>宠物摄影</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">联系我们</h3>
              <ul className="space-y-2 text-muted-foreground">
                <li>电话: 400-123-4567</li>
                <li>地址: 北京市朝阳区宠物街123号</li>
                <li>营业时间: 9:00-18:00</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">关注我们</h3>
              <p className="text-muted-foreground mb-4">获取最新优惠信息和宠物护理小贴士</p>
              <Button variant="outline" className="w-full bg-transparent">
                关注微信公众号
              </Button>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 PawSpa. 保留所有权利。</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
