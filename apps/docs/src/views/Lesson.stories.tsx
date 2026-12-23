import { Heading } from 'minerva-ui-lib/components/heading'
import { Text } from 'minerva-ui-lib/components/text'
import { BookOpenIcon, DoorOpenIcon, GlobeIcon, KeyRoundIcon, MailWarningIcon, UsbIcon } from 'minerva-ui-lib/icons'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import { FeatureCard, FeatureCardDescription, FeatureCardHeader, FeatureCardTitle } from 'minerva-ui-lib/minerva/feature-card'
import { InfoFlag } from 'minerva-ui-lib/minerva/info-flag'
import { StepNumeral } from 'minerva-ui-lib/minerva/step-numeral'
import { TopicTile, TopicTileIcon, TopicTileTitle } from 'minerva-ui-lib/minerva/topic-tile'
import preview from '../../.storybook/preview.tsx'
import { expectView, onPaper, PageFrame, viewParameters } from './frame.tsx'

const meta = preview.meta({ title: 'Views/Lesson (concept)', parameters: { grounds: ['paper'], ...viewParameters } })

const steps = [
  { title: 'Read the address, not the name', text: 'Anyone can choose a display name. The address behind it shows where the email comes from.' },
  { title: 'Read the domain from the right', text: 'In service@parcel.example.com, the domain is example.com. What stands before it can be anything.' },
  { title: 'Report it if you are not sure', text: 'A wrong guess costs nothing. The IT team is happy to look.' },
]

const topics = [
  { name: 'Phishing', href: '/topics/phishing', Icon: MailWarningIcon },
  { name: 'Passwords', href: '/topics/passwords', Icon: KeyRoundIcon },
  { name: 'Safe browsing', href: '/topics/safe-browsing', Icon: GlobeIcon },
  { name: 'USB sticks', href: '/topics/usb-sticks', Icon: UsbIcon },
  { name: 'Tailgating', href: '/topics/tailgating', Icon: DoorOpenIcon },
  { name: 'Security terms', href: '/topics/security-terms', Icon: BookOpenIcon },
]

const View = () => (
  <PageFrame current="Educate">
    <div className="flex flex-col items-start gap-4">
      <EyebrowPill>Educate</EyebrowPill>
      <Heading level={1} size="h3">
        How to read a sender address
      </Heading>
      <InfoFlag>New lesson</InfoFlag>
      <Text>Three steps, about two minutes. This lesson is new.</Text>
    </div>
    <ol className="grid list-none gap-6 lg:grid-cols-3">
      {steps.map(({ title, text }, index) => (
        <li key={title} className="grid">
          <FeatureCard>
            <FeatureCardHeader>
              <StepNumeral aria-hidden="true">{index + 1}</StepNumeral>
              <FeatureCardTitle render={(props) => <h2 {...props} />}>{title}</FeatureCardTitle>
              <FeatureCardDescription>{text}</FeatureCardDescription>
            </FeatureCardHeader>
          </FeatureCard>
        </li>
      ))}
    </ol>
    <section aria-labelledby="topics" className="flex flex-col gap-6">
      <Heading level={2} size="title" id="topics">
        More topics
      </Heading>
      <ul className="grid list-none grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        {topics.map(({ name, href, Icon }) => (
          <li key={name} className="grid">
            <TopicTile href={href}>
              <TopicTileIcon>
                <Icon size={20} />
              </TopicTileIcon>
              <TopicTileTitle>{name}</TopicTileTitle>
            </TopicTile>
          </li>
        ))}
      </ul>
    </section>
  </PageFrame>
)

export const Wide = meta.story({ name: 'At 1280px', globals: onPaper.wide, render: () => <View />, play: () => expectView(1280) })
export const Narrow = meta.story({ name: 'At 320px', globals: onPaper.narrow, render: () => <View />, play: () => expectView(320) })
