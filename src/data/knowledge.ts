import { urls, models } from './facts.ts'

const [audio, display] = models
export const topics = [
  {
    title: 'What’s the difference between Audio and Display?',
    text: 'Audio Glasses have no screen. Display Glasses add a small display in one lens for short answers, messages and live translated captions. Both use the same assistant.',
    url: urls.faq,
    match: /difference|compare|versus|\bvs\b|screen|display|models|which glasses/,
  },
  {
    title: 'How does Kyra work?',
    text: 'Say the wake word and ask your question. A microphone, speakers and a button are built into the frame. Your iPhone runs the Kyra app and you hear the answer through the glasses.',
    url: urls.audio,
    match: /how .*work|how .*use|assistant|what is kyra|frame|speakers?|button|what are .*glasses/,
  },
  {
    title: 'Do I need an iPhone?',
    text: 'Yes. Both models list an iPhone with the Kyra app. Audio Glasses connect over Bluetooth. Your phone can stay in your pocket.',
    url: urls.audio,
    match: /iphone|android|phone|bluetooth|compatib|ios|pairing|requirements/,
  },
  {
    title: 'What can I do by voice?',
    text: 'Hear WhatsApp and Slack messages and dictate replies. Check your calendar, get a daily brief or set alarms, timers and reminders. You can record meetings and ask about decisions later.',
    url: urls.audio,
    match:
      /message|whats\s?app|slack|meeting|calendar|timer|remind|alarm|features|what can|daily brief|reply/,
  },
  {
    title: 'Can it interpret a conversation?',
    text: 'Kyra describes live interpreting between two languages. Its Audio example uses Spanish and English. Kyra answers in English and also understands Hindi and Hinglish requests in India.',
    url: urls.faq,
    match: /language|translate|interpret|spanish|english|hindi|hinglish/,
  },
  {
    title: 'What can I order in India?',
    text: 'Kyra describes food and grocery ordering through Swiggy and Zepto in India. You can ask in Hindi or Hinglish and hear the total before confirming.',
    url: urls.audio,
    match: /india|swiggy|zepto|grocer|order food/,
  },
  {
    title: 'Is it always listening?',
    text: 'Kyra says only the glasses listen for the wake word. The phone sends your words to the AI model. After about 15 seconds of quiet, the conversation closes. Kyra says its servers keep no audio, transcripts or search queries.',
    url: urls.faq,
    match:
      /privacy|private|listening|wake|audio data|data|transcript|retain|store|microphone|recording|listen/,
  },
  {
    title: 'Will it send or order on its own?',
    text: 'Kyra says it reads back consequential actions, such as a message, invitation, cancellation or order, and waits for spoken confirmation.',
    url: urls.faq,
    match: /confirm|on its own|permission|without asking|automatically/,
  },
  {
    title: 'How do Audio preorders work?',
    text: `The dedicated Audio site lists $${audio.price} USD in one payment and shipping in Q1 2027. Email team@kyrainterface.com before shipping for a full refund. A separate listing still advertises a split payment. Check the terms at your checkout.`,
    url: urls.terms,
    match:
      /pre.?order|buy|purchase|how much|price|pricing|cost|pay|refund|ship|delivery|available|availability|when .*come|reserve/,
  },
  {
    title: 'When will Display Glasses ship?',
    text: `Kyra expects Q4 2027. The $${display.price} USD total is $100 when you preorder and $400 separately on delivery. You can request a full refund before shipping. Two months of Kyra Pro are included from activation.`,
    url: urls.displayPay,
    match: /kyra pro/,
  },
  {
    title: 'Who makes Kyra?',
    text: 'AGI Interfaces Inc. is the company behind Kyra. Reach the team at team@kyrainterface.com.',
    url: urls.terms,
    match: /who makes|company|contact|email|support team/,
  },
]
export type Answer = { text: string; url?: string; action?: string }
export const unknown: Answer = {
  text: 'I don’t have verified information on that. Try asking about the glasses, privacy or preorders.',
  url: urls.faq,
}
export function guide(input: string): Answer {
  const q = input.toLowerCase()
  if (
    /battery|weigh|camera|waterproof|warranty|prescription|sensor|charging|colou?r|dimension|durability|\bgrams\b/.test(
      q,
    )
  )
    return unknown
  if (topics[8].match.test(q)) return topics[q.includes('display') ? 9 : 8]
  const topic = [7, 6, 4, 5, 2, 0, 10, 9, 3, 1].map((i) => topics[i]).find((t) => t.match.test(q))
  return topic ? { text: topic.text, url: topic.url } : unknown
}
export function simulate(input: string): Answer {
  const q = input.toLowerCase()
  if (/pre.?order|price|ship|iphone|privacy|glasses|^can (it|kyra)|^how does/.test(q)) return guide(q)
  if (/remind|alarm|timer/.test(q)) return { text: 'Here’s your sample reminder.', action: input }
  if (/grocer|zepto|swiggy|order|milk|bread/.test(q))
    return {
      text: 'Your sample Zepto basket has milk, bread and bananas.',
      action: 'Place this demo order for ₹160?',
    }
  if (/reply|send|text mira/.test(q))
    return {
      text: 'Mira asked if you can pick her up at six.',
      action: 'Send “Yes, see you downstairs” to Mira?',
    }
  if (/message|whatsapp|slack/.test(q))
    return { text: 'Mira asks, “Can you pick me up at six?” Type “reply” to review a sample response.' }
  if (/next|calendar|agenda|my day|schedule|today|what.s on/.test(q))
    return { text: 'Design review at 9:30, lunch with Mira at 1 and pickup at 6.' }
  if (/meeting|decid|summary|summari[sz]e|recap/.test(q))
    return { text: 'You chose the blue fabric. Mira will order a sample by Friday.' }
  return guide(q)
}
