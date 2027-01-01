import { PropertyApp } from '@/components/property-app'
import { getProperties, getRegisterSummary } from '@/lib/properties'

export default function Page() {
  const properties = getProperties()
  const summary = getRegisterSummary(properties)

  return <PropertyApp properties={properties} summary={summary} />
}
