import React, { useEffect, useReducer, useRef, useState } from 'react';
import { useShellAPI } from '../../app/providers/ShellAPIProvider';
import { useMicrofrontendRegistry } from '../../app/providers/MicrofrontendRegistryProvider/MicrofrontendRegistryProvider';
import { MicrofrontendRoutes } from 'features/microfrontend-loader/MicrofrontendRoutes';

interface Props {
  name: string;
  useRoutes?: boolean;
}

export const MicrofrontendContainer: React.FC<Props> = ({
  name,
  useRoutes = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const registry = useMicrofrontendRegistry();

  useEffect(() => {
    if (useRoutes) {
      const loadLifecycle = async () => {
        try {
          setLoading(true);
          await registry.loadRemote(name, '/Module');
          setLoading(false);
        } catch (err) {
          console.error(`Failed to load microfrontend lifecycle: ${name}`, err);
          setError(`Failed to load ${name}: ${err}`);
          setLoading(false);
        }
      };

      loadLifecycle();
      return;
    }

    const container = containerRef.current;
    if (!container) return;

    const mountNode = document.createElement('div');
    container.appendChild(mountNode);

    let isMounted = true;

    const loadAndMount = async () => {
      try {
        setLoading(true);
        await registry.mount(name, mountNode, { basePath: '' });
        if (!isMounted) return;
        setLoading(false);
      } catch (err) {
        if (!isMounted) return;
        console.error(`Failed to load microfrontend: ${name}`, err);
        setError(`Failed to load ${name}: ${err}`);
        setLoading(false);
      }
    };

    loadAndMount();

    return () => {
      isMounted = false;

      registry.unmount(name).catch((e) => {
        console.error('Error during cleanup unmount 1', e);
      });

      if (container?.contains(mountNode)) {
        container.removeChild(mountNode);
      }
    };
  }, [name, registry, useRoutes]);

  if (useRoutes) {
    if (loading) {
      return (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}>
          Loading {name}...
        </div>
      );
    }

    if (error) {
      return (
        <div style={{
          color: 'red',
          padding: '20px',
          border: '1px solid red',
          borderRadius: '4px',
          margin: '20px',
        }}>
          <strong>Error:</strong> {error}
        </div>
      );
    }

    return <MicrofrontendRoutes mfName={name} />;
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative' }}>
      {loading && (
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
        }}>
          Loading {name}...
        </div>
      )}

      {error && (
        <div style={{
          color: 'red',
          padding: '20px',
          border: '1px solid red',
          borderRadius: '4px',
          margin: '20px',
        }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: '100%',
          visibility: loading ? 'hidden' : 'visible',
          pointerEvents: loading ? 'none' : 'auto'
        }}
      />
    </div>
  );
};