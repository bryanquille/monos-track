import { PageHeader } from '../../../shared/components/ui'
import DangerZoneSection from '../components/DangerZoneSection'
import PreferencesSection from '../components/PreferencesSection'
import ProfileSection from '../components/ProfileSection'
import SecuritySection from '../components/SecuritySection'

function SettingsPage() {
  return (
    <section className="mx-auto flex w-[95%] max-w-5xl flex-col gap-6 py-6">
      <PageHeader
        title="Configuración"
        description="Gestiona tu perfil, preferencias, seguridad y cuenta."
      />
      <main className="flex flex-col gap-6">
        <ProfileSection />
        <PreferencesSection />
        <SecuritySection />
        <DangerZoneSection />
      </main>
    </section>
  )
}

export default SettingsPage
