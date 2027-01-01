import { t } from './i18n'
import { Foot, Go, Nav, useTitle } from './ui'
export default function Missing() {
  useTitle(t('Not here', 'यहाँ नहीं'))
  return (
    <>
      <Nav />
      <main className="mine lost" id="main">
        <h1>
          {t('This door opens to ', 'इस दरवाज़े के पीछे ')}
          <em>{t('nothing.', 'कुछ नहीं।')}</em>
        </h1>
        <p className="lead">
          {t(
            'The page has moved, or it was never here. The party is somewhere else.',
            'पन्ना यहाँ नहीं है, या कभी था ही नहीं। जश्न कहीं और है।',
          )}
        </p>
        <p className="rowp">
          <Go to="/">{t('To the front page', 'पहले पन्ने पर')}</Go>
          <Go to="/mine" kind="line">
            {t('My invites', 'मेरे न्योते')}
          </Go>
        </p>
      </main>
      <Foot />
    </>
  )
}
