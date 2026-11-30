import { TriangleAlert, Trash2 } from 'lucide-react'
import { useState } from 'react'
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
          <p className="max-w-2xl text-sm opacity-80">
            Eliminar tu cuenta borrará todos tus movimientos, recibos, categorías
            y preferencias. No podrás recuperar esta información.
          </p>
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            disabled={!canDeleteAccount}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-600/50"
          >
            <Trash2 size={18} aria-hidden="true" />
            Eliminar cuenta
          </button>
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
