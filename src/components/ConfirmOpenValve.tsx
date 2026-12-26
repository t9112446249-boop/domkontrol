import { openValve } from '../store/actions'
import { Button } from './ui/Button'
import { Modal } from './ui/Modal'

export function ConfirmOpenValve({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Открыть кран?" onClose={onClose}>
      <p className="text-sm text-muted">
        Вода снова пойдёт в квартиру. Сначала убедитесь, что протечка устранена и полы сухие.
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Отмена
        </Button>
        <Button
          onClick={() => {
            openValve()
            onClose()
          }}
        >
          Открыть кран
        </Button>
      </div>
    </Modal>
  )
}
