import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import Profile from '../../pages/profile/profile';
import authReducer from '../../features/auth/authSlice';
import api from '../../api/axios';

vi.mock('../../api/axios');

const mockUser = {
  id: 1,
  firstName: 'Zineb',
  lastName: 'Boubekeur',
  email: 'zineb@test.com',
  age: 21,
};

const renderProfile = () => {
  const store = configureStore({
    reducer: { auth: authReducer },
    preloadedState: {
      auth: { user: mockUser, token: 'access_token', isAuthenticated: true },
    },
  });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Profile />
      </MemoryRouter>
    </Provider>
  );
};

beforeEach(() => vi.clearAllMocks());

describe('Profile', () => {
  it('should render profile page', () => {
    (api.get as any).mockResolvedValue({ data: mockUser });
    renderProfile();
    expect(screen.getByText('Mon profil')).toBeInTheDocument();
  });

  it('should display user data', async () => {
    (api.get as any).mockResolvedValue({ data: mockUser });
    renderProfile();
    await waitFor(() => {
      expect(screen.getByDisplayValue('Zineb')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Boubekeur')).toBeInTheDocument();
      expect(screen.getByDisplayValue('zineb@test.com')).toBeInTheDocument();
    });
  });

  it('should call api on field blur', async () => {
    (api.get as any).mockResolvedValue({ data: mockUser });
    (api.put as any).mockResolvedValue({ data: mockUser });
    renderProfile();
    await waitFor(() => {
      expect(screen.getByDisplayValue('Zineb')).toBeInTheDocument();
    });
    const input = screen.getByDisplayValue('Zineb');
    fireEvent.change(input, { target: { value: 'Zineb Updated' } });
    fireEvent.blur(input);
    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith(
        '/users/1',
        { firstName: 'Zineb Updated' },
        expect.any(Object)
      );
    });
  });

  it('should show error on api failure', async () => {
    (api.get as any).mockRejectedValue({
      response: { data: { message: 'Erreur serveur' } },
    });
    renderProfile();
    await waitFor(() => {
      expect(screen.getByText('Erreur serveur')).toBeInTheDocument();
    });
  });
});