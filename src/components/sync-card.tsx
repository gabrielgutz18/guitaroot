import { useState } from "react"
import { Button } from "@/components/ui/button"
import { connect, disconnect, sync, type SyncStatus } from "@/lib/sync"

export function SyncCard({ status }: { status: SyncStatus }) {
  const [passcode, setPasscode] = useState("")
  const rejected = status.message.startsWith("Wrong passcode")

  return (
    <section className="space-y-3 rounded-lg border p-4">
      <h3 className="text-sm tracking-wider uppercase">Sync between devices</h3>
      {status.connected && !rejected ? (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => void sync()}>Sync now</Button>
          <Button variant="outline" onClick={disconnect}>Turn off</Button>
        </div>
      ) : (
        <form className="flex flex-wrap items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            connect(passcode)
            setPasscode("")
          }}>
          <label className="flex items-center gap-2">
            Passcode
            <input type="password" required autoComplete="current-password" value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-48 rounded-md border bg-background px-2 py-1" />
          </label>
          <Button type="submit">Turn on</Button>
        </form>
      )}
      <p className="text-sm text-muted-foreground" role="status">
        {status.message || (status.connected ? "Sync is on." : "Off. Progress is kept in this browser only.")}
      </p>
    </section>
  )
}
