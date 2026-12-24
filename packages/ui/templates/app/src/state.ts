import { createI18n } from 'minerva-ui-lib/i18n'
import { createQueryClient } from 'minerva-ui-lib/query'

export const i18n = createI18n({
  languages: ['en'],
  fallback: 'en',
  resources: {
    en: {
      app: {
        start: {
          title: 'Report an email',
          intro: 'Does an email look odd to you? Send it to the IT team. A wrong guess is fine.',
          report: 'Report email',
          thanks: 'Thanks for reporting this. The IT team will look at it.',
        },
      },
    },
  },
})

export const queryClient = createQueryClient()
