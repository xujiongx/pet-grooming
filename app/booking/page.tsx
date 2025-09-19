"use client"

import { useState } from "react"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Calendar } from "@/components/ui/calendar"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { CalendarIcon, Clock, Phone, Mail, MapPin, Check } from "lucide-react"
import { cn } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

const services = [
  { id: 1, name: "基础美容套餐", price: 88, duration: 60, description: "洗浴、吹干、指甲修剪、耳部清洁" },
  { id: 2, name: "精致造型套餐", price: 168, duration: 90, description: "个性化造型设计 + 基础美容", popular: true },
  { id: 3, name: "奢华SPA体验", price: 288, duration: 120, description: "深层清洁、皮肤护理、香薰放松" },
  { id: 4, name: "宠物摄影套餐", price: 198, duration: 45, description: "专业摄影 + 基础美容" },
  { id: 5, name: "节日主题造型", price: 228, duration: 100, description: "节日主题特色造型设计" },
  { id: 6, name: "健康护理套餐", price: 158, duration: 75, description: "健康检查 + 预防护理" },
]

const timeSlots = [
  "09:00",
  "09:30",
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
]

const petTypes = ["小型犬 (5kg以下)", "中型犬 (5-25kg)", "大型犬 (25kg以上)", "短毛猫", "长毛猫", "其他宠物"]

