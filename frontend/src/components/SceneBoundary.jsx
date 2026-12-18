import { Component } from 'react'

/** If the 3D scene can't load (old device, no WebGL, network), the page carries on without it. */
export default class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('The 3D scene could not be shown:', error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}
