
import React from 'react';
import { Routes, Route, useLocation } from 'react-router-dom';
import { MicrofrontendContainer } from '../../features/microfrontend-loader';
import { HomePage } from 'pages/home';
import { NotFoundPage } from 'pages/not-found';

export const AppRoutes: React.FC = () => {

    return (
        <Routes >
            <Route path="/" element={<HomePage />} />
            <Route
                path="/users/*"
                element={<MicrofrontendContainer name="mfUsers" />}
            />
            
            <Route
                path="/products/*"
                element={<MicrofrontendContainer name="mfProducts" />}
            />

            <Route
                path="/settings/*"
                element={<MicrofrontendContainer name="mfSettings" useRoutes={true} />}
            />

        </Routes>
    );
};