import { useState } from 'react'
import { Button } from '@/components/base/buttons/button'
import { Input } from '@/components/base/input/input'
import type { Profile } from '../lib/request'

const fieldClass = '!h-11 !rounded-xl !bg-background-primary-default !ring-1 !ring-border-button-default focus-within:!ring-2 focus-within:!ring-border-focus-ring'

function AccountScreen({ profile, onSave, onSos }: {
  profile: Profile
  onSave: (profile: Profile) => void
  onSos: () => void
}) {
  const [draft, setDraft] = useState(profile)
  const [saved, setSaved] = useState(false)
  const change = (key: keyof Profile) => (value: string) => {
    setSaved(false)
    setDraft((current) => ({ ...current, [key]: value }))
  }

  return (
    <section className="mx-auto max-w-3xl py-2" aria-labelledby="account-heading">
      <h1 className="text-title-1-semibold text-text-primary" id="account-heading">My details</h1>
      <p className="mt-1 text-body-regular leading-6 text-text-secondary">Save these once and we add them to every request. They stay on this phone until you send a request.</p>
      <form
        className="mt-5 grid gap-4 rounded-2xl border border-border-button-default bg-background-primary-default p-4 sm:p-5"
        onSubmit={(event) => {
          event.preventDefault()
          onSave({ name: draft.name.trim(), vehicle: draft.vehicle.trim(), plate: draft.plate.trim().toUpperCase() })
          setSaved(true)
        }}
      >
        <Input autoComplete="name" fieldClassName={fieldClass} id="profile-name" label="Your name" onChange={change('name')} type="text" value={draft.name} />
        <Input fieldClassName={fieldClass} id="profile-vehicle" label="Vehicle" onChange={change('vehicle')} placeholder="e.g. Toyota Corolla 2018, silver" type="text" value={draft.vehicle} />
        <Input fieldClassName={fieldClass} id="profile-plate" label="Plate number" onChange={change('plate')} placeholder="e.g. ABC-123-XY" type="text" value={draft.plate} />
        <Button className="min-h-11 rounded-xl" type="submit" variant="primary">Save my details</Button>
        <p aria-live="polite" className="text-caption-1-medium text-status-success-text empty:hidden">{saved ? 'Saved on this phone.' : ''}</p>
      </form>
      <div className="mt-4 rounded-2xl border border-safety-yellow/40 bg-safety-yellow/10 p-4">
        <h2 className="text-body-medium text-text-primary">Stay safe while you wait</h2>
        <p className="mt-1 text-caption-1-regular leading-5 text-text-secondary">If it's safe, move away from traffic, turn on your hazard lights and wait somewhere visible.</p>
        <button className="mt-3 min-h-11 rounded-xl bg-emergency-red px-4 text-body-medium text-text-white" onClick={onSos} type="button">Emergency numbers</button>
      </div>
    </section>
  )
}

export default AccountScreen
