import type { Register, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'
import { SCENE } from './scene'

// Material 3 Expressive: white by day, deep space gray by night, with the
// classic red, yellow, blue and green as the roles.
const { theme, problems } = makeColors({
  label: 'M3 Expressive',
  roles: { accent: '#3f7fea', danger: '#e2463c', success: '#2e9e57', warning: '#e0a100', pro: '#7a5ae0' },
  light: {
    gray: {
      anchors: {
        'surface-0': '#f7f8fa',
        'surface-1': '#fcfcfd',
        'surface-2': '#ffffff',
        'surface-3': '#ffffff',
        'text-primary': '#1b1c1f',
        'text-secondary': '#44474e',
        'text-muted': '#5d6068',
      },
    },
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#16171b',
        'surface-1': '#1c1d22',
        'surface-2': '#222328',
        'surface-3': '#28292f',
        'text-primary': '#e8e9ed',
        'text-secondary': '#c3c5cc',
        'text-muted': '#9da0a8',
      },
    },
  },
})

const SCENE_NAME = 'm3-expressive-shapes'

const LOOK: ThemeSetArgs = {
  colors: theme,
  // No frosted glass: the panels keep their own surfaces. A blurred panel over
  // a moving backdrop can drop out for a frame while scrolling.
  backdrop: { scene: SCENE_NAME, glass: false },
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const unpainted = problems.find(line => line.startsWith("Desktop won't paint"))

    if (unpainted !== undefined) {
      $.ui.toast(unpainted)
    }
    const set = await $.theme.set(LOOK)

    // Set before the app attaches, the theme stands and draws once it does
    // (isDrawn false, with a requestId): nothing to report, and no status line
    // left pinned after it draws. Only a theme that will not draw is noted, in
    // the debug log.
    $.ui.status(undefined)

    if (!set.isDrawn && set.requestId === undefined) {
      $.ui.log(`m3-expressive: ${set.reason}`, { to: 'debug' })
    }

    return next(e)
  })

  on('ui.render', { component: 'Backdrop' }, ($, e, next) => {
    if ((e.surface !== 'desktop' && e.surface !== 'mobile') || e.props.scene !== SCENE_NAME) {
      return next(e)
    }
    const { Svg } = $.ui.resolve(e)

    // Drawn as an image, not a sandboxed frame: CSS and SMIL animation still
    // run, at a lower cost than a frame.
    return (
      <Svg
        source={SCENE}
        alt="Soft rounded shapes in red, yellow, blue and green drifting slowly at the edges"
      />
    )
  })
}
