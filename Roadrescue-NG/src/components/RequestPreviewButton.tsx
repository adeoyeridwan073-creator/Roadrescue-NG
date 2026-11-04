import { RiArrowRightLine, RiFileSearchLine } from '@remixicon/react'
import { Button } from '@/components/base/buttons/button'

function RequestPreviewButton({ disabled, onClick }: { disabled: boolean; onClick: () => void }) {
  return (
    <Button
      className="h-auto! min-h-11 flex-1 justify-between rounded-xl px-4 py-3 text-left"
      onClick={onClick}
      type="button"
      variant="primary"
      leadingIcon={RiFileSearchLine}
      trailingIcon={RiArrowRightLine}
      disabled={disabled}
    >
      <span className="grid gap-0.5 text-left">
        <strong className="text-body-medium font-bold">Show request preview</strong>
        <small className="text-caption-2-medium text-text-white/80">Demo only · nothing is sent</small>
      </span>
    </Button>
  )
}

export default RequestPreviewButton
