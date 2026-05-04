import { describe, it, expect } from 'vitest';
import authReducer, { loginSuccess, logout } from '../../features/auth/authSlice';

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
};

describe('authSlice', () => {
  it('should return initial state', () => {
    expect(authReducer(undefined, { type: '' })).toEqual(initialState);
  });

  it('should handle loginSuccess', () => {
    const payload = { user: { id: 1, email: 'zineb@test.com' }, token: 'access_token' };
    const state = authReducer(initialState, loginSuccess(payload));
    expect(state.user).toEqual(payload.user);
    expect(state.token).toBe('access_token');
    expect(state.isAuthenticated).toBe(true);
  });

  it('should handle logout', () => {
    const loggedInState = {
      user: { id: 1 },
      token: 'access_token',
      isAuthenticated: true,
    };
    const state = authReducer(loggedInState, logout());
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
    expect(state.isAuthenticated).toBe(false);
  });
});