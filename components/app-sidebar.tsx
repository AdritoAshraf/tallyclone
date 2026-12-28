"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  BookOpenIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CircleHelpIcon,
  GlobeIcon,
  HouseIcon,
  LibraryIcon,
  Loader2Icon,
  LogOutIcon,
  MapIcon,
  MenuIcon,
  MessageCircleIcon,
  MessageSquarePlusIcon,
  RocketIcon,
  SearchIcon,
  SettingsIcon,
  SparklesIcon,
  Trash2Icon,
  UsersIcon,
  ZapIcon,
} from "lucide-react"
import { toast } from "sonner"

import { signOutAction } from "@/app/actions/auth"
import { switchWorkspaceAction } from "@/app/actions/workspaces"
import { CommandSearch, TopBarSearch } from "@/components/command-menu"
import { TallyMark } from "@/components/tally-mark"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

export type SidebarSession = {
  userId: string
  name: string
  email: string
  initials: string
  workspaceId: string
  workspaces: { id: string; name: string; role: string }[]
}

const navItemClass =
  "flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-[15px] font-medium text-foreground/80 transition-colors hover:bg-foreground/5 hover:text-foreground [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:text-muted-foreground"

type NavItem = {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

const primaryNav: NavItem[] = [
  { href: "/", label: "Home", icon: HouseIcon, exact: true },
  { href: "/members", label: "Members", icon: UsersIcon },
  { href: "/domains", label: "Domains", icon: GlobeIcon },
  { href: "/settings", label: "Settings", icon: SettingsIcon },
]

const productNav: NavItem[] = [
  { href: "/templates", label: "Templates", icon: LibraryIcon },
  { href: "/whats-new", label: "What's new", icon: SparklesIcon },
  { href: "/roadmap", label: "Roadmap", icon: MapIcon },
  { href: "/feature-requests", label: "Feature requests", icon: MessageSquarePlusIcon },
  { href: "/trash", label: "Trash", icon: Trash2Icon },
]

const helpNav: NavItem[] = [
  { href: "/help/get-started", label: "Get started", icon: RocketIcon },
  { href: "/help/how-to-guides", label: "How-to guides", icon: BookOpenIcon },
  { href: "/help", label: "Help center", icon: CircleHelpIcon, exact: true },
  { href: "/help/contact", label: "Contact support", icon: MessageCircleIcon },
]

function isActive(item: NavItem, pathname: string) {
  if (item.href === "/") return item.exact ? pathname === "/" : false
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

function SidebarContent({
  session,
  onNavigate,
}: {
  session: SidebarSession
  onNavigate?: () => void
}) {
  const pathname = usePathname()
  const router = useRouter()
  const [switching, setSwitching] = React.useState<string | null>(null)

  function switchWorkspace(id: string) {
    if (id === session.workspaceId) {
      onNavigate?.()
      router.push("/")
      return
    }
    setSwitching(id)
    void (async () => {
      const result = await switchWorkspaceAction({ workspaceId: id })
      setSwitching(null)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      onNavigate?.()
      router.push("/")
      router.refresh()
    })()
  }

  return (
    <div className="flex h-full min-h-0 flex-col px-3 py-3">
      <AccountMenu session={session} onNavigate={onNavigate} />

      <nav className="mt-4 flex flex-col gap-0.5">
        <SidebarLink item={primaryNav[0]} pathname={pathname} onNavigate={onNavigate} />
        <CommandSearch
          trigger={
            <button type="button" className={navItemClass}>
              <SearchIcon />
              Search
            </button>
          }
        />
        {primaryNav.slice(1).map((item) => (
          <SidebarLink key={item.label} item={item} pathname={pathname} onNavigate={onNavigate} />
        ))}
        <Link
          href="/pro"
          onClick={onNavigate}
          className={cn(
            navItemClass,
            "text-pro hover:text-pro",
            isActive({ href: "/pro", label: "Discover Pro", icon: ZapIcon }, pathname) && "bg-foreground/5"
          )}
        >
          <ZapIcon className="text-pro!" />
          Discover Pro
        </Link>
      </nav>

      <SidebarSection title="Workspaces">
        {session.workspaces.map((ws) => {
          const active = ws.id === session.workspaceId
          return (
            <button
              key={ws.id}
              type="button"
              onClick={() => switchWorkspace(ws.id)}
              className={cn(
                navItemClass,
                active && "bg-foreground/5 text-foreground",
                "truncate"
              )}
              aria-current={active ? "true" : undefined}
            >
              {switching === ws.id ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <ChevronRightIcon />
              )}
              <span className="truncate">{ws.name}</span>
            </button>
          )
        })}
      </SidebarSection>

      <SidebarSection title="Product">
        {productNav.map((item) => (
          <SidebarLink key={item.label} item={item} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </SidebarSection>

      <SidebarSection title="Help">
        {helpNav.map((item) => (
          <SidebarLink key={item.label} item={item} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </SidebarSection>
    </div>
  )
}

export function AppSidebar({ session }: { session: SidebarSession }) {
  return (
    <aside className="sticky top-0 hidden h-screen w-[272px] shrink-0 overflow-y-auto border-r bg-sidebar lg:block">
      <SidebarContent session={session} />
    </aside>
  )
}

export function MobileNav({ session }: { session: SidebarSession }) {
  const [open, setOpen] = React.useState(false)

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between gap-2 border-b bg-background/95 px-3 py-2 backdrop-blur lg:hidden">
      <div className="flex items-center gap-1">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger
            render={
              <Button variant="ghost" size="icon-lg" aria-label="Open navigation" />
            }
          >
            <MenuIcon />
          </SheetTrigger>
          <SheetContent
            side="left"
            className="w-[288px] gap-0 overflow-y-auto border-r bg-sidebar p-0 sm:max-w-[288px]"
          >
            <SheetTitle className="sr-only">Navigation</SheetTitle>
            <SheetDescription className="sr-only">
              Workspace navigation
            </SheetDescription>
            <div className="pt-4">
              <SidebarContent session={session} onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
        <Link href="/" aria-label="Home">
          <TallyMark />
        </Link>
      </div>
      <TopBarSearch />
    </header>
  )
}

function SidebarSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="mt-5 flex flex-col gap-0.5">
      <p className="px-2 pb-1.5 text-xs font-medium text-muted-foreground">
        {title}
      </p>
      {children}
    </div>
  )
}

function SidebarLink({
  item,
  pathname,
  onNavigate,
}: {
  item: NavItem
  pathname: string
  onNavigate?: () => void
}) {
  const Icon = item.icon
  const active = isActive(item, pathname)
  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      className={cn(navItemClass, active && "bg-foreground/5 text-foreground")}
    >
      <Icon />
      {item.label}
    </Link>
  )
}

function AccountMenu({
  session,
  onNavigate,
}: {
  session: SidebarSession
  onNavigate?: () => void
}) {
  const router = useRouter()
  const [signingOut, setSigningOut] = React.useState(false)

  async function handleSignOut() {
    setSigningOut(true)
    const result = await signOutAction()
    setSigningOut(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    onNavigate?.()
    toast.success("Logged out")
    router.replace("/login")
    router.refresh()
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-foreground/5"
          />
        }
      >
        <Avatar className="size-7">
          <AvatarFallback className="bg-avatar-bg text-sm font-medium text-avatar-foreground">
            {session.initials}
          </AvatarFallback>
        </Avatar>
        <span className="flex-1 truncate text-[15px] font-medium">{session.name}</span>
        <ChevronDownIcon className="size-4 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="truncate">{session.email}</DropdownMenuLabel>
          <DropdownMenuItem render={<Link href="/settings" />} onClick={onNavigate}>
            Account settings
          </DropdownMenuItem>
          <DropdownMenuItem render={<Link href="/pro" />} onClick={onNavigate}>
            Upgrade to Pro
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem
            disabled={signingOut}
            onClick={(event) => {
              event.preventDefault()
              void handleSignOut()
            }}
          >
            <LogOutIcon />
            {signingOut ? "Logging out..." : "Log out"}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
