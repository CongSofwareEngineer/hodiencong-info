import { EditIcon } from '@/components/Icons/Functions/Edit'
import { TrashIcon } from '@/components/Icons/Trash'
import useLanguage from '@/hooks/useLanguage'

type Props = {
  isDisabled: boolean
  onEdit: () => void
  onDelete: () => void
}

const RowActions = ({ isDisabled, onEdit, onDelete }: Props) => {
  const { translate } = useLanguage()

  return (
    <>
      <button
        aria-label={translate('common.edit')}
        className='btn btn-square btn-primary btn-sm rounded-lg'
        disabled={isDisabled}
        onClick={onEdit}
        type='button'
      >
        <EditIcon className='size-4' />
      </button>
      <button
        aria-label={translate('common.delete')}
        className='btn btn-square btn-error btn-sm rounded-lg'
        disabled={isDisabled}
        onClick={onDelete}
        type='button'
      >
        <TrashIcon className='size-4' />
      </button>
    </>
  )
}

export default RowActions
