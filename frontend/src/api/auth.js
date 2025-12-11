// src/api/auth.js
import api from './axios'

export async function login(emailOrUsername, password){
  try {
    console.log('sending login payload', { username:emailOrUsername, password });

    const resp = await api.post('auth/token/', {username: emailOrUsername, password });
    localStorage.setItem('access_token', resp.data.access);
    localStorage.setItem('refresh_token', resp.data.refresh);

    // set auth header for subsequent requests
    api.defaults.headers.common['Authorization'] = `Bearer ${resp.data.access}`;

    const profile = await api.get('users/profile/');
    localStorage.setItem('user', JSON.stringify(profile.data));
    return profile.data;
  } catch (err) {
    if (err.response) {
      // Server responded with 4xx/5xx — show it
      console.error('Login failed — response status:', err.response.status);
      console.error('Login failed — response data:', err.response.data);
      // optionally surface message to UI
      throw err.response.data;
    } else if (err.request) {
      console.error('Login failed — no response received', err.request);
      throw { detail: 'No response from server' };
    } else {
      console.error('Login error', err.message);
      throw { detail: err.message };
    }
  }
}


export async function register(payload){
  // payload: { username, email, password, domain }
  // Assumes backend exposes POST /api/users/
  const resp = await api.post('users/', payload)
  return resp.data
}

export function logout(){
  localStorage.removeItem('access_token')
  localStorage.removeItem('refresh_token')
  localStorage.removeItem('user')
  localStorage.removeItem('currentAttempt')
}
