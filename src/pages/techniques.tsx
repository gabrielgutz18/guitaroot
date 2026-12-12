import { Metronome } from "@/components/metronome"
import { Button } from "@/components/ui/button"
import type { Page } from "@/lib/pages"
import { TECHNIQUES, type TechniqueId } from "@/lib/techniques"

type Props = {
  // which lesson to show; leave out for the list of all techniques
  id?: TechniqueId
  onSelect: (page: Page) => void
}

export function TechniquesPage({ id, onSelect }: Props) {
  const technique = TECHNIQUES.find((t) => t.id === id)

  if (!technique) {
    return (
      <div className="space-y-6">
        <header>
          <h2 className="text-2xl font-light">Techniques</h2>
          <p className="text-muted-foreground">Pick one and practice it slowly until every note is clean.</p>
        </header>
        <ul className="grid gap-3 sm:grid-cols-2">
          {TECHNIQUES.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => onSelect(`techniques-${t.id}`)}
                className="h-full w-full rounded-lg border p-4 text-left hover:bg-muted">
                <span className="block text-lg">{t.name}</span>
                <span className="text-sm text-muted-foreground">{t.summary}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-2xl font-light">{technique.name}</h2>
        <p className="text-muted-foreground">{technique.summary}</p>
      </header>
      <ol className="list-decimal space-y-2 pl-5">
        {technique.steps.map((step) => <li key={step}>{step}</li>)}
      </ol>
      <figure className="space-y-2">
        <pre className="overflow-x-auto rounded-lg border p-4 text-lg">{technique.tab}</pre>
        <figcaption className="text-sm text-muted-foreground">{technique.tabKey}</figcaption>
      </figure>
      <Metronome />
      <Button variant="outline" onClick={() => onSelect("techniques")}>All techniques</Button>
    </div>
  )
}
