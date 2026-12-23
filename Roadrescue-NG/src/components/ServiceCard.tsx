import Icon from './Icon'
import { Radio } from '@/components/base/radio/radio'
import { cx } from '@/utils/cx'
import type { Service } from '../types'

function ServiceCard({
  service,
  selected,
}: {
  service: Service
  selected: boolean
}) {
  return (
    <Radio
      className={(state) => cx(
        'service-card flex min-h-14 w-full items-center gap-2 rounded-xl border p-2.5 text-left transition-colors sm:gap-3 sm:p-3',
        state.isSelected
          ? 'border-accent-500 bg-accent-50 dark:bg-accent-950'
          : 'border-border-button-default bg-background-primary-default hover:bg-background-primary-hover',
      )}
      value={service.id}
    >
      <span className="grid min-w-0 flex-1 grid-cols-[2rem_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
        <span className={cx(
          'grid size-8 place-items-center rounded-lg',
          selected
            ? 'bg-accent-100 text-accent-700 dark:bg-accent-900 dark:text-accent-200'
            : 'bg-background-secondary-default text-brand-forest dark:text-accent-300',
        )}>
          <Icon name={service.icon} size={18} />
        </span>
        <span className="whitespace-normal text-body-2-medium leading-5 text-text-primary sm:text-body-medium">{service.name}</span>
      </span>
    </Radio>
  )
}

export default ServiceCard
