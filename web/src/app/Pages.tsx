import { KEEP_DAYS, NAME, OWNER, PHOTO, STILL_DAYS } from '../shared/config.mjs'
import { t } from './i18n'
import { Foot, Nav, useTitle } from './ui'

/** What the server keeps, in plain words. If you change what is stored (server/schema.sql), change this page too. */
const PARTS = (): [string, string][] => [
  [
    t('Phone numbers', 'फ़ोन नंबर'),
    t(
      'The server never receives them. They stay in the browser they were typed in, and in the file you save. Open the invitation on another device and your list is there, without the numbers, until you bring that file in. If a number is typed into a name or a note, it is taken out.',
      'सर्वर तक कभी नहीं पहुँचते। जिस ब्राउज़र में लिखे, उसी में रहते हैं, और उस फ़ाइल में जो आप रखते हैं। दूसरे फ़ोन पर न्योता खोलने पर सूची आ जाती है, पर नंबर तभी आते हैं जब आप वह फ़ाइल वहाँ ले आएँ। नाम या संदेश के साथ नंबर लिख दिया तो उसे हटा दिया जाता है।',
    ),
  ],
  [
    t('What a host gives', 'बुलाने वाला क्या देता है'),
    t(
      'The names on the invitation, the functions with their day, time, place and dress, your words, your story and your photos. For each family: the name you write, how many you expect, which functions they are invited to, the language, and whether you have sent, reminded or told them. If you add helpers, their names.',
      'न्योते पर लिखे नाम, कार्यक्रमों के दिन, समय, जगह और कपड़े, आपके शब्द, आपकी कहानी और तस्वीरें। हर परिवार के लिए: जो नाम आप लिखते हैं, कितने लोगों की उम्मीद है, किसमें बुलावा है, न्योते की भाषा, और आपने भेजा, याद दिलाया या बदलाव बताया या नहीं। मददगार जोड़ें तो उनके नाम।',
    ),
  ],
  [
    t('What a guest gives', 'मेहमान क्या देता है'),
    t(
      'How many are coming to which function, how many eat Jain or non-veg, and a short message if they write one. On the open link for groups, also the name they write.',
      'किस कार्यक्रम में कितने लोग आएँगे, कितने जैन या मांसाहारी खाएँगे, और चाहें तो एक छोटा संदेश। ग्रुप वाले खुले लिंक पर वह नाम भी, जो वे लिखते हैं।',
    ),
  ],
  [
    t('Who can see what', 'कौन क्या देख सकता है'),
    t(
      'Whoever holds the key link of an invitation sees and changes everything in it. A helper sees only the families they added. A family’s link shows only their functions and their reply. Whoever has the open link sees the functions you marked for it. The server keeps only fingerprints of keys and links. The person who runs the server can technically read what is stored there.',
      'जिसके पास न्योते की चाबी वाला लिंक है, वह उसमें सब देख और बदल सकता है। मददगार सिर्फ़ अपने जोड़े परिवार देखता है। परिवार के लिंक पर उन्हीं के कार्यक्रम और जवाब दिखते हैं। खुले लिंक पर वही कार्यक्रम दिखते हैं जो आपने उसके लिए चुने। चाबी और लिंक की सर्वर सिर्फ़ छाप रखता है। सर्वर चलाने वाला तकनीकी रूप से वहाँ रखी चीज़ें पढ़ सकता है।',
    ),
  ],
  [
    t('Photos', 'तस्वीरें'),
    t(
      `Your browser makes them smaller before they are sent, and the place and time hidden inside a photo are left out. Up to ${PHOTO.most} for each event. Only somebody with a link to the event can open them.`,
      `भेजने से पहले आपका ब्राउज़र उन्हें छोटा करता है, और तस्वीर में छुपी जगह और समय हट जाता है। एक जश्न में ${PHOTO.most} तक। इन्हें वही खोल सकता है जिसके पास उस जश्न का लिंक है।`,
    ),
  ],
  [
    t('When it is deleted', 'कब मिटता है'),
    t(
      `${KEEP_DAYS} days after the last function everything goes: invitation, families, replies and photos. The delete button does the same at once. Story images and PDFs are kept ${STILL_DAYS} days.`,
      `आख़िरी कार्यक्रम के ${KEEP_DAYS} दिन बाद सब मिट जाता है: न्योता, परिवार, जवाब और तस्वीरें। आप मिटाएँ तो उसी समय। स्टोरी तस्वीर और PDF ${STILL_DAYS} दिन रहते हैं।`,
    ),
  ],
  [
    t('Cookies and counting', 'कुकी और गिनती'),
    t(
      'No cookies, no advertising, no analytics. Drafts, keys and phone numbers are kept in your browser’s own storage. To stop misuse, requests from one address are counted for a minute, and new events and photos for a day. The daily count is kept under a scrambled code that changes every day, never under the address.',
      'न कुकी, न विज्ञापन, न पीछा करने वाले औज़ार। अधूरे न्योते, चाबियाँ और नंबर आपका ब्राउज़र अपने पास रखता है। गड़बड़ रोकने के लिए एक मिनट तक गिना जाता है कि एक पते से कितनी बार पूछा गया, और दिन भर में कितने जश्न और तस्वीरें आईं। दिन वाली गिनती पते के नाम से नहीं, रोज़ बदलने वाले एक कोड के नाम से रहती है।',
    ),
  ],
  [
    t('Other companies', 'दूसरी कंपनियाँ'),
    t(
      'The pages load nothing from anywhere else. WhatsApp, maps and calendars open only when somebody taps them, and then follow their own rules.',
      'पन्ने कहीं और से कुछ नहीं मँगाते। WhatsApp, मैप और कैलेंडर तभी खुलते हैं जब कोई उन पर टैप करे, और फिर उनके अपने नियम चलते हैं।',
    ),
  ],
  [
    t('Who runs this', 'इसे कौन चलाता है'),
    OWNER ||
      t(
        `Whoever set up this copy of ${NAME}. Ask the person who sent you the link.`,
        `जिसने ${NAME} की यह कॉपी लगाई है। जिसने लिंक भेजा, उनसे पूछिए।`,
      ),
  ],
]
export default function Privacy() {
  useTitle(t('What is kept', 'क्या रखा जाता है'))
  return (
    <>
      <Nav />
      <main className="text" id="main">
        <h1>{t('What is kept, and what is not', 'क्या रखा जाता है, और क्या नहीं')}</h1>
        {PARTS().map(([head, text]) => (
          <section key={head}>
            <h2>{head}</h2>
            <p>{text}</p>
          </section>
        ))}
      </main>
      <Foot />
    </>
  )
}
