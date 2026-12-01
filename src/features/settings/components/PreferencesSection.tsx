import { Palette } from 'lucide-react'
import CustomCategoriesSection from './CustomCategoriesSection'
import SettingsCard from './SettingsCard'
import ThemePreference from './ThemePreference'

function PreferencesSection() {
  return (
    <SettingsCard
      title="Preferencias"
      description="Personaliza la apariencia y las categorías de tu cuenta."
      icon={Palette}
    >
      <div className="flex flex-col gap-6">
        <ThemePreference />
        <div className="border-t border-neutral-light/60 dark:border-white/10" />
        <CustomCategoriesSection />
      </div>
    </SettingsCard>
  )
}

export default PreferencesSection
