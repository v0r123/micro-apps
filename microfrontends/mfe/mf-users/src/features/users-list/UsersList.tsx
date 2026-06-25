import React from 'react';
import { ShellAPI } from '@mfe/types';

interface Props {
  shellAPI: ShellAPI;
}

export const UsersList: React.FC<Props> = ({ shellAPI }) => {
  const canCreate = shellAPI.permissions.can('api', 'create', 'users');
  const canDelete = shellAPI.permissions.can('api', 'delete', 'users');

  const mockUsers = [
    { id: '1', name: 'John Doe', email: 'john@example.com' },
    { id: '2', name: 'Jane Smith', email: 'jane@example.com' },
  ];

  return (
    <div>
      <h2>Users List</h2>
      {canCreate && (
        <button onClick={() => shellAPI.ui.showNotification('Create user', 'info')}>Create User</button>
      )}
      <ul>
        {mockUsers.map((user) => (
          <li key={user.id}>
            {user.name} ({user.email})
            {canDelete && (
              <button onClick={() => shellAPI.ui.showNotification(`Delete ${user.name}`, 'warning')}>Delete</button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
};