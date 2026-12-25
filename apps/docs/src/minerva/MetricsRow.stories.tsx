import { Metric, MetricDescription, MetricLabel, MetricsRow, MetricValue } from 'minerva-ui-lib/minerva/metrics-row'
import { expect, userEvent, within } from 'storybook/test'
import preview from '../../.storybook/preview.tsx'
import { expectMeasures, slot } from '../measure.ts'

const meta = preview.meta({ title: 'Minerva/MetricsRow', component: MetricsRow, parameters: { layout: 'padded', grounds: ['paper', 'night'] } })

const box = (element: Element) => element.getBoundingClientRect()

/** Side by side where the row has room, under each other where it has not. Nothing runs out of its figure. */
async function expectRow(canvasElement: HTMLElement, count: number): Promise<void> {
  const row = slot(canvasElement, 'metrics-row') as HTMLElement
  const items = [...row.children]
  await expect(items).toHaveLength(count)
  const wide = box(row).width >= 576
  await expect(new Set(items.map((item) => Math.round(box(item).top))).size).toBe(wide ? 1 : count)
  if (wide) {
    // A name on two lines must not push its figure below the others.
    const values = [...row.querySelectorAll('[data-slot="metric-value"]')]
    await expect(new Set(values.map((value) => Math.round(box(value).top))).size).toBe(1)
  }
  await expect(row.scrollWidth).toBeLessThanOrEqual(row.clientWidth)
  for (const part of row.querySelectorAll('dt, dd')) await expect(part.scrollWidth).toBeLessThanOrEqual(part.clientWidth)
}

/** At the start of a report or a result page, before the reasons. Each figure says what it is compared with. */
export const Three = meta.story({
  name: 'Three figures',
  globals: { ground: 'paper' },
  render: () => (
    <MetricsRow>
      <Metric>
        <MetricLabel>People who report</MetricLabel>
        <MetricValue>36 of 100</MetricValue>
        <MetricDescription>18 a year ago</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Time to an answer</MetricLabel>
        <MetricValue>3.8 hours</MetricValue>
        <MetricDescription>9.5 in January</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Attacks found</MetricLabel>
        <MetricValue>214</MetricValue>
        <MetricDescription>in 912 reported emails</MetricDescription>
      </Metric>
    </MetricsRow>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement)
    const row = slot(canvasElement, 'metrics-row') as HTMLElement
    await expect(row.tagName).toBe('DL')
    // Name, figure and comparison stand in one group, in the order they are read.
    await expect([...row.children].map((item) => [...item.children].map((part) => part.tagName).join(' '))).toEqual(['DT DD DD', 'DT DD DD', 'DT DD DD'])
    await expect(canvas.getAllByRole('term').map((term) => term.textContent)).toEqual(['People who report', 'Time to an answer', 'Attacks found'])
    await expect([...(row.children[1] as HTMLElement).children].map((part) => part.textContent)).toEqual(['Time to an answer', '3.8 hours', '9.5 in January'])
    await expectRow(canvasElement, 3)
    // Nothing in it can be pressed, so Tab passes it.
    await userEvent.tab()
    await expect(row.contains(document.activeElement)).toBe(false)
    await expectMeasures(slot(canvasElement, 'metric-label'), { type: '12px / 700 / 20px / 0.6px' })
    await expectMeasures(slot(canvasElement, 'metric-value'), { type: '20px / 900 / 26px / -0.3px' })
    await expectMeasures(slot(canvasElement, 'metric-description'), { ink: '#555555' })
  },
})

/** When a pair says it all, such as before and after. */
export const Two = meta.story({
  name: 'Two figures',
  render: () => (
    <MetricsRow>
      <Metric>
        <MetricLabel>Lessons finished</MetricLabel>
        <MetricValue>74 of 100</MetricValue>
        <MetricDescription>52 in the last quarter</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Time for a lesson</MetricLabel>
        <MetricValue>5 minutes</MetricValue>
        <MetricDescription>the same as before</MetricDescription>
      </Metric>
    </MetricsRow>
  ),
  play: async ({ canvasElement }) => expectRow(canvasElement, 2),
})

/** The most that people take in at a glance. For more, use a table. */
export const Four = meta.story({
  name: 'Four figures',
  render: () => (
    <MetricsRow>
      <Metric>
        <MetricLabel>People who report</MetricLabel>
        <MetricValue>36 of 100</MetricValue>
        <MetricDescription>18 a year ago</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Time to an answer</MetricLabel>
        <MetricValue>3.8 hours</MetricValue>
        <MetricDescription>9.5 in January</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Attacks found</MetricLabel>
        <MetricValue>214</MetricValue>
        <MetricDescription>in 912 reported emails</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Waiting</MetricLabel>
        <MetricValue>21 emails</MetricValue>
        <MetricDescription>40 a week ago</MetricDescription>
      </Metric>
    </MetricsRow>
  ),
  play: async ({ canvasElement }) => expectRow(canvasElement, 4),
})

/** In a language with long words. They wrap inside their figure, and the figures stay on one line. */
export const LongWords = meta.story({
  name: 'Long words',
  render: () => (
    <MetricsRow lang="de">
      <Metric>
        <MetricLabel>Mitarbeitende mit mindestens einer Meldung</MetricLabel>
        <MetricValue>36 von 100 Beschäftigten</MetricValue>
        <MetricDescription>18 im Vorjahreszeitraum</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Durchschnittsbearbeitungszeit</MetricLabel>
        <MetricValue>3,8 Arbeitsstunden</MetricValue>
        <MetricDescription>9,5 im Januar</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Phishingverdachtsmeldungen</MetricLabel>
        <MetricValue>123.456.789.012.345</MetricValue>
        <MetricDescription>Unternehmenskommunikationsabteilung eingeschlossen</MetricDescription>
      </Metric>
      <Metric>
        <MetricLabel>Sicherheitsunterweisungen</MetricLabel>
        <MetricValue>214</MetricValue>
      </Metric>
    </MetricsRow>
  ),
  play: async ({ canvasElement }) => expectRow(canvasElement, 4),
})

/** In a side panel or a narrow column, also on a wide screen. The figures stand under each other, and you write no other code. */
export const Narrow = meta.story({
  name: 'In a narrow column',
  render: () => (
    <div className="w-64">
      <MetricsRow>
        <Metric>
          <MetricLabel>Reported emails</MetricLabel>
          <MetricValue>912</MetricValue>
          <MetricDescription>this year, all teams</MetricDescription>
        </Metric>
        <Metric>
          <MetricLabel>Attacks found</MetricLabel>
          <MetricValue>214</MetricValue>
          <MetricDescription>130 a year ago</MetricDescription>
        </Metric>
      </MetricsRow>
    </div>
  ),
  play: async ({ canvasElement }) => expectRow(canvasElement, 2),
})

/** The same row in the dark mode. */
export const Dark = Three.extend({
  name: 'Three figures, dark',
  globals: { ground: 'night' },
  play: async ({ canvasElement }) => expectRow(canvasElement, 3),
})
