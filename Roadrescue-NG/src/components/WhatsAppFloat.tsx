import Icon from './Icon'

function WhatsAppFloat() {
  return (
    <a
      className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] right-3 z-30 inline-flex size-12 items-center justify-center gap-2 rounded-full bg-brand-whatsapp p-0 text-body-medium text-text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-brand-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-safety-yellow lg:bottom-6 lg:right-6 lg:h-12 lg:w-auto lg:justify-start lg:px-4"
      href="https://wa.me/message/Z6MMNN4DO3PGI1"
      target="_blank"
      rel="noreferrer"
      aria-label="Contact RoadRescue on WhatsApp"
    >
      <Icon name="whatsapp" size={22} />
      <span className="sr-only lg:not-sr-only">WhatsApp us</span>
    </a>
  )
}

export default WhatsAppFloat
