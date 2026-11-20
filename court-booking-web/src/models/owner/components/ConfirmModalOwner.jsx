import ModalOwner from './ModalOwner';
import { BTN } from './uiOwner';

// Hộp thoại xác nhận trước các thao tác khó hoàn tác (xóa, gỡ bài, tạm ngưng...)
const ConfirmModalOwner = ({ title, message, confirmLabel = 'Xác nhận', danger = false, onConfirm, onClose, children }) => {
    return (
        <ModalOwner
            title={title}
            onClose={onClose}
            width="max-w-md"
            footer={
                <>
                    <button type="button" className={BTN.secondary} onClick={onClose}>
                        Quay lại
                    </button>
                    <button type="button" className={danger ? BTN.dangerSolid : BTN.primary} onClick={onConfirm}>
                        {confirmLabel}
                    </button>
                </>
            }
        >
            {message && <p className="text-sm text-gray-700 leading-relaxed">{message}</p>}
            {children}
        </ModalOwner>
    );
};

export default ConfirmModalOwner;
