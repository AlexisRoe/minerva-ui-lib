import { addons } from 'storybook/manager-api'
import { themes } from 'storybook/theming'

/* main.ts writes the version into the page, because only the build knows the commit (spec 10.2). */
const build = document.querySelector<HTMLMetaElement>('meta[name="minerva-build"]')?.content

addons.setConfig({ theme: { ...themes.normal, brandTitle: `Minerva UI ${build ?? ''}`.trim(), brandUrl: './' } })
