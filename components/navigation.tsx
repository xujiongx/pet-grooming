"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Heart, Calendar, Settings } from "lucide-react"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { ThemeToggle } from "@/components/theme-toggle"

export function Navigation() {
  const pathname = usePathname()

  const navItems = [
    { href: "/", label: "首页" },
    { href: "/products", label: "产品介绍" },
    { href: "/booking", label: "预约服务" },
    { href: "/gallery", label: "宠物分享" },
  ]

  return (
    <nav className="bg-card border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-xl font-bold text-foreground">PawSpa</span>
          </Link>

          <div className="hidden md:flex items-center gap-6">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-foreground hover:text-primary transition-colors",
                  pathname === item.href && "text-primary font-medium",
                )}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/booking">
              <Button variant="outline" size="sm">
                <Calendar className="h-4 w-4 mr-2" />
                立即预约
              </Button>
            </Link>
              <Link href="/admin">
              <Button variant="ghost" size="sm">
                <Settings className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </nav>
  )
}