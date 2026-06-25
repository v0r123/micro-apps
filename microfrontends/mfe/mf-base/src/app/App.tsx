import React from 'react';
import { ShellAPI } from '@mfe/types';
import { useTranslation } from 'react-i18next';

interface Props {
  shellAPI: ShellAPI;
}

const App: React.FC<Props> = ({ shellAPI }) => {

  const { t } = useTranslation('base')

  return (
    <>
      <h1>H1 {t('key1')}</h1>
      <h2>H2 {t('sub1.key1')}</h2>
      <h3>H3 {t('sub1.sub2.key1')}</h3>
    </>
  );
};

export default App;