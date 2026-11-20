// Công tắc bật/tắt (có nhãn cho trình đọc màn hình)
const ToggleSwitchOwner = ({ checked, onChange, label }) => {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            onClick={() => onChange(!checked)}
            className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${checked ? 'bg-[#146C43]' : 'bg-gray-300'}`}
        >
            <span className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : 'translate-x-0.5'}`} />
        </button>
    );
};

export default ToggleSwitchOwner;
