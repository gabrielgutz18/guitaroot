import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar"
import { AppSidebar } from "@/components/app-sidebar"
import type { Page } from "@/lib/pages"

type Props = {
  page: Page
  onSelect: (page: Page) => void
  children: React.ReactNode
}

export default function Layout({ page, onSelect, children }: Props) {
  return (
    <SidebarProvider>
      <AppSidebar page={page} onSelect={onSelect} />
      <main className="min-w-0 flex-1 p-4">
        <SidebarTrigger />
        <div className="mx-auto max-w-4xl py-4">{children}</div>
      </main>
    </SidebarProvider>
  )
}
