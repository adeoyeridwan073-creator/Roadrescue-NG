import { RiFileList3Line } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'
import { whatsappLink, type SavedRequest } from '../lib/request'
import Icon from './Icon'

const dateFormat = new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' })

function HistoryScreen({ requests, onStart, onRemove }: {
  requests: SavedRequest[]
  onStart: () => void
  onRemove: (id: string) => void
}) {
  return (
    <section className="mx-auto max-w-3xl py-2" aria-labelledby="history-heading">
      <h1 className="text-title-1-semibold text-text-primary" id="history-heading">My requests</h1>
      <p className="mt-1 text-body-regular leading-6 text-text-secondary">Saved on this phone only. For updates on a request, check your WhatsApp chat with us.</p>
      {requests.length === 0 ? (
        <div className="mt-5 rounded-2xl border border-border-button-default bg-background-primary-default p-5 text-center">
          <RiFileList3Line aria-hidden className="mx-auto size-7 text-text-tertiary" />
          <h2 className="mt-3 text-title-3-semibold text-text-primary">No requests yet</h2>
          <Button className="mt-4 min-h-11 w-full rounded-xl" onClick={onStart} type="button" variant="primary">Get help now</Button>
        </div>
      ) : (
        <ul className="mt-5 grid list-none gap-3 p-0">
          {requests.map((request) => (
            <li className="rounded-2xl border border-border-button-default bg-background-primary-default p-4" key={request.id}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                <h2 className="text-body-medium text-text-primary">{request.service}{request.option ? `: ${request.option}` : ''}</h2>
                <time className="text-caption-1-regular text-text-secondary" dateTime={request.createdAt}>{dateFormat.format(new Date(request.createdAt))}</time>
              </div>
              <p className="mt-1 break-words text-caption-1-regular text-text-secondary">{request.place || 'Map pin'}. {request.vehicle}.</p>
              <p className="mt-1 text-caption-1-regular text-text-secondary">Price guide {request.estimate}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                <a className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border-button-default px-4 text-[1rem] font-semibold text-text-primary no-underline" href={whatsappLink(request)} rel="noreferrer" target="_blank">
                  <Icon name="whatsapp" size={17} /> Send again
                </a>
                <Button className="min-h-11 rounded-xl" onClick={() => onRemove(request.id)} type="button" variant="secondary">Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default HistoryScreen
