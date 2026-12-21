// The Quion app registry. This is the only file that knows which apps exist.
// Add, reorder, disable or remove an app here and the launcher follows: the rows,
// the keys (letter and position), the command palette, the readout and the footer.
//
// Fields
//   id        unique slug
//   letter    launch key and the letter on the mark; must be unique
//   name      shown name
//   role      short label under the name
//   blurb     one sentence, plain
//   language  what the app is for; builds the footer line
//   accent    the app's pigment, used only on its own row and the cut corner
//   mark      path to the mark, relative to web/
//   status    "live"    opens webUrl (or desktop.url in the desktop shell)
//             "source"  no release yet; the action opens sourceUrl
//             "planned" listed, no action
//   webUrl    https URL of the deployed app, or null until one exists
//   desktop   { url } https target for the desktop shell, or null to use webUrl
//   sourceUrl https URL of the source repository
//   enabled   false hides the entry everywhere
//
// An entry is never shown if it is disabled, has an unknown status, repeats an id
// or letter, or has no https destination for its status.
//
// None of the three apps has a deployed URL yet, so each is "source". When one is
// deployed, set its webUrl and change its status to "live".

export const apps = [
  {
    id: 'm',
    letter: 'M',
    name: 'Quion M',
    role: 'Power Query workbench',
    blurb: 'Open a query and preview every applied step on local data.',
    language: 'Power Query M',
    accent: '#2FE0A0',
    mark: 'brand/m.svg',
    status: 'source',
    webUrl: null,
    desktop: null,
    sourceUrl: 'https://github.com/datakid/Quion-M',
    enabled: true,
  },
  {
    id: 'd',
    letter: 'D',
    name: 'Quion D',
    role: 'DAX lab',
    blurb: 'Select a matrix cell to see the filter context and trace behind its value.',
    language: 'DAX',
    accent: '#FFB627',
    mark: 'brand/d.svg',
    status: 'source',
    webUrl: null,
    desktop: null,
    sourceUrl: 'https://github.com/datakid/Quion-D',
    enabled: true,
  },
  {
    id: 'v',
    letter: 'V',
    name: 'Quion V',
    role: 'VBA inspector and sandbox',
    blurb: 'Read the modules in a macro project and see what a procedure would change.',
    language: 'VBA',
    accent: '#6A45FF',
    mark: 'brand/v.svg',
    status: 'source',
    webUrl: null,
    desktop: null,
    sourceUrl: 'https://github.com/datakid/Quion-V',
    enabled: true,
  },
];
