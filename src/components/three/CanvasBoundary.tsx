import { Component } from 'react'
import type { ReactNode } from 'react'

type CanvasBoundaryProps = {
  fallback: ReactNode
  children: ReactNode
}

type CanvasBoundaryState = {
  failed: boolean
}

/**
 * Se o contexto WebGL falhar na montagem, devolve o fallback vetorial estático.
 */
export class CanvasBoundary extends Component<CanvasBoundaryProps, CanvasBoundaryState> {
  state: CanvasBoundaryState = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.warn('Falha ao inicializar o gráfico 3D. Usando fallback estático.', error)
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
