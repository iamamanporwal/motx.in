import type { Lang } from './site.ts'

const en = {
  skip: 'Skip to content', menu: 'Menu', nav: 'Main', footerNav: 'Footer', langNav: 'Language', home: 'MOTX.in home',
  explore: 'Explore', food: 'Food', journeys: 'Journeys', culture: 'Culture',
  about: 'About', policy: 'Editorial policy', contact: 'Contact', privacy: 'Privacy', all: 'All stories',
  foot: ['Travel.', 'Food.', 'Culture.'], footEm: 'India, deeper.',
  onPage: 'On this page', minRead: 'min read', more: 'More stories', faq: 'Quick answers', sources: 'Sources',
  by: 'By', desk: 'MOTX Editorial Desk', updated: 'Updated', illustration: 'Artwork is illustrated.',
  ingredients: 'Ingredients', method: 'Method', serves: 'Makes', prep: 'Prep', cook: 'Cook', total: 'Total', min: 'min', day: 'Day', dayByDay: 'Day by day',
  poster: ['Explore', 'with us'], posterDefault: 'Maharashtra', posterText: 'Curated trips for groups, families and curious travellers.',
  enquire: 'Enquire on WhatsApp', call: 'Call us', wa: 'WhatsApp us', email: 'Email us', band: 'Make the journey', bandEm: 'yours.',
  prev: 'Previous', next: 'Next', page: 'Page', pager: 'Pages', topics: 'Find a story by topic', latest: 'Latest stories', topicPage: 'Open the topic page',
  waText: (t: string) => `Hi MOTX, I would like to plan a trip. I was reading: ${t}`,
  nf: ['Lost,', 'beautifully.'], nfText: 'This page has wandered off the map. Try one of these instead.',
}
type Ui = typeof en
const hi: Ui = {
  skip: 'सीधे सामग्री पर जाएँ', menu: 'मेनू', nav: 'मुख्य', footerNav: 'नीचे के लिंक', langNav: 'भाषा', home: 'MOTX.in मुखपृष्ठ',
  explore: 'घूमिए', food: 'खाना', journeys: 'यात्राएँ', culture: 'संस्कृति',
  about: 'हमारे बारे में', policy: 'संपादकीय नीति', contact: 'संपर्क', privacy: 'निजता', all: 'सभी कहानियाँ',
  foot: ['यात्रा।', 'खाना।', 'संस्कृति।'], footEm: 'भारत, गहराई से।',
  onPage: 'इस पन्ने पर', minRead: 'मिनट में पढ़ें', more: 'और कहानियाँ', faq: 'सीधे जवाब', sources: 'स्रोत',
  by: 'लेखन:', desk: 'MOTX संपादकीय डेस्क', updated: 'अपडेट', illustration: 'चित्र कलाकृति हैं।',
  ingredients: 'सामग्री', method: 'विधि', serves: 'मात्रा', prep: 'तैयारी', cook: 'पकाना', total: 'कुल', min: 'मिनट', day: 'दिन', dayByDay: 'दिन के हिसाब से',
  poster: ['देखिए', 'हमारे साथ'], posterDefault: 'महाराष्ट्र', posterText: 'समूह, परिवार और जिज्ञासु यात्रियों के लिए चुनी हुई यात्राएँ।',
  enquire: 'WhatsApp पर पूछें', call: 'कॉल करें', wa: 'WhatsApp करें', email: 'ईमेल करें', band: 'यह सफ़र', bandEm: 'आपका हो।',
  prev: 'पिछला', next: 'अगला', page: 'पन्ना', pager: 'पन्ने', topics: 'विषय से कहानी चुनिए', latest: 'नई कहानियाँ', topicPage: 'विषय का पन्ना खोलिए',
  waText: (t: string) => `नमस्ते MOTX, यात्रा की योजना के लिए जानकारी चाहिए। पन्ना: ${t}`,
  nf: ['रास्ता भटके,', 'ख़ूबसूरती से।'], nfText: 'यह पन्ना नक़्शे से बाहर चला गया। इनमें से कोई देखिए।',
}

export const ui: Record<Lang, Ui> = { en, hi }
