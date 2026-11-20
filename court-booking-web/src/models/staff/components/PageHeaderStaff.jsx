import { CARD } from './uiStaff';

const PageHeaderStaff = ({ icon: Icon, title, description, children }) => {
    return (
        <section className={`${CARD} px-5 py-4 flex flex-wrap items-center justify-between gap-4`}>
            <div className="flex items-center gap-3 min-w-0">
                {Icon && (
                    <div className="w-11 h-11 rounded-xl bg-[#E8F3EC] text-[#146C43] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                    </div>
                )}
                <div className="min-w-0">
                    <h1 className="text-lg font-semibold text-gray-900">{title}</h1>
                    {description && <p className="text-sm text-gray-600 mt-0.5">{description}</p>}
                </div>
            </div>
            {children && <div className="flex flex-wrap items-center gap-2">{children}</div>}
        </section>
    );
};

export default PageHeaderStaff;
