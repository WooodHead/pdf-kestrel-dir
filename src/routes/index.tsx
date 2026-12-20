import { createFileRoute } from '@tanstack/react-router'
import { PageBody } from '../components/view'

export const Route = createFileRoute('/')({
  component: () => <PageBody view={{ kind: 'home' }} />,
})
