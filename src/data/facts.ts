const site = 'https://kyrainterface.com'
export const urls = {
  faq: site + '/#questions',
  audio: site + '/audio-glasses',
  display: site + '/display-glasses',
  pay: 'https://kyraglasses.com/preorder',
  terms: 'https://kyraglasses.com/terms',
  privacy: 'https://kyraglasses.com/privacy',
  web: site + '/privacy',
  split: site + '/preorder/audio-glasses',
  displayPay: site + '/preorder/display-glasses',
  founder: 'https://www.instagram.com/__sahildhull/',
  x: 'https://x.com/kyra_interface',
  linkedin: 'https://www.linkedin.com/company/kyra_interface',
}
export const models = [
  {
    name: 'Audio',
    description:
      'Talk and listen without a screen. The microphone, speakers and a button fit into the black frame.',
    price: 79,
    plan: 'One payment',
    ship: 'Ships Q1 2027',
    refund: 'Request a full refund by email any time before shipping.',
    url: urls.pay,
    source: urls.terms,
  },
  {
    name: 'Display',
    description:
      'The same assistant, with a small display in one lens for messages, translated captions and short answers.',
    price: 500,
    plan: '$100 now, $400 on delivery',
    ship: 'Expected Q4 2027',
    refund:
      'Request a full refund before shipping. The balance is paid separately. Two months of Kyra Pro start at activation.',
    url: urls.displayPay,
    source: urls.displayPay,
  },
]
export const events = [
  ['22 Dec 2026', 'The first Touch Glasses event', 'DhQKMrrJ3Jr'],
  ['15 Dec 2026', 'Display Glasses demo', 'Dg-KYBrpNte'],
  ['23 Nov 2026', 'Meet the team', 'DgFbRPLpDrc'],
]
export const flow = [
  ['Wake word', 'The glasses listen for the wake word. Your iPhone doesn’t listen for it.'],
  [
    'Conversation',
    'The microphone opens for your question. Your iPhone connects to the glasses over Bluetooth.',
  ],
  [
    'Processing',
    'Your phone sends your words to the AI model that answers. Kyra says its servers don’t keep audio, transcripts or search queries.',
  ],
  [
    'Response',
    'You hear the answer. Before sending a message, placing an order, inviting someone or cancelling, Kyra reads it back and waits for your spoken yes.',
  ],
  ['Quiet', 'After about 15 seconds of silence, the conversation ends.'],
]
