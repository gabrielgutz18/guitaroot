import { Button } from "@/components/ui/button"
import type { Page } from "@/lib/pages"

const SYMBOLS = [
  ["0", "Play the string open (no finger)"],
  ["3", "Press the 3rd fret"],
  ["x", "Mute the string"],
  ["h", "Hammer-on"],
  ["p", "Pull-off"],
  ["b", "Bend"],
  ["/", "Slide up"],
  ["\\", "Slide down"],
  ["~", "Vibrato"],
]

function Tab({ children }: { children: string }) {
  return <pre className="overflow-x-auto rounded-lg border p-4 leading-6">{children}</pre>
}

export function ReadingPage({ onSelect }: { onSelect: (page: Page) => void }) {
  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-2xl font-light">How to read frets, tabs and vibrato</h2>
        <p className="text-muted-foreground">Four short steps. Have your guitar in your hands.</p>
      </header>

      <section className="space-y-3">
        <h3 className="text-lg">1. Frets</h3>
        <p>
          Frets are the metal strips across the neck. They're counted from the headstock: the first space is
          fret 1. To play fret 3, press the string just behind the third metal strip, not on top of it.
        </p>
        <Tab>{`headstock ║ 1 | 2 | 3 | 4 | 5 |  → body
          ║   |   | ● |   |   |
                    press here for fret 3`}</Tab>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg">2. The six lines of a tab</h3>
        <p>
          Each line is a string. The <strong>top line is the thinnest string</strong> (high e), and the bottom
          line is the thickest (low E), so it looks upside down compared with how you hold the guitar.
        </p>
        <Tab>{`e|-----------------|  thinnest
B|-----------------|
G|-----------------|
D|-----------------|
A|-----------------|
E|-----------------|  thickest`}</Tab>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg">3. Numbers</h3>
        <p>
          A number tells you which fret to press on that string. Read left to right. Numbers stacked on top of
          each other are played together, as a chord.
        </p>
        <Tab>{`   one note at a time     all together (C chord)
e|--0--1--3-----------|--0--|
B|--------------------|--1--|
G|--------------------|--0--|
D|--------------------|--2--|
A|--------------------|--3--|
E|--------------------|--x--|`}</Tab>
        <table className="w-full max-w-md text-left">
          <thead>
            <tr className="border-b"><th className="py-1 font-medium">Symbol</th><th className="font-medium">Meaning</th></tr>
          </thead>
          <tbody>
            {SYMBOLS.map(([symbol, meaning]) => (
              <tr key={symbol} className="border-b">
                <td className="py-1 font-mono">{symbol}</td>
                <td>{meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg">4. Vibrato</h3>
        <p>
          A <code>~</code> after a number means: hold that note and wobble its pitch by rocking your wrist, so
          the string bends a little and comes back. A longer <code>~~~~</code> means keep it going longer.
        </p>
        <Tab>{`G|--5---7~~~~~~--|
     |   └ fret 7, then add vibrato
     └ fret 5, played normally`}</Tab>
        <Button variant="outline" onClick={() => onSelect("techniques-vibrato")}>Practice vibrato</Button>
      </section>

      <Button onClick={() => onSelect("play-along")}>Try it: play along</Button>
    </div>
  )
}
