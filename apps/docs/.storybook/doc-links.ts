/** Where Storybook shows each guide and each page of hooks that ships with the package. */
export const GUIDES: Readonly<Record<string, string>> = {
  about: 'Start/What Minerva UI is',
  installing: 'Start/Installing',
  grounds: 'Start/The two grounds',
  'writing-style': 'Start/Writing style',
  adapting: 'Guides/Adapting components',
  forms: 'Guides/Forms',
  tokens: 'Guides/Colours, sizes and other tokens',
  routing: 'Guides/Routing',
  'server-state': 'Guides/Data from the server',
  stores: 'Guides/Stores and sign-out',
  i18n: 'Guides/Texts and languages',
  'contrast-and-print': 'Guides/Contrast themes and printing',
  testing: 'Guides/Testing',
  security: 'Guides/Security',
  'deployment-headers': 'Guides/Deployment headers',
  cloudflare: 'Guides/Cloudflare',
  state: 'Hooks/State',
  app: 'Hooks/App',
  browser: 'Hooks/Browser',
  'page-and-elements': 'Hooks/Page and elements',
  time: 'Hooks/Time',
  // The overview is Storybook's own sidebar.
  index: 'Start/What Minerva UI is',
}

const id = (title: string): string => title.toLowerCase().replace(/[^a-z0-9]+/g, '-')

/**
 * The guides link to each other as files, which works in the package and on GitHub. Here the same
 * links open the page in Storybook.
 *
 * @param markdown - a guide
 */
export function withStorybookLinks(markdown: string): string {
  return markdown.replace(/\]\((?!https?:)(?:[\w./-]*\/)?([\w-]+)\.md(?:#[\w-]*)?\)/g, (link, name: string) => {
    const title = GUIDES[name]
    if (!title) throw new Error(`Storybook has no page for the link "${link.slice(2, -1)}".`)
    return `](?path=/docs/${id(title)}--docs)`
  })
}
