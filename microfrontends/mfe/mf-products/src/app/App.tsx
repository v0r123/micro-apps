import React from 'react';
import { ShellAPI } from '@mdm/types';

interface Props {
  shellAPI: ShellAPI;
}

const App: React.FC<Props> = ({ shellAPI }) => {
  const auth = shellAPI.state.useAuth();
  
  const mockProducts = [
    { id: '1', name: 'Product A', price: 100 },
    { id: '2', name: 'Product B', price: 200 },
  ];
  
  return (
    <div>
      <h1>Products Module</h1>
      {auth.isAuthenticated ? (
        <p>Welcome, {auth.user?.name}</p>
      ) : (
        <p>Not authenticated</p>
      )}
      <h2>Products List</h2>
      <ul>
        {mockProducts.map((product) => (
          <li key={product.id}>
            {product.name} - ${product.price}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default App;