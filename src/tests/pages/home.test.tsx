import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import Home from '../../pages/home/home';
import authReducer from '../../features/auth/authSlice';
import api from '../../api/axios';

vi.mock('../../api/axios');

const renderHome = (token = 'access_token') => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: { user: { id: 1 }, token, isAuthenticated: true },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    </Provider>
  );
};

beforeEach(() => vi.clearAllMocks());

describe('Home', () => {
  it('should render home page', () => {
    (api.get as any).mockResolvedValue({ data: [] });
    renderHome();
    expect(screen.getByText('Users')).toBeInTheDocument();
  });

  it('should display users list', async () => {
    (api.get as any).mockResolvedValue({
      data: [{ id: 1, firstName: 'Zineb', lastName: 'Boubekeur', email: 'zineb@test.com', age: 21 }],
    });
    renderHome();
    await waitFor(() => {
      expect(screen.getByText('Zineb Boubekeur')).toBeInTheDocument();
      expect(screen.getByText('zineb@test.com')).toBeInTheDocument();
      expect(screen.getByText('21 ans')).toBeInTheDocument();
    });
  });

  it('should show error on api failure', async () => {
    (api.get as any).mockRejectedValue({
      response: { data: { message: 'Erreur serveur' } },
    });
    renderHome();
    await waitFor(() => {
      expect(screen.getByText('Erreur serveur')).toBeInTheDocument();
    });
  });
});