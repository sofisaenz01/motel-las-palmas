import { createContext, useContext, useEffect, useState } from 'react';
import { CONFIG_POR_DEFECTO, getConfig } from '../services/configService';
import { useAuth } from './AuthContext';

const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const { usuario } = useAuth();
  const [config, setConfig] = useState(CONFIG_POR_DEFECTO);
  const [cargandoConfig, setCargandoConfig] = useState(true);

  useEffect(() => {
    let activo = true;
    if (!usuario) {
      setCargandoConfig(false);
      return;
    }
    setCargandoConfig(true);
    getConfig()
      .then((c) => {
        if (activo) setConfig(c);
      })
      .finally(() => {
        if (activo) setCargandoConfig(false);
      });
    return () => {
      activo = false;
    };
  }, [usuario]);

  async function recargarConfig() {
    const c = await getConfig();
    setConfig(c);
    return c;
  }

  return (
    <ConfigContext.Provider value={{ config, cargandoConfig, recargarConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig debe usarse dentro de ConfigProvider');
  return ctx;
}
