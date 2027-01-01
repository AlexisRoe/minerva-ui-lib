---
type: Article
title: "Start with a name: how I built the Minerva UI library"
description: How the library grew from a name and a story, and how to start one the same way, step by step.
sources:
  - id: narrative-identity
    resource: https://journals.sagepub.com/doi/abs/10.1177/0963721413475622
    title: "McAdams and McLean (2013): Narrative Identity"
  - id: storytelling
    resource: https://pmc.ncbi.nlm.nih.gov/articles/PMC5717173
    title: "Smith et al. (2017): Cooperation and the evolution of hunter-gatherer storytelling"
  - id: names
    resource: https://ans-names.pitt.edu/ans/article/view/1021
    title: "Dion (1983): Names, Identity, and Self"
  - id: faces
    resource: https://www.weforum.org/stories/emerging-technologies/the-science-behind-looking-like-your-name/
    title: "Sellier: The science behind looking like your name"
  - id: wikipedia
    resource: https://en.wikipedia.org/wiki/Minerva
    title: "Wikipedia: Minerva"
  - id: world-history
    resource: https://www.worldhistory.org/Minerva/
    title: "World History Encyclopedia: Minerva"
  - id: nano-banana
    resource: https://blog.google/technology/ai/nano-banana-pro/
    title: "Google: Introducing Nano Banana Pro"
  - id: arclen
    resource: https://arclen.io/design-system
    title: Arclen
  - id: refero
    resource: https://styles.refero.design/
    title: Refero Styles
  - id: ofl
    resource: https://ctan.math.washington.edu/tex-archive/fonts/gentium-sil/GentiumBook/OFL-FAQ.txt
    title: "SIL International: Open Font License FAQ"
---

# Start with a name: how I built the Minerva UI library

Dec 22, 2026 · @Alexis

I started my UI library with a name and a story, and wrote the first component much later. The name is Minerva, after the Roman goddess of wisdom. The logo, colours, fonts and spec all came from documents I wrote about her.

I build cybersecurity applications, for my own learning and to explore how people and AI work together. I wanted those applications to share one look and one character, so I needed a library underneath them. I made it with AI at almost every step, and this guide shows how you could do something similar.

Each step produces something the next step uses:

| Step | What I did | What it left me with |
| --- | --- | --- |
| 1. Name | Asked Claude for mythological figures that fit cybersecurity | Minerva |
| 2. Identity | Researched her and wrote down what the project stands for | Mission statement, identity, mythology background, icon ideas |
| 3. Logo | Had Claude design from those documents, then checked the result in Gemini | A logo in every size and format I need |
| 4. Design system | Had AI adapt an existing design system to the identity | Tokens, themes, CSS and bundled fonts |
| 5. Spec | Described the shared technology and what installing the library should do | A spec to build from |
| 6. Real use | Built the library while using it in a project | Components that a real application needed |

## Why I started with a story

I love storytelling and mythology, because I believe stories are what make us human: the ones we tell about ourselves, and the ones we tell about the world. Research gives that belief some support.

### Stories shape who we are

