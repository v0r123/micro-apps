import React from 'react';
import { ShellAPI } from '@mfe/types';
import { UsersList } from '../features/users-list/UsersList';

interface Props {
  shellAPI: ShellAPI;
}

const App: React.FC<Props> = ({ shellAPI }) => {

  const auth = shellAPI.state.useAuth();

  return (
    <div>
      <h1>Users Module</h1>
      {auth.isAuthenticated ? (
        <p>Welcome, {auth.user?.name}</p>
      ) : (
        <p>Not authenticated</p>
      )}
      <UsersList shellAPI={shellAPI} />
    </div>
  );
};

export default App;