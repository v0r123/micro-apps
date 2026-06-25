import React from 'react';
import { BrowserRouter, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { ShellAPIProvider, MicrofrontendRegistryProvider } from './providers';
import { AppRoutes } from '@app/routing';
import { useTranslation } from 'react-i18next';

const App: React.FC = () => {
    const { t } = useTranslation('shell');

    return (
        <ShellAPIProvider>
            <MicrofrontendRegistryProvider>
                <BrowserRouter>
                    <div style={{ display: 'flex', minHeight: '100vh', flexDirection: 'column' }}>
                        <header style={{
                            background: 'var(--color-surface)',
                            borderBottom: '1px solid var(--color-border)',
                            padding: '10px 20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                                <h2 style={{ margin: 0, color: 'var(--color-primary)' }}>
                                    {t('header.title')}
                                </h2>
                            </div>
                        </header>

                        <div style={{ display: 'flex', flex: 1 }}>
                            <nav style={{
                                width: '200px',
                                background: 'var(--color-surface)',
                                padding: '20px',
                                display: 'flex',
                                flexDirection: 'column'
                            }}>

                                <h3>{t('navigation.home')}</h3>
                                <ul style={{ listStyle: 'none', padding: 0 }}>
                                    <li style={{ marginBottom: '10px' }}>
                                        <Link to="/">{t('navigation.home')}</Link>
                                    </li>
                                    <li style={{ marginBottom: '10px' }}>
                                        <Link to="/users">{t('navigation.users')}</Link>
                                    </li>
                                    <li style={{ marginBottom: '10px' }}>
                                        <Link to="/products">{t('navigation.products')}</Link>
                                    </li>
                                    <li style={{ marginBottom: '10px' }}>
                                        <Link to="/not-found">{t('navigation.notFound')}</Link>
                                    </li>
                                    <li style={{ marginBottom: '10px' }}>
                                        <Link to="/settings">{t('navigation.settings')}</Link>
                                    </li>
                                </ul>

                            </nav>

                            <main style={{ flex: 1, padding: '20px', background: 'var(--color-background)' }}>

                                <AppRoutes />

                            </main>
                        </div>

                        <footer style={{
                            background: 'var(--color-surface)',
                            borderTop: '1px solid var(--color-border)',
                            padding: '15px 20px',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                        }}>
                            <div style={{ display: 'flex', gap: '20px' }}>
                                <span style={{ color: 'var(--color-textSecondary)', fontSize: '14px' }}>
                                    {t('footer.copyright')}
                                </span>
                            </div>
                        </footer>
                    </div>

                    <Toaster
                        position="top-right"
                        toastOptions={{
                            duration: 4000,
                            style: {
                                background: '#363636',
                                color: '#fff',
                            },
                            success: {
                                duration: 3000,
                                iconTheme: {
                                    primary: '#4caf50',
                                    secondary: '#fff',
                                },
                            },
                            error: {
                                duration: 5000,
                                iconTheme: {
                                    primary: '#f44336',
                                    secondary: '#fff',
                                },
                            },
                        }}
                    />
                </BrowserRouter>
            </MicrofrontendRegistryProvider>
        </ShellAPIProvider>
    );
};

export default App;