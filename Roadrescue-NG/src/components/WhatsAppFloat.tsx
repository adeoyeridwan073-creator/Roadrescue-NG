import Icon from './Icon'

function WhatsAppFloat() {
  return (
    <a
      className="fixed bottom-6 right-6 z-30 hidden h-12 items-center gap-2 rounded-full bg-brand-whatsapp px-4 text-body-medium text-text-white no-underline shadow-xl transition hover:-translate-y-0.5 hover:bg-brand-whatsapp-hover focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-safety-yellow lg:inline-flex"
      href="https://wa.me/message/Z6MMNN4DO3PGI1"
      target="_blank"
      rel="noreferrer"
      aria-label="Contact RoadRescue on WhatsApp"
    >
      <Icon name="whatsapp" size={22} />
      <span>WhatsApp us</span>
    </a>
  )
}

export default WhatsAppFloat
