import Link from 'next/link'
import { PLANS } from '@/lib/access'
import { WHATSAPP, WHATSAPP_SHOWN } from '@/lib/util'

export const metadata = {
  title: 'Frequently Asked Questions',
  description: 'Answers about Movie Pulse Uganda subscriptions, mobile money payments and downloads.',
}

const faqs = [
  {
    question: 'Can I subscribe using mobile money?',
    answer: 'Yes, you can pay with MTN or Airtel Mobile Money.',
  },
  {
    question: 'How do I subscribe?',
    answer: 'Sign in, tap “Activate Subscription”, choose a plan, enter your mobile money number and approve the payment on your phone.',
  },
  {
    question: 'What do the plans cost?',
    answer: null,
  },
  {
    question: 'What do I get when I subscribe?',
    answer: 'Full movies beyond the 5-minute free preview, and up to 3 downloads per day.',
  },
  {
    question: 'Can I upgrade my plan at any time?',
    answer: 'Yes. Your new plan starts once payment is confirmed.',
  },
  {
    question: "I'm not in Uganda. How do I subscribe?",
    answer: null,
  },
]

export default function FAQPage() {
  const wa = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hello Movie Pulse Uganda, I am outside Uganda and need help subscribing.')}`
  return (
    <section className="faq-page">
      <div className="faq-heading">
        <span className="faq-eyebrow">HELP CENTRE</span>
        <h1>Frequently Asked Questions</h1>
        <p>Find quick answers about watching, subscriptions and payments on Movie Pulse Uganda.</p>
      </div>

      <div className="faq-list">
        {faqs.map((item, index) => (
          <details className="faq-item" key={item.question}>
            <summary>
              <span className="faq-number">{String(index + 1).padStart(2, '0')}</span>
              <span>{item.question}</span>
              <span className="faq-toggle" aria-hidden="true">+</span>
            </summary>
            <div className="faq-answer">
              {index === 2 ? (
                <>
                  <p>Choose the plan that works for you:</p>
                  <div className="faq-plan-list">
                    {Object.entries(PLANS).map(([key, plan]) => (
                      <div className="faq-plan" key={key}>
                        <strong>{plan.name}</strong>
                        <b>UGX {plan.price.toLocaleString('en-UG')}</b>
                        <span>{plan.days === 1 ? '1 day' : `${plan.days} days`}</span>
                      </div>
                    ))}
                  </div>
                  <p className="faq-small">Plan durations use the same plan settings as the subscription and payment system.</p>
                </>
              ) : index === 5 ? (
                <p>Contact us on <a href={wa} target="_blank" rel="noopener noreferrer">WhatsApp at {WHATSAPP_SHOWN}</a> and we’ll guide you.</p>
              ) : <p>{item.answer}</p>}
            </div>
          </details>
        ))}
      </div>

      <div className="faq-contact">
        <h2>Still need help?</h2>
        <p>Our support team can help with subscription questions.</p>
        <a className="faq-contact-button" href={wa} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a>
        <Link className="faq-home-link" href="/">Back to Home</Link>
      </div>
    </section>
  )
}
