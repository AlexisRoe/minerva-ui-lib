import { Avatar, AvatarFallback } from 'minerva-ui-lib/components/avatar'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { ReporterFeedbackCard } from 'minerva-ui-lib/minerva/reporter-feedback-card'
import preview from '../../../.storybook/preview.tsx'
import { atWidth, expectView, PageFrame, viewParameters } from '../frame.tsx'

const meta = preview.meta({ title: 'Views/Report/Reporter feedback (concept)', parameters: { grounds: ['light', 'dark'], ...viewParameters } })

const View = () => (
  <PageFrame current="/my-reports/4711" width="narrow" trail={{ label: 'My reports', href: '/my-reports', here: '23 December' }}>
    <Heading level={1} size="h3">
      Your report from 23 December
    </Heading>
    <ReporterFeedbackCard
      sender="IT team"
      avatar={
        <Avatar aria-hidden="true">
          <AvatarFallback>IT</AvatarFallback>
        </Avatar>
      }
      thanks="Thanks for reporting this."
      outcome="It was a phishing email, and it is now in quarantine. Eleven colleagues had it too, and nobody can open it any more."
      recommendation={
        <>
          Two minutes well spent: <Link href="/lessons/sender-address">How to read a sender address</Link>.
        </>
      }
    />
  </PageFrame>
)

export const Wide = meta.story({ name: 'At 1280px', globals: atWidth.wide, render: () => <View />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: atWidth.narrow, render: () => <View />, play: () => expectView(320) })
