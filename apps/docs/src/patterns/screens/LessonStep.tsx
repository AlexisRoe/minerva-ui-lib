import { Badge } from 'minerva-ui-lib/components/badge'
import { Button, buttonVariants } from 'minerva-ui-lib/components/button'
import { DescriptionDetails, DescriptionItem, DescriptionList, DescriptionTerm } from 'minerva-ui-lib/components/description-list'
import { Field, FieldError, FieldItem, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Link } from 'minerva-ui-lib/components/link'
import { Progress, ProgressLabel, ProgressValue } from 'minerva-ui-lib/components/progress'
import { RadioGroup, RadioGroupItem } from 'minerva-ui-lib/components/radio-group'
import { Term } from 'minerva-ui-lib/components/term'
import { Text } from 'minerva-ui-lib/components/text'
import { CompareCard, CompareCards, UntrustedEmailAddress } from 'minerva-ui-lib/security'
import { type ReactElement, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { PageFrame } from '../../views/frame.tsx'

/* All names and addresses are invented. The author of the lesson cuts the addresses into parts; the page never works out what a domain is. */

function Compare(): ReactElement {
  return (
    <>
      <Text>
        The{' '}
        <Term word="domain">
          The end of an address, such as northwind.example. A company owns its domain, and nobody else can use the same one for a website.
        </Term>{' '}
        stands at the end. What comes before it can be anything.
      </Text>
      <CompareCards>
        <CompareCard
          title="The real one"
          value="service@mail.northwind.example"
          parts={[
            { label: 'Can be anything', text: 'service@mail.' },
            { label: 'The domain', text: 'northwind.example', emphasis: true },
          ]}
        />
        <CompareCard
          title="The copy"
          value="service@northwind.parcels.example"
          parts={[
            { label: 'Can be anything', text: 'service@northwind.' },
            { label: 'The domain', text: 'parcels.example', emphasis: true },
          ]}
        />
      </CompareCards>
      <Text>Both contain the word northwind. Only the first one ends with it.</Text>
    </>
  )
}

const options = [
  {
    id: 'one',
    address: 'help@contoso.account.example',
    right: false,
    why: 'It ends in account.example. The word contoso stands before the domain, where anyone can write it.',
  },
  { id: 'two', address: 'news@shop.contoso.example', right: true, why: 'It ends in contoso.example. What stands before it belongs to Contoso too.' },
  { id: 'three', address: 'contoso@mail-service.example', right: false, why: 'It ends in mail-service.example. The name before the @ is free to choose.' },
]

function Question({ labelledBy, answer }: { labelledBy: string; answer: string | undefined }): ReactElement {
  const [chosen, setChosen] = useState(answer)
  const [checked, setChecked] = useState(answer !== undefined)
  const [missing, setMissing] = useState(false)
  const firstOption = useRef<HTMLElement>(null)
  const feedback = useRef<HTMLHeadingElement>(null)
  const right = options.find(({ id }) => id === chosen)?.right

  function check(): void {
    if (chosen === undefined) {
      setMissing(true)
      firstOption.current?.focus()
      return
    }
    flushSync(() => setChecked(true))
    // The button is gone, so the focus goes to the answer.
    feedback.current?.focus()
  }

  return (
    <Field name="address" invalid={missing} className="gap-4">
      <RadioGroup
        aria-labelledby={labelledBy}
        value={chosen ?? null}
        onValueChange={(value) => {
          setChosen(value ?? undefined)
          setChecked(false)
          setMissing(false)
        }}
        className="gap-0"
      >
        {options.map(({ id, address, right: fits, why }, index) => (
          <FieldItem key={id} className="flex flex-col gap-2 border-border py-3 not-last:border-b">
            <FieldLabel className="flex min-h-8 items-center gap-3">
              <RadioGroupItem value={id} ref={index === 0 ? firstOption : undefined} />
              <UntrustedEmailAddress address={address} className="font-mono text-mono" />
            </FieldLabel>
            {checked && (
              <Text size="label" className="pl-7">
                <strong>{fits ? 'Contoso.' : 'Someone else.'}</strong> {why}
              </Text>
            )}
          </FieldItem>
        ))}
      </RadioGroup>
      <FieldError>Choose one of the addresses.</FieldError>
      {checked ? (
        <div className="border-l-4 border-foreground pl-4">
          <Heading level={2} size="lead" ref={feedback} tabIndex={-1} className="outline-none">
            {right ? 'Yes, that is Contoso' : 'This one is easy to mix up'}
          </Heading>
          <Text>{right ? 'You read the end of the address. That is all it takes.' : 'Look at the end of each address. You can choose again.'}</Text>
        </div>
      ) : (
        <Button variant="secondary" className="self-start" onClick={check}>
          Check answer
        </Button>
      )}
    </Field>
  )
}

function Finished(): ReactElement {
  return (
    <>
      <Text>
        Read the end of the address first. If it does not fit the name, report the email. An address that fits can still be forged, so look at the rest too.
      </Text>
      <DescriptionList>
        <DescriptionItem>
          <DescriptionTerm>Finished</DescriptionTerm>
          <DescriptionDetails>23 December 2026</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Time</DescriptionTerm>
          <DescriptionDetails>About 2 minutes</DescriptionDetails>
        </DescriptionItem>
        <DescriptionItem>
          <DescriptionTerm>Who can see this</DescriptionTerm>
          <DescriptionDetails>You. Your company sees numbers for teams only.</DescriptionDetails>
        </DescriptionItem>
      </DescriptionList>
      <Text>
        Next, if you like: <Link href="/lessons/signs">Find the signs in an email</Link>, 3 minutes.
      </Text>
    </>
  )
}

const titles = ['Read an address from the end', 'Which address belongs to Contoso?', 'You can read an address now'] as const

interface LessonStepProps {
  /** The step people are on at first, from 1. An app remembers it. */
  start?: number
  /** The answer that is chosen and explained at first. */
  answer?: string
}

/** One idea at a time, a question that explains every answer, and an end that says what to do. */
export function LessonStep({ start = 1, answer }: LessonStepProps): ReactElement {
  const [step, setStep] = useState(start)
  const title = useRef<HTMLHeadingElement>(null)
  const last = step === titles.length
  const place = `Step ${step} of ${titles.length}`

  function go(to: number): void {
    flushSync(() => setStep(to))
    // A new step is a new page, so its headline gets the focus, and the page starts at its top.
    title.current?.focus()
  }

  return (
    <PageFrame current="/lessons/sender-address" width="narrow" trail={{ label: 'Lessons', href: '/lessons', here: 'Sender addresses' }}>
      <Progress value={step} max={titles.length} getAriaValueText={() => place}>
        <ProgressLabel>Sender addresses</ProgressLabel>
        <ProgressValue>{() => place}</ProgressValue>
      </Progress>
      <div className="flex flex-col items-start gap-3">
        {last && <Badge variant="success">Finished</Badge>}
        <Heading level={1} size="h3" id="step" ref={title} tabIndex={-1} className="outline-none">
          {titles[step - 1]}
        </Heading>
      </div>
      <div className="flex flex-col gap-6">
        {step === 1 && <Compare />}
        {step === 2 && <Question labelledBy="step" answer={answer} />}
        {last && <Finished />}
      </div>
      <div className="flex flex-col gap-3 border-t border-border pt-6">
        <div className="flex flex-wrap gap-2.5">
          {last ? (
            <Link href="/lessons" className={buttonVariants()}>
              Back to lessons
            </Link>
          ) : (
            <Button onClick={() => go(step + 1)}>Continue</Button>
          )}
          {step > 1 && (
            <Button variant="secondary" onClick={() => go(step - 1)}>
              Back
            </Button>
          )}
        </div>
        {!last && <Text size="label">You can stop at any time. Minerva remembers this step.</Text>}
      </div>
    </PageFrame>
  )
}
