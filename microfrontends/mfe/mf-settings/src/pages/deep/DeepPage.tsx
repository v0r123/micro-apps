import React from 'react';
import { BackButton } from '../../shared/ui/back-button/BackButton';

export const DeepPage: React.FC = () => {

  return (
    <div style={{ padding: '20px' }}>
      <h1>Deep Page</h1>
      <BackButton style={{ marginBottom: '20px' }} />
    </div>
  );
};