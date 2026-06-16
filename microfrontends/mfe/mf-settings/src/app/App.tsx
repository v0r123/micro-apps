import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { ShellAPI } from '@mdm/types';
import { SettingsPage } from '../pages/settings';

interface Props {
  shellAPI: ShellAPI;
}

const App: React.FC<Props> = ({ shellAPI }) => {
  return (
    <SettingsPage />
  );
};

export default App;