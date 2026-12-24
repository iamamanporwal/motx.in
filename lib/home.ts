import type { Lang } from './site.ts'

/** Homepage copy. `|` marks a line break in the artwork-led layout. */
const en = {
  metaTitle: 'MOTX: Indian Travel, Food, Recipes and Culture Stories',
  description: 'India, beyond the ordinary. Travel guides, regional recipes, Maharashtra trips and culture stories in English and Hindi.',
  h: ['India,', 'Beyond the', 'Ordinary.'],
  tagline: 'भारत, अनदेखा और अनसुना।', taglineLang: 'hi',
  lead: 'Travel, food and culture stories from India’s many worlds — familiar, hidden and everything in between.',
  heroCta: 'Explore India', heroAlt: 'Painting of the Konkan coast at sunset: fishermen hauling a net, a coastal road and a decorated truck marked Konkan',
  travel: ['The India', 'less travelled'], travelText: 'Quieter routes. Richer stories.',
  fortTag: 'Travel', fort: 'The coastal fort that|still guards Maharashtra', fortText: 'Sea winds, stone walls and stories of a fiercer past.', fortAlt: 'Painting of a stone fort with a saffron flag above green valleys',
  villageTag: 'People & places', village: 'A Konkani village that|still lives by the sea', villageAlt: 'Painting of a blue-walled Konkan house with a tiled roof and bougainvillea',
  food: ['स्वाद भारत का', 'Taste the real India'], foodLang: ['hi', 'en'], foodText: 'Regional plates, local kitchens and the stories behind India’s food.', foodCta: 'Explore Food',
  foodAlt: 'Painting of a Maharashtrian thali with misal, bhakri, potato bhaji and curd on a red background',
  thaliTag: 'Food feature', thali: 'A Maharashtrian|thali, on its|own terms', thaliText: 'Spice, balance and a whole way of life on a plate.',
  journeys: ['Journeys', 'made', 'for you'], journeysText: 'Curated travel ideas for weekend breaks, deeper escapes and team journeys across India.',
  escapes: 'Maharashtra escapes', escapesText: 'Hills, forts, coasts and hidden getaways closer than you think.', escapesAlt: 'Painting of a traveller with a yellow backpack above a lake in green hills',
  team: 'Corporate group travel', teamText: 'Offsites, team getaways and curated India experiences for modern teams.', teamAlt: 'Painting of four friends with arms around each other watching a sunset',
  culture: ['Culture', 'in motion'], cultureText: 'People, art, festivals and living traditions from across India.', cultureCta: 'Explore Culture',
  singerAlt: 'Painting of a Maharashtrian folk singer in an orange turban', ganeshAlt: 'Painting of a Ganesh festival crowd at night',
  soundTag: 'Arts & traditions', sound: 'The sound|of Maharashtra', soundText: 'From powada to abhang, a land that sings its stories.',
}
type Home = typeof en
const hi: Home = {
  ...en,
  metaTitle: 'MOTX: भारत की यात्रा, खाना, रेसिपी और संस्कृति',
  description: 'भारत, आम से परे। यात्रा गाइड, क्षेत्रीय रेसिपी, महाराष्ट्र की यात्राएँ और संस्कृति की कहानियाँ, हिंदी और अंग्रेज़ी में।',
  h: ['भारत,', 'आम से', 'परे।'], tagline: 'India, Beyond the Ordinary.', taglineLang: 'en',
  lead: 'भारत की अनगिनत दुनियाओं से यात्रा, खाने और संस्कृति की कहानियाँ: जानी-पहचानी, अनदेखी और इनके बीच की।',
  heroCta: 'भारत देखिए', heroAlt: 'सूर्यास्त में कोंकण तट का चित्र: जाल खींचते मछुआरे, तटीय सड़क और सजा हुआ ट्रक',
  travel: ['भारत,', 'अनदेखे रास्ते'], travelText: 'शांत रास्ते। गहरी कहानियाँ।',
  fortTag: 'यात्रा', fort: 'समुद्र का वह किला|जो आज भी पहरे पर है', fortText: 'समुद्री हवा, पत्थर की दीवारें और वीरता के क़िस्से।', fortAlt: 'हरी घाटियों के ऊपर भगवा झंडे वाले किले का चित्र',
  villageTag: 'लोग और जगहें', village: 'कोंकण का गाँव|जो समुद्र के साथ जीता है', villageAlt: 'नीली दीवार और खपरैल वाले कोंकणी घर का चित्र',
  food: ['स्वाद भारत का', 'असली ज़ायक़ा'], foodLang: ['hi', 'hi'], foodText: 'हर इलाक़े की थाली, घर की रसोई और खाने की कहानियाँ।', foodCta: 'खाना देखिए',
  foodAlt: 'लाल पृष्ठभूमि पर मिसल, भाकरी, आलू भाजी और दही वाली महाराष्ट्रीय थाली का चित्र',
  thaliTag: 'ख़ास स्वाद', thali: 'महाराष्ट्रीय थाली,|अपने ही|अंदाज़ में', thaliText: 'मसाला, संतुलन और पूरी जीवनशैली एक थाली में।',
  journeys: ['यात्राएँ', 'आपके', 'लिए'], journeysText: 'वीकेंड, लंबी छुट्टी और टीम के साथ सफ़र के लिए चुनी हुई यात्राएँ।',
  escapes: 'महाराष्ट्र की सैर', escapesText: 'पहाड़, किले, तट और छिपी जगहें, आपकी सोच से भी पास।', escapesAlt: 'झील के ऊपर पीले बैग वाले यात्री का चित्र',
  team: 'कॉर्पोरेट ग्रुप ट्रैवल', teamText: 'आज की टीमों के लिए ऑफ़साइट और भारत के चुने हुए अनुभव।', teamAlt: 'सूर्यास्त देखते चार दोस्तों का चित्र',
  culture: ['संस्कृति', 'जीती-जागती'], cultureText: 'देश भर के लोग, कला, त्योहार और जीवित परंपराएँ।', cultureCta: 'संस्कृति देखिए',
  singerAlt: 'नारंगी पगड़ी वाले महाराष्ट्रीय लोकगायक का चित्र', ganeshAlt: 'रात में गणेशोत्सव की भीड़ का चित्र',
  soundTag: 'कला और परंपरा', sound: 'महाराष्ट्र|की आवाज़', soundText: 'पोवाड़ा से अभंग तक, अपनी कहानियाँ गाती धरती।',
}
export const home: Record<Lang, Home> = { en, hi }
