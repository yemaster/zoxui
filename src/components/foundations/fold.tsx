'use client'

import { PureComponent, createRef, type ReactNode } from 'react'
import { durationMs, type Speed } from '../../lib/duration.js'
import { animateContentChange } from './use-content-transition.js'

// Read the theme and natural size once per gesture. Native playback also
// handles reversals without scheduling React work on animation frames.
export function animateFold(node: HTMLElement, open: boolean, previous: Animation | undefined,
  finish: () => void, horizontal = false, speed?: Speed) {
  const style = getComputedStyle(node)
  const duration = durationMs(style, speed ?? (open ? 'normal' : 'fast'))
  if (!duration || !node.animate) {
    previous?.cancel()
    finish()
    return
  }
  if (previous && previous.playState !== 'finished') {
    previous.onfinish = finish
    previous.reverse()
    return previous
  }
  const dimension = horizontal ? 'width' : 'height'
  const size = horizontal ? node.offsetWidth : node.offsetHeight
  const height = horizontal && node.offsetHeight + 'px'
  const animation = node.animate({
    [dimension]: ['0px', size + 'px'],
    opacity: [0, 1],
    overflow: ['clip', 'clip'],
    ...(height && { height: [height, height], minWidth: ['0px', '0px'] }),
  }, {
    duration, direction: open ? 'normal' : 'reverse', fill: 'both',
    easing: style.getPropertyValue(open ? '--ease-expand' : '--ease-in').trim(),
  })
  animation.onfinish = finish
  return animation
}

type Props = { children: ReactNode; horizontal?: boolean; speed?: Speed; className?: string; identity?: string }

// Retain only the last open subtree until the exit finishes. Initially closed
// branches render no DOM and never build their descendants.
export class Fold extends PureComponent<Props, { content: ReactNode }> {
  state = { content: null as ReactNode }
  private panel = createRef<HTMLDivElement>()
  private animation?: Animation

  static getDerivedStateFromProps({ children }: Props) {
    return children ? { content: children } : null
  }

  componentDidUpdate(previous: Props) {
    const { children, horizontal, speed, identity } = this.props
    const node = this.panel.current
    if (!node) return
    if (!!children === !!previous.children) {
      if (identity !== previous.identity && children) animateContentChange(node)
      return
    }
    const finish = () => {
      if (this.props.children) this.animation?.cancel()
      else this.setState({ content: null })
      this.animation = undefined
    }
    this.animation = animateFold(node, !!children, this.animation, finish, horizontal, speed)
  }

  componentWillUnmount() {
    this.animation?.cancel()
  }

  render() {
    return this.state.content && <div className={this.props.className} ref={this.panel} inert={!this.props.children}>
      {this.state.content}
    </div>
  }
}
