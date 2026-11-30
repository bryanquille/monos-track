import { cn } from "../../../shared/utils/cn";
import DangerZoneSection from "../components/DangerZoneSection";
import PreferencesSection from "../components/PreferencesSection";
import ProfileSection from "../components/ProfileSection";
import SecuritySection from "../components/SecuritySection";

function SettingsPage() {
  return (
    <section className={cn('pb-10')}>
      <header className={cn(
        'w-[95%] max-w-7xl mx-auto mb-6 p-4 flex flex-col justify-center gap-4 rounded-xl',
        'bg-neutral-light/50 dark:bg-secondary-light dark:text-neutral-dark',
        'shadow-sm shadow-secondary-light/50 dark:shadow-neutral-dark/50',
        'md:p-8'
      )}>
        <h1 className={cn('text-center text-3xl font-bold')}>
          Configuración
        </h1>
        <p className={cn('text-center')}>
          Gestiona tu perfil, preferencias, seguridad y cuenta.
        </p>
      </header>
      <main className={cn('flex flex-col gap-6')}>
        <ProfileSection />
        <PreferencesSection />
        <SecuritySection />
        <DangerZoneSection />
      </main>
    </section>
  )
}

export default SettingsPage
