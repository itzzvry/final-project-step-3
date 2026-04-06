import { describe, it, expect, beforeEach, vi } from 'vitest';
import { registerUser, loginUser, getPosts, logout, getCurrentUser } from './Api';

describe('API Тесты', () => {
  let mockStorage = {};
  
  beforeEach(() => {
    
    mockStorage = {};
    
    global.localStorage = {
      getItem: vi.fn((key) => mockStorage[key] || null),
      setItem: vi.fn((key, value) => { mockStorage[key] = value; }),
      removeItem: vi.fn((key) => { delete mockStorage[key]; }),
      clear: vi.fn(() => { mockStorage = {}; })
    };
  });

  describe('registerUser - регистрация', () => {
    it('должен успешно зарегистрировать нового пользователя', async () => {
      const user = {
        username: 'john',
        password: 'password123',
        name: 'John',
        surname: 'Doe'
      };
      
      const result = await registerUser(user);
      
      expect(result.data.message).toBe('Регистрация успешна');
    });
    
    it('должен отклонить регистрацию с коротким паролем', async () => {
      const user = {
        username: 'john',
        password: '123',
        name: 'John'
      };
      
      try {
        await registerUser(user);
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.data.message).toContain('6 символов');
      }
    });
    
    it('должен отклонить регистрацию с пустым логином', async () => {
      const user = {
        username: '',
        password: 'password123',
        name: 'John'
      };
      
      try {
        await registerUser(user);
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.data.message).toContain('Логин');
      }
    });
  });

  describe('loginUser - вход', () => {
    it('должен успешно войти с правильными данными', async () => {
      await registerUser({
        username: 'testuser',
        password: 'testpass',
        name: 'Test'
      });
      
      const result = await loginUser({
        username: 'testuser',
        password: 'testpass'
      });
      
      expect(result.data.message).toBe('Успешный вход');
    });
    
    it('должен отклонить вход с неправильным паролем', async () => {
      await registerUser({
        username: 'testuser2',
        password: 'correctpass',
        name: 'Test'
      });
      
      try {
        await loginUser({
          username: 'testuser2',
          password: 'wrongpass'
        });
        expect(true).toBe(false);
      } catch (error) {
        expect(error.response.data.message).toContain('Неверный');
      }
    });
  });

  describe('getPosts - получение постов', () => {
    it('должен вернуть 5 постов для первой страницы', async () => {
      const result = await getPosts(1);
      
      expect(result.data).toHaveLength(5);
      expect(result.page).toBe(1);
    });
    
    it('должен вернуть посты для второй страницы', async () => {
      const result = await getPosts(2);
      
      expect(result.data).toHaveLength(5);
      expect(result.data[0].id).toBe(6); 
    });
  });
});