export default function BookingPage() {
  const [selectedDate, setSelectedDate] = useState<Date>()
  const [selectedService, setSelectedService] = useState<number>()
  const [selectedTime, setSelectedTime] = useState<string>()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState({
    petName: "",
    petType: "",
    ownerName: "",
    phone: "",
    email: "",
    address: "",
    notes: "",
  })

  const selectedServiceData = services.find((s) => s.id === selectedService)
  const totalSteps = 4

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    const supabase = createClient()

    const bookingData = {
      pet_name: formData.petName,
      pet_type: formData.petType,
      owner_name: formData.ownerName,
      phone: formData.phone,
      email: formData.email || null,
      service: selectedServiceData?.name || "",
      preferred_date: selectedDate?.toISOString().split("T")[0] || "",
      preferred_time: selectedTime || "",
      special_requests: formData.notes || null,
      status: "pending",
    }

    try {
      const { data, error } = await supabase.from("bookings").insert([bookingData]).select()

      if (error) {
        console.error("Error creating booking:", error)
        alert("预约提交失败，请稍后重试。")
        return
      }

      alert("预约提交成功！我们会尽快联系您确认预约详情。")

      // Reset form
      setCurrentStep(1)
      setSelectedService(undefined)
      setSelectedDate(undefined)
      setSelectedTime(undefined)
      setFormData({
        petName: "",
        petType: "",
        ownerName: "",
        phone: "",
        email: "",
        address: "",
        notes: "",
      })
    } catch (error) {
      console.error("Unexpected error:", error)
      alert("预约提交失败，请稍后重试。")
    }
  }

  const isStepComplete = (step: number) => {
    switch (step) {
      case 1:
        return selectedService !== undefined
      case 2:
        return selectedDate !== undefined && selectedTime !== undefined
      case 3:
        return formData.petName && formData.petType && formData.ownerName && formData.phone
      case 4:
        return true
      default:
        return false
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Header */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-muted/30">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-4">预约美容服务</h1>
          <p className="text-xl text-muted-foreground">简单几步，为您的爱宠预约专业的美容服务</p>
        </div>
      </section>

      {/* Progress Steps */}
      <section className="py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium",
                    currentStep >= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
                  )}
                >
                  {isStepComplete(step) && currentStep > step ? <Check className="h-5 w-5" /> : step}
                </div>
                {step < 4 && <div className={cn("w-16 h-1 mx-2", currentStep > step ? "bg-primary" : "bg-muted")} />}
              </div>
            ))}
          </div>

          <div className="text-center mb-8">
            <div className="text-sm text-muted-foreground mb-2">
              步骤 {currentStep} / {totalSteps}
            </div>
            <div className="text-lg font-medium">
              {currentStep === 1 && "选择服务项目"}
              {currentStep === 2 && "选择日期时间"}
              {currentStep === 3 && "填写信息"}
              {currentStep === 4 && "确认预约"}
            </div>
          </div>
        </div>
      </section>

      {/* Booking Form */}
      <section className="pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardContent className="p-6">
                  {/* Step 1: Service Selection */}
                  {currentStep === 1 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-6">选择服务项目</h3>
                      <div className="grid gap-4">
                        {services.map((service) => (
                          <div
                            key={service.id}
                            className={cn(
                              "p-4 border rounded-lg cursor-pointer transition-all hover:shadow-md",
                              selectedService === service.id
                                ? "border-primary bg-primary/5"
                                : "border-border hover:border-primary/50",
                            )}
                            onClick={() => setSelectedService(service.id)}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-2">
                                  <h4 className="font-medium">{service.name}</h4>
                                  {service.popular && (
                                    <Badge variant="secondary" className="text-xs">
                                      热门
                                    </Badge>
                                  )}
                                </div>
                                <p className="text-sm text-muted-foreground mb-2">{service.description}</p>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-4 w-4" />
                                    {service.duration}分钟
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="text-xl font-bold text-primary">¥{service.price}</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Step 2: Date & Time Selection */}
                  {currentStep === 2 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-6">选择日期和时间</h3>
                      <div className="grid md:grid-cols-2 gap-6">
                        <div>
                          <Label className="text-base font-medium mb-3 block">选择日期</Label>
                          <Calendar
                            mode="single"
                            selected={selectedDate}
                            onSelect={setSelectedDate}
                            disabled={(date) => date < new Date() || date.getDay() === 0}
                            className="rounded-md border"
                          />
                        </div>
                        <div>
                          <Label className="text-base font-medium mb-3 block">选择时间</Label>
                          <div className="grid grid-cols-3 gap-2">
                            {timeSlots.map((time) => (
                              <Button
                                key={time}
                                variant={selectedTime === time ? "default" : "outline"}
                                size="sm"
                                onClick={() => setSelectedTime(time)}
                                className="text-sm"
                              >
                                {time}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 3: Information Form */}
                  {currentStep === 3 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-6">填写预约信息</h3>
                      <div className="grid gap-6">
                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="petName">宠物姓名 *</Label>
                            <Input
                              id="petName"
                              value={formData.petName}
                              onChange={(e) => setFormData({ ...formData, petName: e.target.value })}
                              placeholder="请输入宠物姓名"
                            />
                          </div>
                          <div>
                            <Label htmlFor="petType">宠物类型 *</Label>
                            <Select
                              value={formData.petType}
                              onValueChange={(value) => setFormData({ ...formData, petType: value })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="请选择宠物类型" />
                              </SelectTrigger>
                              <SelectContent>
                                {petTypes.map((type) => (
                                  <SelectItem key={type} value={type}>
                                    {type}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>

                        <div className="grid md:grid-cols-2 gap-4">
                          <div>
                            <Label htmlFor="ownerName">主人姓名 *</Label>
                            <Input
                              id="ownerName"
                              value={formData.ownerName}
                              onChange={(e) => setFormData({ ...formData, ownerName: e.target.value })}
                              placeholder="请输入您的姓名"
                            />
                          </div>
                          <div>
                            <Label htmlFor="phone">联系电话 *</Label>
                            <Input
                              id="phone"
                              value={formData.phone}
                              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                              placeholder="请输入联系电话"
                            />
                          </div>
                        </div>

                        <div>
                          <Label htmlFor="email">邮箱地址</Label>
                          <Input
                            id="email"
                            type="email"
                            value={formData.email}
                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            placeholder="请输入邮箱地址（可选）"
                          />
                        </div>

                        <div>
                          <Label htmlFor="address">地址</Label>
                          <Input
                            id="address"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            placeholder="请输入地址（可选）"
                          />
                        </div>

                        <div>
                          <Label htmlFor="notes">特殊需求</Label>
                          <Textarea
                            id="notes"
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            placeholder="请描述宠物的特殊需求或注意事项（可选）"
                            rows={3}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Step 4: Confirmation */}
                  {currentStep === 4 && (
                    <div>
                      <h3 className="text-xl font-semibold mb-6">确认预约信息</h3>
                      <div className="space-y-4">
                        <div className="p-4 bg-muted/50 rounded-lg">
                          <h4 className="font-medium mb-2">服务信息</h4>
                          <div className="text-sm space-y-1">
                            <div>服务项目：{selectedServiceData?.name}</div>
                            <div>服务时长：{selectedServiceData?.duration}分钟</div>
                            <div>服务价格：¥{selectedServiceData?.price}</div>
                          </div>
                        </div>

                        <div className="p-4 bg-muted/50 rounded-lg">
                          <h4 className="font-medium mb-2">预约时间</h4>
                          <div className="text-sm space-y-1">
                            <div>日期：{selectedDate?.toLocaleDateString("zh-CN")}</div>
                            <div>时间：{selectedTime}</div>
                          </div>
                        </div>

                        <div className="p-4 bg-muted/50 rounded-lg">
                          <h4 className="font-medium mb-2">宠物信息</h4>
                          <div className="text-sm space-y-1">
                            <div>宠物姓名：{formData.petName}</div>
                            <div>宠物类型：{formData.petType}</div>
                            <div>主人姓名：{formData.ownerName}</div>
                            <div>联系电话：{formData.phone}</div>
                            {formData.email && <div>邮箱：{formData.email}</div>}
                            {formData.address && <div>地址：{formData.address}</div>}
                            {formData.notes && <div>特殊需求：{formData.notes}</div>}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Navigation Buttons */}
                  <div className="flex justify-between mt-8">
                    <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 1}>
                      上一步
                    </Button>

                    {currentStep < totalSteps ? (
                      <Button onClick={handleNext} disabled={!isStepComplete(currentStep)}>
                        下一步
                      </Button>
                    ) : (
                      <Button onClick={handleSubmit}>确认预约</Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <Card className="sticky top-8">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CalendarIcon className="h-5 w-5" />
                    预约摘要
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedServiceData && (
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">服务项目</h4>
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <div className="font-medium">{selectedServiceData.name}</div>
                          <div className="text-sm text-muted-foreground mt-1">
                            {selectedServiceData.duration}分钟 • ¥{selectedServiceData.price}
                          </div>
                        </div>
                      </div>
                    )}

                    {selectedDate && selectedTime && (
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">预约时间</h4>
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <div className="font-medium">{selectedDate.toLocaleDateString("zh-CN")}</div>
                          <div className="text-sm text-muted-foreground mt-1">{selectedTime}</div>
                        </div>
                      </div>
                    )}

                    {formData.petName && (
                      <div>
                        <h4 className="font-medium text-sm text-muted-foreground mb-2">宠物信息</h4>
                        <div className="p-3 bg-muted/50 rounded-lg">
                          <div className="font-medium">{formData.petName}</div>
                          <div className="text-sm text-muted-foreground mt-1">{formData.petType}</div>
                        </div>
                      </div>
                    )}

                    <Separator />

                    <div className="flex justify-between items-center font-medium">
                      <span>总计</span>
                      <span className="text-lg text-primary">¥{selectedServiceData?.price || 0}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Contact Info */}
              <Card className="mt-6">
                <CardHeader>
                  <CardTitle className="text-lg">需要帮助？</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <span>400-123-4567</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <span>service@pawspa.com</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>北京市朝阳区宠物街123号</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
