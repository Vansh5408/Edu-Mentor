import { http, HttpResponse } from 'msw';

export const handlers = [
  
  http.post('*/api/v1/auth/login', () => {
    return HttpResponse.json({
      success: true,
      token: 'fake-jwt-token',
      user: {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'student'
      }
    });
  }),
  
  
  http.get('*/api/v1/users/profile', () => {
    return HttpResponse.json({
      success: true,
      user: {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        role: 'student'
      }
    });
  }),
  
  http.get('*/api/v1/tenant/settings', () => {
    return HttpResponse.json({ success: true, data: {} });
  }),
  http.get('*/api/v1/cms/menus', () => {
    return HttpResponse.json({ success: true, data: [] });
  }),
  http.get('*/api/v1/announcements', () => {
    return HttpResponse.json({ success: true, data: [] });
  })
];
