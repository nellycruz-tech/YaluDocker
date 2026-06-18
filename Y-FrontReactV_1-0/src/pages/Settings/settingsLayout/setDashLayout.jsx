// src/pages/Settings/settingsLayout/setDashLayout.jsx
import { useState, useEffect } from 'react';

export const DashboardLayout = ({ children, activeView, setView, user, isLoggedIn }) => {
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [headerHeight, setHeaderHeight] = useState(104);

    useEffect(() => {
        const header = document.querySelector('header');
        if (!header) return;
        const update = () => setHeaderHeight(header.getBoundingClientRect().height);
        update();
        const ro = new ResizeObserver(update);
        ro.observe(header);
        return () => ro.disconnect();
    }, []);

    const menuItems = [
        {
            id: 'configuracion',
            label: 'Configuración',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
        },
        {
            id: 'direcciones',
            label: 'Direcciones',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            ),
        },
        {
            id: 'seguridad',
            label: 'Seguridad',
            icon: (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2"
                        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
            ),
        },
    ];

    // Ocultar Direcciones y Seguridad si no hay sesión
    const visibleItems = menuItems.filter(i =>
        i.id === 'seguridad' ? !!isLoggedIn : true
    );

    const activeItem = menuItems.find(i => i.id === activeView);

    return (
        <div className="min-h-screen bg-theme-page">

            {/* ── MÓVIL ── */}
            <div className="md:hidden">

                {/* Topbar */}
                <div
                    className="bg-theme-card border-b border-border-light px-4 py-3 flex items-center gap-3 sticky z-20"
                    style={{ top: `${headerHeight}px` }}
                >
                    {user && (
                        <button onClick={() => setDrawerOpen(true)}
                            className="p-2 rounded-xl hover:bg-theme-hover transition-colors">
                            <svg className="w-5 h-5 text-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                            </svg>
                        </button>
                    )}
                    <div className="flex items-center gap-2 text-text-primary">
                        {activeItem?.icon}
                        <span className="font-semibold text-sm">{activeItem?.label}</span>
                    </div>
                </div>

                {/* Overlay */}
                {drawerOpen && (
                    <div className="fixed inset-x-0 bottom-0 bg-black/40 z-30"
                        style={{ top: `${headerHeight}px` }}
                        onClick={() => setDrawerOpen(false)} />
                )}

                {/* Drawer */}
                <div
                    className={`fixed left-0 bottom-0 w-64 bg-theme-card z-40 shadow-xl transform transition-transform duration-300 ${drawerOpen ? 'translate-x-0' : '-translate-x-full'
                        }`}
                    style={{ top: `${headerHeight}px` }}
                >
                    <div className="flex items-center justify-between px-5 py-4 border-b border-border-light">
                        <h2 className="text-lg font-bold text-text-primary">Mi Cuenta</h2>
                        <button onClick={() => setDrawerOpen(false)} className="p-1.5 rounded-lg hover:bg-theme-hover">
                            <svg className="w-5 h-5 text-text-secondary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>
                    <nav className="p-3 space-y-1">
                        {visibleItems.map((item) => (
                            <button key={item.id}
                                onClick={() => { setView(item.id); setDrawerOpen(false); }}
                                className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeView === item.id
                                    ? 'bg-accent-light text-accent border border-red-100'
                                    : 'text-text-secondary hover:bg-theme-hover'
                                    }`}>
                                {item.icon}{item.label}
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Contenido */}
                <div className="p-4 pb-24">{children}</div>
            </div>

            {/* ── DESKTOP ── */}
            <div className="hidden md:flex p-6">
                <aside className="w-64 mr-8 shrink-0">
                    <h2 className="text-2xl font-bold text-text-primary mb-6">Mi Cuenta</h2>
                    <nav className="space-y-2">
                        {visibleItems.map((item) => (
                            <button key={item.id} onClick={() => setView(item.id)}
                                className={`w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-all ${activeView === item.id
                                    ? 'bg-theme-card text-text-primary shadow-sm border border-border-light'
                                    : 'text-text-secondary hover:bg-theme-hover'
                                    }`}>
                                <span className="mr-3 flex items-center">{item.icon}</span>
                                {item.label}
                            </button>
                        ))}
                    </nav>
                </aside>
                <main className="flex-1 bg-theme-card p-8 rounded-3xl border border-border-light shadow-sm">
                    {children}
                </main>
            </div>

        </div>
    );
};