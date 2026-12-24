import { Button } from 'minerva-ui-lib/components/button'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { type ReactElement, useState } from 'react'
import { useTranslation } from 'react-i18next'

/** An example page. Replace it with your own. */
export function Start(): ReactElement {
  const { t } = useTranslation()
  const [reported, setReported] = useState(false)

  return (
    <main className="mx-auto flex max-w-xl flex-col items-start gap-6 p-6">
      <Heading level={1} size="h3">
        {t('start.title')}
      </Heading>
      <Text>{t('start.intro')}</Text>
      <Button onClick={() => setReported(true)}>{t('start.report')}</Button>
      <div role="status">{reported && <Text>{t('start.thanks')}</Text>}</div>
    </main>
  )
}
