import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter } from 'react-router-dom';
import Register from '../../pages/register/register';
import authReducer from '../../features/auth/authSlice';
import api from '../../api/axios';

vi.mock('../../api/axios');

const renderRegister = () => {
  const store = configureStore({ reducer: { auth: authReducer } });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <Register />
      </MemoryRouter>
    </Provider>
  );
};

beforeEach(() => vi.clearAllMocks());

describe('Register', () => {
  it('should render register form', () => {
    renderRegister();
    expect(screen.getByPlaceholderText('First name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Last name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Age')).toBeInTheDocument();
  });

  it('should show validation errors if fields are empty', async () => {
    renderRegister();
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Le prénom est obligatoire')).toBeInTheDocument();
      expect(screen.getByText('Le nom est obligatoire')).toBeInTheDocument();
    });
  });

  it('should show error for invalid email', async () => {
    renderRegister();
    fireEvent.change(screen.getByPlaceholderText('Email'), {
      target: { value: 'invalid' },
    });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Email invalide')).toBeInTheDocument();
    });
  });

  it('should show error for short password', async () => {
    renderRegister();
    fireEvent.change(screen.getByPlaceholderText('Password'), {
      target: { value: '123' },
    });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Le mot de passe doit contenir au moins 8 caractères')).toBeInTheDocument();
    });
  });

  it('should call api and dispatch on success', async () => {
    (api.post as any).mockResolvedValue({
      data: { user: { id: 1 }, accessToken: 'token' },
    });
    renderRegister();
    fireEvent.change(screen.getByPlaceholderText('First name'), { target: { value: 'Zineb' } });
    fireEvent.change(screen.getByPlaceholderText('Last name'), { target: { value: 'Boubekeur' } });
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'zineb@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'Test12345' } });
    fireEvent.change(screen.getByPlaceholderText('Age'), { target: { value: '21' } });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('auth/register', {
        firstName: 'Zineb',
        lastName: 'Boubekeur',
        email: 'zineb@test.com',
        password: 'Test12345',
        age: 21,
      });
    });
  });

  it('should show api error on failure', async () => {
    (api.post as any).mockRejectedValue({
      response: { data: { message: 'Email already exists' } },
    });
    renderRegister();
    fireEvent.change(screen.getByPlaceholderText('First name'), { target: { value: 'Zineb' } });
    fireEvent.change(screen.getByPlaceholderText('Last name'), { target: { value: 'Boubekeur' } });
    fireEvent.change(screen.getByPlaceholderText('Email'), { target: { value: 'zineb@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('Password'), { target: { value: 'Test12345' } });
    fireEvent.change(screen.getByPlaceholderText('Age'), { target: { value: '21' } });
    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => {
      expect(screen.getByText('Email already exists')).toBeInTheDocument();
    });
  });
});