Psychologists Dan McAdams and Kate McLean describe [narrative identity](https://journals.sagepub.com/doi/abs/10.1177/0963721413475622): each of us builds a life story that ties together the past we remember and the future we imagine. That story, which we keep revising, gives a life its sense of unity and purpose.[^narrative-identity]

Stories seem to hold groups together too. A 2017 study of the [Agta, hunter-gatherers in the Philippines](https://pmc.ncbi.nlm.nih.gov/articles/PMC5717173), found more cooperation in camps with more skilled storytellers.[^storytelling] People were also about twice as likely to want a good storyteller as a future camp-mate. The authors note that the evidence is largely correlational, so it can’t prove that the stories caused the cooperation.

### Names shape identity

In a 1983 review, psychologist Kenneth Dion concluded that [names, identity and the self are closely related](https://ans-names.pitt.edu/ans/article/view/1021).[^names]

A name may even show in a face. In one set of experiments, people [matched strangers’ photos to their first names](https://www.weforum.org/stories/emerging-technologies/the-science-behind-looking-like-your-name/) 35–40% of the time, when guessing would give 25%.[^faces] The researchers suggest that we grow towards what others expect of our name. The effect disappeared when people looked at faces from another culture.

### What this means for a library

This research is about people, and applying it to software is my own leap. Still, a name with a story behind it gives a project something to grow towards. When I have to choose a colour, an icon or the tone of an error message, I can ask whether it fits Minerva. That question is easier to answer than whether it looks good, and I can put it to an AI as well.

## Step 1: Find the name

I asked Claude to search mythology for something that could relate to cybersecurity and to the application I wanted to build. That search led me to Minerva, the Roman goddess whom the Romans [equated with the Greek Athena](https://en.wikipedia.org/wiki/Minerva).[^wikipedia]

Her story fits a security UI library in several ways:

- **Strategy:** She stands for [strategic warfare](https://en.wikipedia.org/wiki/Minerva), where Mars stands for violence.[^wikipedia] Good security also depends on planning.
- **Wisdom:** Her owl is a symbol of wisdom and knowledge. A security tool should help people understand what they are looking at.
- **Craft:** She is a goddess of [handicrafts](https://www.worldhistory.org/Minerva/) and weaving.[^world-history] A UI library is craft work, with many small parts made to fit together.

**Try it yourself.** Choose a source you care about, such as myth, science, music or the place you come from. Then ask for candidates with reasons:

```
I'm building [what it is] for [who it's for].
It should feel [three adjectives].
Search [mythology / astronomy / your source] for ten names that fit.
For each one, give me the story behind it, why it fits,
and anything in the story that could work against it.
```

Before you commit, search for the name in your package registry, on code hosting sites and in trademark databases. Well-known mythological names are often taken, so you may need a prefix or a scope.

## Step 2: Write the identity down

With the name chosen, I researched Minerva’s background and turned it into a small set of documents. They matter because an AI starts each new task knowing only what you give it. These files carry the personality from one tool to the next.

| Document | Question it answers |
| --- | --- |
| Mission statement | Why does this exist, and for whom? |
| Identity | What is its character, and how does it speak? |
| Mythology background | Where does the name come from, and which parts of the story do we use? |
| Icons and symbols | Which images belong to it, such as the owl, the shield or the olive tree? |

**Try it yourself.** Keep each document to a page or so, in plain Markdown, and store them beside your code. Write down what the project is not, too, because that rules out a lot of generic output. Check the mythology or history against a real source, since AI can state invented details with confidence.

Start with the research:

```
Research [name] for me: origin, main stories, symbols
and how the figure has been seen over time.
Link a source for every claim, and mark anything
that sources disagree on.
```

Then turn it into the documents:

```
Using this research and my notes on the project: [notes],
draft four short Markdown files: mission statement, identity,
mythology background, and icons and symbols.
In the identity file, include how the project speaks,
with three example interface messages, and what it is not.
Ask me about anything my notes don't answer.
```

## Step 3: Design the logo

I gave Claude the identity documents and a role: senior designer in a marketing agency. From there, the work went in four rounds:

1. Claude iterated over the documents and proposed several logo designs.
2. I chose one, and Claude refined it into the sizes and formats my applications need.
3. I took the design to [Nano Banana Pro](https://blog.google/technology/ai/nano-banana-pro/), Google’s image model in Gemini,[^nano-banana] to see whether it held up or whether I would find something better.
4. Once I was happy with the design, I had all the assets and supporting documents created.

![The finished logo: an owl's head beside the word Minerva, black on white and white on black, and the owl alone in ten sizes](minerva-logo-overview.png)

The third round gave me a second opinion from a different model before the logo spread into every application.

**Try it yourself.** Give the role, the documents and the limits together:

```
You are a senior designer in a marketing agency.
Read the attached mission statement, identity and mythology documents.
Propose five logo concepts. For each one, explain which idea
in the documents it comes from.
Every concept must work in one colour, on light and dark
backgrounds, and at 16 pixels.
```

Once you have a favourite, take it to a second model with the same documents:

```
Here is a logo and the identity it was designed for.
What does it communicate to someone who hasn't read the documents?
Where does it fail: small sizes, one colour, similarity to known logos?
Then show me two alternatives that solve those problems.
```

Keep an SVG as the master file and export everything else from it. A typical set looks like this:

| Asset | Common format and size |
| --- | --- |
| Master logo, with and without the name | SVG |
| Favicon | SVG or ICO, readable at 16 and 32 px |
| App icons | PNG at 192 and 512 px |
| Apple touch icon | PNG at 180 px |
| Social preview image | PNG at 1200 × 630 px |
| Light, dark and single-colour versions | SVG |

To produce the set, ask for a script, so that you can run it again when the logo changes:

```
This SVG is the master logo. Write a script that exports
every asset in this list: [paste the table].
Use clear file names, keep the padding consistent,
and write a short usage guide for the finished files.
```

## Step 4: Adapt a design system

I looked for design system documentation that I could hand directly to an AI, and used two libraries:

- **[Arclen](https://arclen.io/design-system)** collects design systems from well-known brands in a form that AI tools can read.[^arclen]
- **[Refero Styles](https://styles.refero.design/)** is a gallery of styles taken from real product websites.[^refero]

Both describe each style in a DESIGN.md file, which covers things like colours, typography, spacing and components. You can give that file to an AI as it is.

Then I gave the AI both sets of documents, the design system and my own, and asked it to adapt the first to the second. It reworked the tokens, the themes and the CSS to match the mission statement. Starting from an existing system meant that the structure was already there, and I could concentrate on the character.

I also downloaded all the available fonts, because I want to deliver them with the library. Applications that install it then get the right typography without fetching anything from another server.

**Try it yourself.** Ask for the reasoning along with the values:

```
Here is a design system, and here are my identity documents.
Adapt the colour, type, spacing and radius tokens to the identity.
Keep the token names and structure. Change only the values.
Return a light and a dark theme as CSS variables, and explain
each major choice with a line from the identity documents.
```

Check three things before you move on:

- **Contrast:** Test text and status colours in both themes. Security screens rely on severity colours, so pair each colour with a label or an icon.
- **Design system licence:** Check the terms of the site you download from. Many of these styles describe real companies, so use them for structure and make the colours, type and logo your own.
- **Font licences:** Check each font. The SIL Open Font License, for example, [allows bundling fonts with software](https://ctan.math.washington.edu/tex-archive/fonts/gentium-sil/GentiumBook/OFL-FAQ.txt).[^ofl] Ship the licence text and copyright notices with the font files.

## Step 5: Write the spec

Next I wrote a spec, and development started from it. Several applications will install this library, so the spec begins with what they have in common.

| Part of the spec | What to decide |
| --- | --- |
| Shared technologies | Which framework, language and styling approach do the applications share? |
| Dependencies | What does the library bring with it, and what must the application provide? |
| Workflows | How are changes built, tested, versioned and released? |
| Deployment | Where is the library published, and which applications use it? |
| Installation | What should happen when someone installs it: themes, fonts, icons, setup? |

**Try it yourself.** Ask the AI to interview you before it writes anything:

```
I want to write a spec for a UI library used by these projects: [list].
Compare their technologies, dependencies and workflows.
Ask me questions until you know what the library should do
when it is installed. Then write the spec, and list anything
still undecided at the end.
```

The last instruction matters most. Without it, an AI tends to fill the gaps with its own assumptions.

## Step 6: Grow the library inside a real project

I extend the library step by step while using it in a project. The project shows me what works, what doesn’t and what is missing, which I couldn’t have predicted from the spec alone.

The loop is simple:

1. Build a screen in the project with what the library already has.
2. Write down what is missing, broken or awkward.
3. Fix or add it in the library, and leave no workaround in the project.
4. Update the spec and the documentation.
5. Install the new version in the project and start again.

**Try it yourself.** Choose one real application as your first user, and keep a running list as you work:

| Component | Works | Doesn’t work | Missing |
| --- | --- | --- | --- |
| *Example: data table* | *Sorting* | *Long file hashes overflow the cell* | *Row selection* |
|  |  |  |  |

Use one prompt to build with the library and expose the gaps:

```
Build [screen] in this project using only components and tokens
from the UI library. Read the spec and the library docs first.
If something is missing or doesn't work, don't write a workaround.
Add it to the gap list with what you needed and why.
```

Use another to close them:

```
Here is the gap list. Group related items and suggest which to do first.
For the one I choose, change the library, add tests,
and update the spec and the docs.
Tell me if the change could break a project that already uses it.
```

## Your own version: a checklist

You don’t need mythology to follow this process. You need a story that you care about enough to keep using.

- [ ] Choose a name with a story behind it, and check that it is free to use
- [ ] Write the mission statement, identity, background and symbols
- [ ] Generate several logo concepts from those documents and choose one
- [ ] Get a second opinion on the logo from a different AI model
- [ ] Export the logo from one SVG master
- [ ] Find a design system whose licence lets you adapt it
- [ ] Adapt its tokens, themes and CSS to your identity
- [ ] Bundle the fonts with their licences
- [ ] Write a spec based on what your projects share
- [ ] Build the library while using it in one real project

AI did much of the production work here, but the decisions stayed with me: which name felt right, which logo to keep and what the library should do. If you take one thing from this guide, write your story down first. Everything you ask an AI to make afterwards can start from it.

## References

**Storytelling**

- McAdams, D. P. and McLean, K. C. (2013). [Narrative Identity](https://journals.sagepub.com/doi/abs/10.1177/0963721413475622). *Current Directions in Psychological Science*, 22. Abstract only; the full paper is paywalled.
- Smith, D. et al. (2017). [Cooperation and the evolution of hunter-gatherer storytelling](https://pmc.ncbi.nlm.nih.gov/articles/PMC5717173). *Nature Communications*, 8, 1853. Free to read.

**Names**

- Dion, K. L. (1983). [Names, Identity, and Self](https://ans-names.pitt.edu/ans/article/view/1021). *Names*, 31(4).
- Sellier, A.-L. [The science behind looking like your name](https://www.weforum.org/stories/emerging-technologies/the-science-behind-looking-like-your-name/). World Economic Forum. One of the researchers explains the face and name experiments.

**Minerva**

- World History Encyclopedia. [Minerva](https://www.worldhistory.org/Minerva/).
- Wikipedia. [Minerva](https://en.wikipedia.org/wiki/Minerva).

**Tools and licences**

- Google. [Introducing Nano Banana Pro](https://blog.google/technology/ai/nano-banana-pro/).
- SIL International. [Open Font License FAQ](https://ctan.math.washington.edu/tex-archive/fonts/gentium-sil/GentiumBook/OFL-FAQ.txt).
- Design system documentation: [Arclen](https://arclen.io/design-system) and [Refero Styles](https://styles.refero.design/)

[^narrative-identity]: McAdams and McLean (2013): Narrative Identity
[^storytelling]: Smith et al. (2017): Cooperation and the evolution of hunter-gatherer storytelling
[^names]: Dion (1983): Names, Identity, and Self
[^faces]: Sellier: The science behind looking like your name
[^wikipedia]: Wikipedia: Minerva
[^world-history]: World History Encyclopedia: Minerva
[^nano-banana]: Google: Introducing Nano Banana Pro
[^arclen]: Arclen
[^refero]: Refero Styles
[^ofl]: SIL International: Open Font License FAQ
