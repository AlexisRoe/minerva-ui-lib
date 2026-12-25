import { Button } from 'minerva-ui-lib/components/button'
import { Card, CardContent, CardHeader, CardTitle } from 'minerva-ui-lib/components/card'
import { Checkbox } from 'minerva-ui-lib/components/checkbox'
import { Field, FieldDescription, FieldError, FieldLabel } from 'minerva-ui-lib/components/field'
import { Heading } from 'minerva-ui-lib/components/heading'
import { Input } from 'minerva-ui-lib/components/input'
import { Link } from 'minerva-ui-lib/components/link'
import { Separator } from 'minerva-ui-lib/components/separator'
import { Text } from 'minerva-ui-lib/components/text'
import { Textarea } from 'minerva-ui-lib/components/textarea'
import { EyebrowPill } from 'minerva-ui-lib/minerva/eyebrow-pill'
import { TimeSlots } from 'minerva-ui-lib/minerva/time-slots'
import { type ReactElement, useState } from 'react'
import { expect, screen, userEvent } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectView, onMidnight, onPaper, viewParameters } from '../views/frame.tsx'

/* Three forms: sign in, a question, and a set-up with tiles. None of them sends anything. */
const meta = preview.meta({ title: 'Examples/Forms', parameters: viewParameters })

function SignIn(): ReactElement {
  return (
    <main className="flex min-h-svh items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <EyebrowPill>Sign in</EyebrowPill>
          <CardTitle className="text-h3" render={(props) => <h1 {...props} />}>
            Welcome back.
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <Field name="email">
            <FieldLabel>Work email</FieldLabel>
            <Input type="email" autoComplete="username" placeholder="you@example.com" />
          </Field>
          <Field name="password">
            <FieldLabel>Password</FieldLabel>
            <Input type="password" autoComplete="current-password" />
          </Field>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Field name="remember">
              <FieldLabel className="flex items-center gap-2">
                <Checkbox />
                Remember me
              </FieldLabel>
            </Field>
            <Link href="/password" className="text-label">
              Forgot password?
            </Link>
          </div>
          <Button className="w-full">Sign in</Button>
          <div className="flex items-center gap-4">
            <Separator className="flex-1 data-[orientation=horizontal]:w-auto" />
            <Text size="caption" className="font-bold uppercase">
              or
            </Text>
            <Separator className="flex-1 data-[orientation=horizontal]:w-auto" />
          </div>
          <Button variant="secondary" className="w-full">
            Continue with SSO
          </Button>
        </CardContent>
      </Card>
    </main>
  )
}

function Question(): ReactElement {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 p-4 py-10 sm:p-10">
      <Heading level={1}>Ask your IT team</Heading>
      <div className="grid gap-6 md:grid-cols-3">
        <Field name="name">
          <FieldLabel>Name</FieldLabel>
          <Input placeholder="Lena Brandt" />
        </Field>
        <Field name="email">
          <FieldLabel>Email address</FieldLabel>
          <Input type="email" placeholder="lena@example.com" />
          <FieldDescription>We answer within one working day.</FieldDescription>
        </Field>
        <Field name="phone" invalid>
          <FieldLabel>Phone</FieldLabel>
          <Input type="tel" defaultValue="12" />
          <FieldError>Enter a full number.</FieldError>
        </Field>
      </div>
      <Field name="question">
        <FieldLabel>What happened</FieldLabel>
        <Textarea rows={4} placeholder="I opened a link and then…" />
      </Field>
      <Button className="self-start">Send question</Button>
    </main>
  )
}

const choices = [
  { id: 'mailbox', name: 'Mailbox', options: ['Outlook', 'IMAP'] },
  { id: 'keep', name: 'Keep reports for', options: ['30 days', '90 days', '1 year'] },
  { id: 'check', name: 'Check links', options: ['Always', 'On request', 'Never'] },
] as const

function SetUp(): ReactElement {
  const [chosen, setChosen] = useState<Record<string, string>>({ mailbox: 'Outlook', keep: '90 days', check: 'Always' })
  return (
    <main className="mx-auto grid max-w-6xl items-start gap-10 p-4 py-10 sm:p-10 lg:grid-cols-2">
      <div className="flex min-w-0 flex-col gap-6">
        <div className="flex aspect-4/3 flex-col justify-end bg-card p-5 text-card-foreground shadow-raised ring-1 ring-border">
          <Text size="quote">{chosen.mailbox}</Text>
          <Text size="caption" className="font-bold tracking-wide uppercase">
            {chosen.keep} / Links: {chosen.check}
          </Text>
        </div>
        <div className="flex justify-between gap-4 p-4 ring-1 ring-border">
          <Text size="caption" className="font-bold tracking-wide uppercase">
            Connector
          </Text>
          <Text size="caption" className="font-mono">
            MX-4711
          </Text>
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-6">
        <EyebrowPill>Set up</EyebrowPill>
        <Heading level={1}>Reports mailbox</Heading>
        {choices.map(({ id, name, options }) => (
          <div key={id} className="flex flex-col gap-2">
            <Text size="caption" id={id} className="leading-5 font-bold tracking-wide uppercase">
              {name}
            </Text>
            {/* A radio group as tiles. The library has it for times; here it stands in for any few short options. */}
            <TimeSlots
              aria-labelledby={id}
              value={chosen[id] ?? ''}
              onValueChange={(value) => setChosen({ ...chosen, [id]: value })}
              slots={options.map((option) => ({ value: option, label: option }))}
              className="*:min-h-12 *:flex-1"
            />
          </div>
        ))}
        <div className="flex items-end justify-between gap-4 border-t border-border pt-6">
          <Text size="caption" className="font-bold tracking-wide uppercase">
            Ready in
          </Text>
          <Text size="quote" className="text-h2">
            5 min
          </Text>
        </div>
        <Button className="w-full">Connect mailbox</Button>
      </div>
    </main>
  )
}

const choose = async (): Promise<void> => {
  await expectView(1280)
  await userEvent.click(screen.getByRole('radio', { name: '1 year' }))
  await expect(screen.getByRole('radio', { name: '90 days' })).not.toBeChecked()
  await expect(screen.getByText(/1 year \//)).toBeVisible()
}

export const SignInLight = meta.story({ name: 'Sign in, light', globals: onPaper.wide, render: () => <SignIn />, play: () => expectView(1280) })
export const SignInDark = meta.story({ name: 'Sign in, dark', globals: onMidnight.wide, render: () => <SignIn />, play: () => expectView(1280) })
export const SignInNarrow = meta.story({ name: 'Sign in at 320px', globals: onPaper.narrow, render: () => <SignIn />, play: () => expectView(320) })
export const QuestionLight = meta.story({ name: 'Question, light', globals: onPaper.wide, render: () => <Question />, play: () => expectView(1280) })
export const QuestionDark = meta.story({ name: 'Question, dark', globals: onMidnight.wide, render: () => <Question />, play: () => expectView(1280) })
export const SetUpLight = meta.story({ name: 'Set-up, light', globals: onPaper.wide, render: () => <SetUp />, play: choose })
export const SetUpDark = meta.story({ name: 'Set-up, dark', globals: onMidnight.wide, render: () => <SetUp />, play: choose })
export const SetUpNarrow = meta.story({ name: 'Set-up at 320px', globals: onPaper.narrow, render: () => <SetUp />, play: () => expectView(320) })
