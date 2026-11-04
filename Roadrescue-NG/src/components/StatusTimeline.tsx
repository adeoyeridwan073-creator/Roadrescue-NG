const statuses = [
  { title: 'Request details prepared', detail: 'Service, estimate and pickup point', complete: true },
  { title: 'Provider matching', detail: 'Unavailable in this demo · nothing was sent', current: true },
  { title: 'Confirm the final price', detail: 'Agree directly before work begins', upcoming: true },
]

function StatusTimeline() {
  return (
    <ol className="grid gap-0" aria-label="Rescue request status">
      {statuses.map((status) => (
        <li className="relative flex min-h-14 items-start gap-3" key={status.title}>
          <span className={status.complete
            ? 'relative z-10 grid size-7 shrink-0 place-items-center rounded-full bg-status-success-bg text-body-medium font-bold text-status-success-text'
            : status.current
              ? 'relative z-10 mt-1.5 size-4 shrink-0 rounded-full border-[5px] border-accent-100 bg-accent-600'
              : 'relative z-10 mt-1.5 size-4 shrink-0 rounded-full border-2 border-border-button-default bg-background-primary-default'}
            aria-hidden="true"
          >
            {status.complete ? '✓' : null}
          </span>
          <span className="grid gap-0.5 pb-4">
            <strong className={status.upcoming ? 'text-body-medium text-text-tertiary' : 'text-body-medium font-semibold text-text-primary'}>
              {status.title}
            </strong>
            <small className="text-caption-1-regular text-text-secondary">{status.detail}</small>
          </span>
        </li>
      ))}
    </ol>
  )
}

export default StatusTimeline
