import { useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FileUp, Plus } from 'lucide-react'
import { NAME } from '../shared/config.mjs'
import { KIND, title } from '../shared/names.mjs'
import { LANG, t } from './i18n'
import { add, byKey, markOf, put, roomOf, useItems, type Item } from './store'
import { Btn, Foot, Nav, toast, useTitle } from './ui'
import { Peek } from './WorldCard'
import { world } from './worlds'
const nameOf = (x: Item) =>
  x.d ? (x.d.a ? title(x.d, LANG) : KIND[x.d.kind][LANG === 'hi' ? 1 : 0]) : x.title || t('Invitation', 'न्योता')
export default function Mine() {
  useTitle(t('My invites', 'मेरे न्योते'))
  const all = Object.values(useItems()).sort((a, b) => b.at - a.at),
    file = useRef<HTMLInputElement>(null),
    go = useNavigate()
  /** A saved file holds the key of one invitation and its guests' numbers: with it the invitation opens here. */
  const bring = async (f?: File) => {
    if (!f) return
    try {
      const j = JSON.parse(await f.text())
      if (j.invitely !== 3 || !/^[\w-]{43}$/.test(j.key)) throw 0
      const id = byKey(j.key)?.id ?? add({ key: j.key, made: true, title: String(j.title ?? '').slice(0, 90) }),
        phones: Record<string, string> = {}
      for (const x of j.families ?? [])
        if (typeof x.id === 'string' && typeof x.phone === 'string' && x.phone) phones[x.id] = x.phone.slice(0, 24)
      put(id, { phones, kept: true, filed: markOf(phones) })
      go('/e?x=' + id)
    } catch {
      toast(t(`This is not a file from ${NAME}.`, `यह ${NAME} की फ़ाइल नहीं है।`))
    }
  }
  const state = (x: Item) =>
    !x.made
      ? t('Not finished', 'अधूरा')
      : x.role === 'helper'
        ? t('You are helping', 'आप मदद कर रहे हैं')
        : t('Made', 'बन चुका')
  return (
    <>
      <Nav />
      <main className="mine" id="main">
        <h1>{t('My invites', 'मेरे न्योते')}</h1>
        <p className="lead">
          {all.length
            ? t(
                'This browser holds the key to each of these. To open one somewhere else, use its key link or its saved file.',
                'इनमें से हर एक की चाबी इसी ब्राउज़र में है। कहीं और खोलना हो तो उसका चाबी वाला लिंक या रखी हुई फ़ाइल काम आएगी।',
              )
            : t(
                'Nothing in this browser yet. Made one somewhere else? Bring its saved file in, or open its key link here.',
                'इस ब्राउज़र में अभी कुछ नहीं है। कहीं और बनाया था? उसकी रखी हुई फ़ाइल लाइए, या उसका चाबी वाला लिंक यहाँ खोलिए।',
              )}
        </p>
        <div className="mgrid">
          {all.map((x) => {
            const m = world(x.d?.design ?? x.design),
              name = nameOf(x)
            return (
              <Link key={x.id} className="mcard" to={x.made ? roomOf(x) : `/create?x=${x.id}&s=${x.step ?? 1}`}>
                {/* the picture of a world carries its sample names, so here it is only colour behind the person's own */}
                <div className="own">
                  {m ? <Peek m={m} play={false} /> : <div className="peek" />}
                  <p aria-hidden="true">{name}</p>
                </div>
                <div>
                  <b>{name}</b>
                  <span className="mstate">{state(x)}</span>
                </div>
              </Link>
            )
          })}
          <Link className="mcard new" to="/create">
            <Plus size={34} />
            <b>{t('Make a new one', 'नया बनाइए')}</b>
          </Link>
        </div>
        <p>
          <Btn kind="line" onClick={() => file.current?.click()}>
            <FileUp size={19} />
            {t('Bring in a saved file', 'रखी हुई फ़ाइल लाइए')}
          </Btn>
          <input
            ref={file}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={(e) => {
              void bring(e.target.files?.[0])
              e.target.value = ''
            }}
          />
        </p>
        <p className="hint">
          {t(
            'Guests’ WhatsApp numbers are never sent to the server. They stay in the browser they were typed in, and in the file you save from there.',
            'मेहमानों के WhatsApp नंबर सर्वर पर कभी नहीं जाते। वे उसी ब्राउज़र में रहते हैं जिसमें लिखे गए, और उस फ़ाइल में जो आप वहाँ से रखते हैं।',
          )}
        </p>
      </main>
      <Foot />
    </>
  )
}
