import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { useMicrofrontendRegistry } from '../../app/providers/MicrofrontendRegistryProvider/MicrofrontendRegistryProvider';

interface Props {
    mfName: string;
}

export const MicrofrontendRoutes: React.FC<Props> = ({ mfName }) => {
    const registry = useMicrofrontendRegistry();
    const routes = registry.getMicrofrontendRoutes(mfName);

    if (routes.length === 0) {
        console.warn(`[MicrofrontendRoutes] No routes found for ${mfName}`);
        return null;
    }

    return (
        <Routes>
            {routes.map((route, index) => {
                const path = route.path;
                const Component = route.component;

                return (
                    <Route
                        key={`${mfName}-${index}`}
                        path={path}
                        element={<Component />}
                    />
                );
            })}
        </Routes>
    );
};