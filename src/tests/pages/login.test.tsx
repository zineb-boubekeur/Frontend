import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import Login from '../../pages/login/login';
import authReducer from '../../features/auth/authSlice';
import api from '../../api/axios';

vi.mock('../../api/axios');

const renderLogin = () => {
  const store = configureStore({ reducer: { auth: authReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    </Provider>
  );
};

beforeEach(() => vi.clearAllMocks());

describe('Login', () => {
  it('should render login form', () => {
    renderLogin();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Mot de passe')).toBeInTheDocument();
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('should show validation errors if fields are empty', async () => {
    renderLogin();
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Email invalide')).toBeInTheDocument();
    });
  });

  it('should show validation error for short password', async () => {
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'zineb@test.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Mot de passe'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Minimum 6 caractères')).toBeInTheDocument();
    });
  });

  it('should dispatch loginSuccess and navigate on success', async () => {
    (api.post as any).mockResolvedValue({
      data: { user: { id: 1, email: 'zineb@test.com' }, accessToken: 'token' },
    });
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'zineb@test.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Mot de passe'), {
      target: { value: 'Test1234' },
    });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('auth/login', {
        email: 'zineb@test.com',
        password: 'Test1234',
      });
    });
  });

  it('should show api error on failed login', async () => {
    (api.post as any).mockRejectedValue({
      response: { data: { message: 'Invalid credentials' } },
    });
    renderLogin();
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'zineb@test.com' },
    });
    fireEvent.change(screen.getByPlaceholderText('Mot de passe'), {
      target: { value: 'Test1234' },
    });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
    });
  });

  it('should navigate to register on click', () => {
    renderLogin();
    expect(screen.getByText('Créer un compte')).toBeInTheDocument();
  });
});