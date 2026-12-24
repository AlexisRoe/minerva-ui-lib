import { describe, expect, it } from 'vitest'
import { storyCode } from '../apps/docs/.storybook/story-code.ts'

describe('storyCode', () => {
  it('shows a one-line example', () => {
    expect(storyCode('meta.story({\n  render: () => <Button>Report</Button>,\n})')).toBe('<Button>Report</Button>')
  })

  it('shows a long example without its indentation, and without the test', () => {
    const code =
      "meta.story({\n  name: 'A',\n  render: () => (\n    <div>\n      <Button />\n    </div>\n  ),\n  play: async () => {\n    await expect(1).toBe(1)\n  },\n})"
    expect(storyCode(code)).toBe('<div>\n  <Button />\n</div>')
  })

  it('shows an example with state as a component', () => {
    const code =
      'meta.story({\n  render: function Delete() {\n    const [open] = useState(false)\n    return <Dialog open={open} />\n  },\n  play: async () => {},\n})'
    expect(storyCode(code)).toBe('function Delete() {\n  const [open] = useState(false)\n  return <Dialog open={open} />\n}')
  })

  it('points to the example a story extends', () => {
    expect(storyCode("OnPaper.extend({\n  globals: { ground: 'night' },\n})")).toContain('same code')
  })

  it('leaves other code alone', () => {
    expect(storyCode('<Button onClick={() => {}}>Report</Button>')).toBe('<Button onClick={() => {}}>Report</Button>')
    expect(storyCode("meta.story({\n  args: { children: 'Report' },\n})")).toContain('meta.story')
  })
})
