import { http, HttpResponse } from 'msw';

export const handlers = [
  http.post('*/api/v1/auth/login', () => {
    return HttpResponse.json({
      success: true,
      message: 'Login successful',
      data: {
        accessToken: 'fake-jwt-token',
        user: {
          id: '1',
          _id: '1',
          fullName: 'Test User',
          name: 'Test User',
          email: 'test@example.com',
          role: 'Student',
        },
      },
    });
  }),

  http.get('*/api/v1/auth/me', () => {
    return HttpResponse.json({
      success: true,
      data: {
        user: {
          id: '1',
          _id: '1',
          fullName: 'Test User',
          name: 'Test User',
          email: 'test@example.com',
          role: 'Student',
        },
      },
    });
  }),

  http.post('*/api/v1/auth/refresh', () => {
    return HttpResponse.json({
      success: true,
      data: {
        accessToken: 'fake-refreshed-jwt-token',
      },
    });
  }),

  http.post('*/api/v1/auth/logout', () => {
    return HttpResponse.json({
      success: true,
      message: 'Logged out',
    });
  }),

  http.get('*/api/v1/users/profile', () => {
    return HttpResponse.json({
      success: true,
      data: {
        id: '1',
        fullName: 'Test User',
        name: 'Test User',
        email: 'test@example.com',
        role: 'Student',
      },
    });
  }),

  http.get('*/api/v1/i18n/translations/:lng', () => {
    return HttpResponse.json({});
  }),

  http.get('*/api/v1/i18n/languages', () => {
    return HttpResponse.json({ success: true, data: [] });
  }),

  http.get('*/api/v1/tenant/settings', () => {
    return HttpResponse.json({ success: true, data: {} });
  }),

  http.get('*/api/v1/cms/menus', () => {
    return HttpResponse.json({ success: true, data: [] });
  }),

  http.get('*/api/v1/announcements', () => {
    return HttpResponse.json({ success: true, data: [] });
  }),
];
