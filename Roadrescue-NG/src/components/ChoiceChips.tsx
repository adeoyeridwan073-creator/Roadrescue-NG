function ChoiceChips({ label, options, value, onChange }: {
  label: string
  options: readonly string[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 p-0 text-body-medium text-text-primary">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            aria-pressed={value === option}
            className={`min-h-11 rounded-xl border px-3.5 text-caption-1-semibold transition ${value === option ? 'border-accent-500 bg-accent-50 text-accent-700 dark:bg-accent-950 dark:text-accent-200' : 'border-border-button-default bg-background-primary-default text-text-secondary hover:bg-background-secondary-default'}`}
            key={option}
            onClick={() => onChange(option)}
            type="button"
          >
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

export default ChoiceChips
