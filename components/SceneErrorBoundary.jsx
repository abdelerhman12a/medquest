'use client'
import { Component } from 'react'

// FIX(e): a failed GLB fetch or a WebGL/driver fault inside the R3F tree used to escape
// to the route and blank the whole case page (there was no boundary anywhere).
// This boundary keeps the failure local: the caller passes a 2D fallback and the case
// panel, vitals and answer flow stay usable.
export default class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    // Kept as a console breadcrumb for support; the UI itself just degrades.
    console.error('[medsim] 3D scene failed, using fallback:', error?.message || error)
  }

  componentDidUpdate(prev) {
    // Allow recovery when the caller changes the key (e.g. a new case loads).
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false })
  }

  render() {
    if (this.state.failed) return this.props.fallback ?? null
    return this.props.children
  }
}

