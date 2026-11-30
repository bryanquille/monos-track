import { Palette } from 'lucide-react'
import AutoBalancePreference from './AutoBalancePreference'
import CustomCategoriesSection from './CustomCategoriesSection'
import SettingsCard from './SettingsCard'
import ThemePreference from './ThemePreference'

function PreferencesSection() {
  return (
    <SettingsCard
      title="Preferencias"
      description="Personaliza la apariencia y el comportamiento de tu cuenta."
      icon={Palette}
    >
      <div className="flex flex-col gap-6">
        <ThemePreference />
        <div className="border-t border-secondary-light/10 dark:border-neutral-light/10" />
        <AutoBalancePreference />
        <div className="border-t border-secondary-light/10 dark:border-neutral-light/10" />
        <CustomCategoriesSection />
      </div>
    </SettingsCard>
  )
}

export default PreferencesSection
