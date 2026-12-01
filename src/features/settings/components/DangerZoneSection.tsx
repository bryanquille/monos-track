import { Trash2, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { Button } from '../../../shared/components/ui'
import { useAuthStore } from '../../auth/store/authStore'
import DeleteAccountModal from './DeleteAccountModal'
import SettingsCard from './SettingsCard'

function DangerZoneSection() {
  const user = useAuthStore((state) => state.user)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const canDeleteAccount = Boolean(user?.email)

  return (
    <>
      <SettingsCard
        title="Zona de peligro"
        description="Las acciones de esta sección son permanentes y no se pueden deshacer."
        icon={TriangleAlert}
        tone="danger"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl text-sm text-gray-text dark:text-neutral-light/80">
            Eliminar tu cuenta borrará todos tus movimientos, recibos, categorías
            y preferencias. No podrás recuperar esta información.
          </p>
          <Button
            variant="danger"
            onClick={() => setIsModalOpen(true)}
            disabled={!canDeleteAccount}
            leftIcon={<Trash2 size={18} aria-hidden="true" />}
            className="w-full sm:w-auto"
          >
            Eliminar cuenta
          </Button>
        </div>
      </SettingsCard>

      {isModalOpen && canDeleteAccount && (
        <DeleteAccountModal
          email={user?.email ?? ''}
          onClose={() => setIsModalOpen(false)}
        />
      )}
    </>
  )
}

export default DangerZoneSection
