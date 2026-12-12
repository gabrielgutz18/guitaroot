import { useState } from "react"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { BookOpen, ChevronRight, Guitar, Hand, Home, ListMusic, Mic, Music, Play, SlidersHorizontal, Zap, type LucideIcon } from "lucide-react"
import type { Page } from "@/lib/pages"

type Item = {
  title: string
  icon: LucideIcon
  page?: Page
  subItems?: { title: string; page: Page }[]
}

const items: Item[] = [
  { title: "Home", icon: Home, page: "home" },
  { title: "Tuner", icon: Mic, page: "tuner" },
  { title: "Pedal Tones", icon: SlidersHorizontal, page: "pedal" },
  {
    title: "Chords",
    icon: Guitar,
    subItems: [
      { title: "Basic", page: "chords-basic" },
      { title: "Barre", page: "chords-barre" },
      { title: "Library", page: "chords-library" },
    ],
  },
  {
    title: "Pentatonic Scales",
    icon: Music,
    subItems: [
      { title: "Minor", page: "scale-minor" },
      { title: "Major", page: "scale-major" },
    ],
  },
  { title: "Songs", icon: ListMusic, page: "songs" },
  { title: "Play Along", icon: Play, page: "play-along" },
  { title: "Finger Exercises", icon: Hand, page: "finger-exercises" },
  {
    title: "Lessons",
    icon: BookOpen,
    subItems: [
      { title: "Daily routine", page: "routine" },
      { title: "Reading tabs", page: "lesson-reading" },
    ],
  },
  {
    title: "Techniques",
    icon: Zap,
    page: "techniques",
    subItems: [
      { title: "Vibrato", page: "techniques-vibrato" },
      { title: "Bending", page: "techniques-bending" },
      { title: "Tapping", page: "techniques-tapping" },
      { title: "Hammer-on", page: "techniques-hammer-on" },
      { title: "Pull-off", page: "techniques-pull-off" },
      { title: "Slides", page: "techniques-slides" },
    ],
  },
]

type Props = {
  page: Page
  onSelect: (page: Page) => void
}

export function AppSidebar({ page, onSelect }: Props) {
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const { setOpenMobile } = useSidebar()

  function select(next: Page) {
    onSelect(next)
    setOpenMobile(false)
  }

  return (
    <Sidebar>
      <SidebarHeader>
        <h1 className="px-2 py-1 text-lg font-light tracking-widest uppercase">
          Guitaroot
        </h1>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="font-normal tracking-wider uppercase">
            Menu
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                // a category stays open while one of its pages is showing
                const current =
                  item.page === page || !!item.subItems?.some((s) => s.page === page)
                const expanded = open[item.title] ?? current
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      className="font-light tracking-wide"
                      isActive={item.page === page}
                      aria-expanded={item.subItems ? expanded : undefined}
                      onClick={() => {
                        if (item.subItems) {
                          // from elsewhere, a category with its own page opens; otherwise it toggles
                          const next = item.page && item.page !== page ? true : !expanded
                          setOpen((o) => ({ ...o, [item.title]: next }))
                        }
                        if (item.page) select(item.page)
                      }}
                    >
                      <item.icon strokeWidth={1.5} />
                      <span>{item.title}</span>
                      {item.subItems && (
                        <ChevronRight
                          strokeWidth={1.5}
                          className={`ml-auto transition-transform ${expanded ? "rotate-90" : ""}`}
                        />
                      )}
                    </SidebarMenuButton>
                    {item.subItems && expanded && (
                      <SidebarMenuSub>
                        {item.subItems.map((sub) => (
                          <SidebarMenuSubItem key={sub.page}>
                            <SidebarMenuSubButton
                              className="w-full font-light tracking-wide"
                              isActive={sub.page === page}
                              render={<button type="button" />}
                              onClick={() => select(sub.page)}
                            >
                              <span>{sub.title}</span>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    )}
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
